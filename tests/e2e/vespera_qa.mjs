#!/usr/bin/env node
/**
 * Vespera Bosphorus v3 — Multi-Viewport Responsive Adversarial QA Suite (V3-M4b + V3-M5 Gate)
 *
 * Strictly enforces:
 * - ZERO forced clicks anywhere (real user actionability checks only)
 * - ZERO `console.error`, ZERO `pageerror`, ZERO HTTP 4xx/5xx / unexpected network errors
 * - Viewports: Laptop 1366x768, Desktop 1440x900, Full HD 1920x1080, Tablet 768x1024, Mobile 390x844
 * - V3-M5 Landing & Chrome contracts:
 *   - 56px architectural glass TopEditorialBar (`nav-link-tower/floors/architecture/location`,
 *     `nav-back-btn`, `utility-popover-trigger` -> `utility-popover`, `inventory-open-btn`)
 *   - TOWER desktop: `tower-editorial-plaque` + `tower-floor-selector-card` + `tower-elevation-leader`
 *     with 0 px AABB overlap against all 7 floor polygons AND 0 px overlap between plaque & selector card
 *   - ProjectDossierModal: open via `nav-link-architecture`, switch `dossier-tab-location` &
 *     `dossier-tab-viewing`, fill & submit viewing form -> `viewing-confirmation`, Escape close
 *   - TOWER mobile (390x844): `tower-editorial-plaque-mobile` visible + 0 horizontal overflow
 * - V3-M3 + Phase B Room & Portal contracts:
 *   - `living-bosphorus`: 4 real renders (Modern Lüks, Minimalist, Japandi, Boş) verified by
 *     4 distinct `currentSrc` + 4 distinct SHA-256 hashes, zero pending banner on Japandi
 *   - `kitchen-dining` (via `room-portal-living-to-kitchen`): Modern Lüks, Minimalist & Japandi
 *     real renders with 0 HTTP 404s, then `room-portal-kitchen-to-living` return glide
 *   - `master-suite` (via portal): pending style notice (`role="status"`) with 0 HTTP 404s
 *   - `1+1` unit typology guard: zero `room-portal-living-to-study` rendered
 * - Retina DPR (`deviceScaleFactor: 2` desktop -> `2560w.avif`, `deviceScaleFactor: 3` mobile -> `1920w.avif`)
 * - `prefers-reduced-motion: reduce`: 0 video requests/DOM nodes, 0 errors across full 4-step + portal journey
 * - `@axe-core/playwright` WCAG 2.1/2.2 AA audit (0 critical, 0 serious) across stages & viewports.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const BASE_URL = process.env.QA_BASE_URL ?? 'http://127.0.0.1:5173/';
const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  'vault/04 - Günlükler ve Denetim/screenshots',
);

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const results = [];
const telemetry = {
  consoleErrors: [],
  pageErrors: [],
  httpErrors: [],
  requestFailed: [],
};
const axeReports = {};
const metrics = {};
const savedScreenshots = [];

function record(name, passed, details = '') {
  results.push({ name, passed, details });
  const icon = passed ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${name}${details ? ` — ${details}` : ''}`);
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

async function captureShot(page, filename) {
  const fullPath = path.join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: fullPath });
  savedScreenshots.push(fullPath);
  return fullPath;
}

function attachTelemetry(page, label) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      telemetry.consoleErrors.push({ context: label, text: msg.text() });
    }
  });
  page.on('pageerror', (err) => {
    telemetry.pageErrors.push({ context: label, message: String(err) });
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      telemetry.httpErrors.push({
        context: label,
        status: res.status(),
        url: res.url(),
      });
    }
  });
  page.on('requestfailed', (req) => {
    telemetry.requestFailed.push({
      context: label,
      url: req.url(),
      errorText: req.failure()?.errorText ?? 'unknown',
    });
  });
}

async function waitForMotionSettled(page, ms = 560) {
  await page.waitForTimeout(ms);
}

async function openUtilityPopover(page) {
  const popover = page.locator('[data-testid="utility-popover"]');
  if (!(await popover.isVisible())) {
    await page.locator('[data-testid="utility-popover-trigger"]').click();
    await popover.waitFor({ state: 'visible' });
    await waitForMotionSettled(page, 220);
  }
}

async function closeUtilityPopover(page) {
  const popover = page.locator('[data-testid="utility-popover"]');
  if (await popover.isVisible()) {
    await page.keyboard.press('Escape');
    await popover.waitFor({ state: 'hidden' });
    await waitForMotionSettled(page, 180);
  }
}

async function verifySvgStageImage(page, svgTestId) {
  return page.evaluate(async (testId) => {
    const svg = document.querySelector(`[data-testid="${testId}"]`);
    if (!svg) return { ok: false, reason: `SVG ${testId} not found` };
    const imgEl = svg.querySelector('image');
    if (!imgEl) return { ok: false, reason: 'SVG <image> missing' };
    const href = imgEl.getAttribute('href') || imgEl.getAttribute('xlink:href');
    if (!href) return { ok: false, reason: 'SVG <image> href empty' };

    const rect = imgEl.getBoundingClientRect();
    const probe = new Image();
    probe.src = href;
    try {
      await probe.decode();
    } catch {
      return { ok: false, href, reason: 'Image decode failed' };
    }

    return {
      ok: probe.complete && probe.naturalWidth >= 800 && rect.width > 0 && rect.height > 0,
      href,
      complete: probe.complete,
      naturalWidth: probe.naturalWidth,
      naturalHeight: probe.naturalHeight,
      rect: {
        x: Math.round(rect.x * 10) / 10,
        y: Math.round(rect.y * 10) / 10,
        width: Math.round(rect.width * 10) / 10,
        height: Math.round(rect.height * 10) / 10,
      },
    };
  }, svgTestId);
}

async function measureSvgPolygons(page, svgTestId, selectorPrefix) {
  return page.evaluate(
    ({ testId, prefix }) => {
      const svg = document.querySelector(`[data-testid="${testId}"]`);
      if (!svg) return null;
      const svgRect = svg.getBoundingClientRect();
      const imgEl = svg.querySelector('image');
      const imgRect = imgEl ? imgEl.getBoundingClientRect() : svgRect;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const header = document.querySelector('header');
      const headerRect = header ? header.getBoundingClientRect() : null;
      const headerBottom = headerRect ? headerRect.bottom : 0;
      const polys = Array.from(svg.querySelectorAll(`polygon[data-testid^="${prefix}"]`));

      return {
        viewport: { vw, vh },
        headerHeight: headerRect ? Math.round(headerRect.height * 10) / 10 : 0,
        headerBottom: Math.round(headerBottom * 10) / 10,
        svgRect: {
          x: Math.round(svgRect.x * 10) / 10,
          y: Math.round(svgRect.y * 10) / 10,
          width: Math.round(svgRect.width * 10) / 10,
          height: Math.round(svgRect.height * 10) / 10,
        },
        imgRect: {
          x: imgRect.x,
          y: imgRect.y,
          width: imgRect.width,
          height: imgRect.height,
        },
        polygons: polys.map((el) => {
          const r = el.getBoundingClientRect();
          const cx = r.x + r.width / 2;
          const cy = r.y + r.height / 2;
          const topElAtCenter = document.elementFromPoint(cx, cy);
          const centerHitIsSelf = topElAtCenter === el;
          return {
            testId: el.getAttribute('data-testid'),
            ariaLabel: el.getAttribute('aria-label'),
            rect: {
              x: Math.round(r.x * 10) / 10,
              y: Math.round(r.y * 10) / 10,
              width: Math.round(r.width * 10) / 10,
              height: Math.round(r.height * 10) / 10,
              right: Math.round(r.right * 10) / 10,
              bottom: Math.round(r.bottom * 10) / 10,
            },
            norm: {
              x: imgRect.width ? (r.x - imgRect.x) / imgRect.width : 0,
              y: imgRect.height ? (r.y - imgRect.y) / imgRect.height : 0,
              w: imgRect.width ? r.width / imgRect.width : 0,
              h: imgRect.height ? r.height / imgRect.height : 0,
            },
            inViewport:
              r.width > 0 &&
              r.height > 0 &&
              r.x >= -1 &&
              r.y >= headerBottom - 1 &&
              r.x + r.width <= vw + 1 &&
              r.y + r.height <= vh + 1,
            inStageBounds:
              r.width > 0 &&
              r.height > 0 &&
              r.x >= svgRect.x - 2 &&
              r.y >= svgRect.y - 2 &&
              r.x + r.width <= svgRect.x + svgRect.width + 2 &&
              r.y + r.height <= svgRect.y + svgRect.height + 2,
            inImageBounds:
              r.width > 0 &&
              r.height > 0 &&
              r.x >= imgRect.x - 2 &&
              r.y >= imgRect.y - 2 &&
              r.x + r.width <= imgRect.x + imgRect.width + 2 &&
              r.y + r.height <= imgRect.y + imgRect.height + 2,
            centerHitIsSelf,
            topElAtCenterTag: topElAtCenter?.tagName ?? null,
            topElAtCenterTestId:
              topElAtCenter?.getAttribute?.('data-testid') ??
              topElAtCenter?.closest?.('[data-testid]')?.getAttribute?.('data-testid') ??
              null,
          };
        }),
      };
    },
    { testId: svgTestId, prefix: selectorPrefix },
  );
}

async function auditTowerDesktopChrome(page, viewportLabel) {
  return page.evaluate((label) => {
    const aabbOverlap = (a, b) => {
      if (!a || !b) return { overlaps: false, area: 0, dx: 0, dy: 0 };
      const dx = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
      const dy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      return {
        overlaps: dx > 0.5 && dy > 0.5,
        area: Math.round(dx * dy),
        dx: Math.round(dx * 10) / 10,
        dy: Math.round(dy * 10) / 10,
      };
    };

    const card = document.querySelector('[data-testid="tower-floor-selector-card"]');
    const plaque = document.querySelector('[data-testid="tower-editorial-plaque"]');
    const slider = document.querySelector('[data-testid="tower-floor-slider"]');
    const enterBtn = document.querySelector('[data-testid="tower-floor-enter-btn"]');
    const leader = document.querySelector('[data-testid="tower-elevation-leader"]');
    const polys = Array.from(document.querySelectorAll('polygon[data-testid^="floor-hotspot-"]'));

    const navTestIds = [
      'nav-link-tower',
      'nav-link-floors',
      'nav-link-architecture',
      'nav-link-location',
    ];
    const navLinks = navTestIds.map((id) => {
      const el = document.querySelector(`[data-testid="${id}"]`);
      const r = el?.getBoundingClientRect() ?? null;
      return {
        id,
        visible: Boolean(r && r.width > 0 && r.height >= 44),
        width: r ? Math.round(r.width) : 0,
        height: r ? Math.round(r.height) : 0,
      };
    });

    const cr = card?.getBoundingClientRect() ?? null;
    const pr = plaque?.getBoundingClientRect() ?? null;
    const sr = slider?.getBoundingClientRect() ?? null;
    const er = enterBtn?.getBoundingClientRect() ?? null;
    const lr = leader?.getBoundingClientRect() ?? null;

    const cardPolyOverlaps = polys
      .map((poly) => ({
        id: poly.getAttribute('data-testid'),
        ...aabbOverlap(cr, poly.getBoundingClientRect()),
      }))
      .filter((x) => x.overlaps);

    const plaquePolyOverlaps = polys
      .map((poly) => ({
        id: poly.getAttribute('data-testid'),
        ...aabbOverlap(pr, poly.getBoundingClientRect()),
      }))
      .filter((x) => x.overlaps);

    const plaqueCardOverlap = aabbOverlap(pr, cr);

    const allNavVisible = navLinks.every((n) => n.visible);
    const plaqueVisible = Boolean(pr && pr.width > 0 && pr.height > 0);
    const cardVisible = Boolean(cr && cr.width > 0 && cr.height > 0 && sr && sr.height >= 44 && er && er.height >= 44);
    const hasLeader = Boolean(lr && lr.width > 0 && lr.height > 0);

    return {
      label,
      allNavVisible,
      navLinks,
      plaqueVisible,
      cardVisible,
      hasLeader,
      cardPolyOverlaps,
      plaquePolyOverlaps,
      plaqueCardOverlap,
      plaqueRect: pr
        ? {
            left: Math.round(pr.left),
            right: Math.round(pr.right),
            top: Math.round(pr.top),
            bottom: Math.round(pr.bottom),
            width: Math.round(pr.width),
            height: Math.round(pr.height),
          }
        : null,
      cardRect: cr
        ? {
            left: Math.round(cr.left),
            right: Math.round(cr.right),
            top: Math.round(cr.top),
            bottom: Math.round(cr.bottom),
            width: Math.round(cr.width),
            height: Math.round(cr.height),
          }
        : null,
      ok:
        allNavVisible &&
        plaqueVisible &&
        cardVisible &&
        hasLeader &&
        cardPolyOverlaps.length === 0 &&
        plaquePolyOverlaps.length === 0 &&
        !plaqueCardOverlap.overlaps,
    };
  }, viewportLabel);
}

async function measureRoomDockLayout(page) {
  return page.evaluate(() => {
    const toolbar = document.querySelector('[data-testid="room-style-toolbar"]');
    const card = document.querySelector('[data-testid="context-info-card"]');
    const tr = toolbar?.getBoundingClientRect() ?? null;
    const cr = card?.getBoundingClientRect() ?? null;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const docScrollH = document.documentElement.scrollHeight;

    let overlaps = false;
    if (tr && cr) {
      const overlapX = cr.left < tr.right - 1 && cr.right > tr.left + 1;
      const overlapY = cr.top < tr.bottom - 1 && cr.bottom > tr.top + 1;
      overlaps = overlapX && overlapY;
    }

    return {
      vw,
      vh,
      docScrollH,
      overlaps,
      cardRect: cr
        ? {
            left: Math.round(cr.left),
            right: Math.round(cr.right),
            top: Math.round(cr.top),
            bottom: Math.round(cr.bottom),
          }
        : null,
      toolbarRect: tr
        ? {
            left: Math.round(tr.left),
            right: Math.round(tr.right),
            top: Math.round(tr.top),
            bottom: Math.round(tr.bottom),
          }
        : null,
    };
  });
}

async function runAxeAudit(page, label) {
  const report = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  const summary = {
    total: report.violations.length,
    critical: report.violations.filter((v) => v.impact === 'critical'),
    serious: report.violations.filter((v) => v.impact === 'serious'),
    moderate: report.violations.filter((v) => v.impact === 'moderate'),
    minor: report.violations.filter((v) => v.impact === 'minor'),
  };

  axeReports[label] = {
    total: summary.total,
    criticalCount: summary.critical.length,
    seriousCount: summary.serious.length,
    moderateCount: summary.moderate.length,
    minorCount: summary.minor.length,
    violations: report.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        failureSummary: n.failureSummary,
      })),
    })),
  };

  const pass = summary.critical.length === 0 && summary.serious.length === 0;
  record(
    `Axe WCAG Audit (${label})`,
    pass,
    `critical=${summary.critical.length}, serious=${summary.serious.length}, moderate=${summary.moderate.length}, minor=${summary.minor.length}`,
  );
  return summary;
}

async function testStageZoomControls(page, svgTestId, stageLabel) {
  const getViewBoxWidth = async () => {
    const vb = await page.locator(`[data-testid="${svgTestId}"]`).getAttribute('viewBox');
    const parts = (vb ?? '').trim().split(/\s+/).map(Number);
    return { raw: vb, width: parts[2] ?? NaN };
  };

  const initial = await getViewBoxWidth();
  await page.locator('[data-testid="stage-zoom-in"]').click();
  await waitForMotionSettled(page, 140);
  const zoomedIn = await getViewBoxWidth();
  const resetVisible = await page.locator('[data-testid="stage-zoom-reset"]').isVisible();

  await page.locator('[data-testid="stage-zoom-out"]').click();
  await waitForMotionSettled(page, 140);
  const zoomedBackOut = await getViewBoxWidth();

  // Zoom in twice and click Reset
  await page.locator('[data-testid="stage-zoom-in"]').click();
  await page.locator('[data-testid="stage-zoom-in"]').click();
  await waitForMotionSettled(page, 140);
  const zoomed2x = await getViewBoxWidth();
  await page.locator('[data-testid="stage-zoom-reset"]').click();
  await waitForMotionSettled(page, 140);
  const afterReset = await getViewBoxWidth();

  const ok =
    Number.isFinite(initial.width) &&
    zoomedIn.width < initial.width &&
    resetVisible &&
    Math.abs(zoomedBackOut.width - initial.width) < 1 &&
    zoomed2x.width < zoomedIn.width &&
    Math.abs(afterReset.width - initial.width) < 1;

  record(
    `${stageLabel}: Zoom Controls (+ / − / Sıfırla) shrink & restore SVG viewBox cleanly`,
    ok,
    `initW=${initial.width}, +1W=${zoomedIn.width}, +2W=${zoomed2x.width}, resetW=${afterReset.width}`,
  );
}

async function runLaptop1366Suite(browser) {
  console.log('\n=== LAPTOP SUITE (1366x768) ===');
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  attachTelemetry(page, 'laptop1366');

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  const towerPolys = await measureSvgPolygons(page, 'svg-stage-tower', 'floor-hotspot-');
  const docScrollH = await page.evaluate(() => document.documentElement.scrollHeight);
  const chromeAudit = await auditTowerDesktopChrome(page, 'laptop1366');
  metrics.laptop1366TowerChrome = chromeAudit;

  const all7InViewport =
    towerPolys &&
    towerPolys.polygons.length === 7 &&
    towerPolys.polygons.every((p) => p.inViewport && p.inStageBounds && p.centerHitIsSelf);

  record(
    'Laptop 1366x768 Step 1: Navbar <= 56px + 4 nav-links + EditorialPlaque + FloorSelectorCard + leader with 0 px AABB overlap against 7 floors',
    Boolean(
      towerPolys &&
        towerPolys.headerHeight <= 56 &&
        docScrollH <= 768 &&
        all7InViewport &&
        chromeAudit.ok,
    ),
    `headerH=${towerPolys?.headerHeight}, docScrollH=${docScrollH}, all7=${all7InViewport}, nav=${chromeAudit.allNavVisible}, plaquePolys=${JSON.stringify(chromeAudit.plaquePolyOverlaps)}, cardPolys=${JSON.stringify(chromeAudit.cardPolyOverlaps)}, plaqueVsCard=${chromeAudit.plaqueCardOverlap.overlaps}`,
  );

  await page.locator('[data-testid="floor-hotspot-floor-04"]').hover();
  await waitForMotionSettled(page, 220);
  await captureShot(page, 'v3_desktop_1366_tower.png');
  await runAxeAudit(page, 'laptop1366_step1_tower');

  // Drill down to Step 3 APARTMENT_3D
  await page.locator('[data-testid="floor-hotspot-floor-04"]').click();
  await page.locator('[data-testid="svg-stage-floor-floor-04"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  await page.locator('[data-testid="unit-hotspot-unit-0402"]').click();
  await page.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  const aptScrollH = await page.evaluate(() => document.documentElement.scrollHeight);
  const aptRoomPolys = await measureSvgPolygons(page, 'svg-stage-unit-unit-0402', 'room-hotspot-');
  const all4RoomsOk =
    aptRoomPolys &&
    aptRoomPolys.polygons.length === 4 &&
    aptRoomPolys.polygons.every((p) => p.inViewport && p.centerHitIsSelf);

  const blockedLaptopRooms =
    aptRoomPolys?.polygons
      .filter((p) => !p.inViewport || !p.centerHitIsSelf)
      .map(
        (p) =>
          `${p.testId}(inVP=${p.inViewport},y=${p.rect.y},hitSelf=${p.centerHitIsSelf},top=${p.topElAtCenterTestId || p.topElAtCenterTag})`,
      ) ?? [];

  record(
    'Laptop 1366x768 Step 3: APARTMENT_3D fits <= 768px & all 4 rooms unobstructed',
    Boolean(aptScrollH <= 768 && all4RoomsOk),
    `docScrollH=${aptScrollH}, rooms=${aptRoomPolys?.polygons.length}, all4Ok=${all4RoomsOk}, blocked=${blockedLaptopRooms.join(', ') || 'none'}`,
  );

  // Step 4 ROOM_VIEW
  await page.locator('[data-testid="room-hotspot-living-bosphorus"]').click();
  await page.locator('[data-testid="room-stage-image"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 620);

  const dock = await measureRoomDockLayout(page);
  record(
    'Laptop 1366x768 Step 4: ROOM_VIEW fits <= 768px with zero overlap between frameless caption & floating RoomStyleToolbar',
    Boolean(
      dock.docScrollH <= 768 &&
        dock.cardRect &&
        dock.toolbarRect &&
        !dock.overlaps &&
        dock.cardRect.bottom <= 769 &&
        dock.toolbarRect.bottom <= 769,
    ),
    `docScrollH=${dock.docScrollH}, overlaps=${dock.overlaps}, card=${JSON.stringify(dock.cardRect)}, toolbar=${JSON.stringify(dock.toolbarRect)}`,
  );

  await context.close();
}

async function runFullHd1920Suite(browser) {
  console.log('\n=== FULL HD SUITE (1920x1080) ===');
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  attachTelemetry(page, 'fullhd1920');

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  const towerPolys = await measureSvgPolygons(page, 'svg-stage-tower', 'floor-hotspot-');
  const docScrollH = await page.evaluate(() => document.documentElement.scrollHeight);
  const chromeAudit = await auditTowerDesktopChrome(page, 'fullhd1920');
  metrics.fullhd1920TowerChrome = chromeAudit;
  const all7Ok =
    towerPolys &&
    towerPolys.polygons.length === 7 &&
    towerPolys.polygons.every((p) => p.inViewport && p.inStageBounds && p.centerHitIsSelf);

  record(
    'Full HD 1920x1080 Step 1: Navbar <= 56px + 4 nav-links + EditorialPlaque + FloorSelectorCard + leader with 0 px AABB overlap against 7 floors',
    Boolean(
      towerPolys &&
        towerPolys.headerHeight <= 56 &&
        docScrollH <= 1080 &&
        all7Ok &&
        chromeAudit.ok,
    ),
    `headerH=${towerPolys?.headerHeight}, docScrollH=${docScrollH}, nav=${chromeAudit.allNavVisible}, plaquePolys=${JSON.stringify(chromeAudit.plaquePolyOverlaps)}, cardPolys=${JSON.stringify(chromeAudit.cardPolyOverlaps)}, plaqueVsCard=${chromeAudit.plaqueCardOverlap.overlaps}`,
  );

  await context.close();
}

async function runDesktopSuite(browser) {
  console.log('\n=== DESKTOP SUITE (1440x900) ===');
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  attachTelemetry(page, 'desktop');

  // 1. STEP 1: TOWER + V3-M5 LANDING CHROME & PROJECT DOSSIER MODAL
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  const towerImg = await verifySvgStageImage(page, 'svg-stage-tower');
  metrics.desktopTowerImg = towerImg;
  record(
    'Desktop Step 1: tower-hero <image> loaded (naturalWidth >= 800)',
    towerImg.ok,
    `${towerImg.href} (${towerImg.naturalWidth}x${towerImg.naturalHeight}, rendered ${towerImg.rect?.width}x${towerImg.rect?.height})`,
  );

  const towerPolys = await measureSvgPolygons(page, 'svg-stage-tower', 'floor-hotspot-');
  metrics.desktopTowerPolys = towerPolys;
  const chromeAudit = await auditTowerDesktopChrome(page, 'desktop1440');
  metrics.desktop1440TowerChrome = chromeAudit;

  const all7Present = towerPolys && towerPolys.polygons.length === 7;
  const all7Clickable =
    all7Present &&
    towerPolys.polygons.every((p) => p.inViewport && p.centerHitIsSelf);
  const blockedFloors = towerPolys
    ? towerPolys.polygons
        .filter((p) => !p.inViewport || !p.centerHitIsSelf)
        .map(
          (p) =>
            `${p.testId}(inVP=${p.inViewport},hitSelf=${p.centerHitIsSelf},top=${p.topElAtCenterTestId || p.topElAtCenterTag})`,
        )
    : [];
  record(
    'Desktop 1440x900 Step 1: Navbar <= 56px + 4 nav-links + 7/7 floors unobstructed + EditorialPlaque & FloorSelectorCard 0 px AABB overlap',
    Boolean(all7Clickable && towerPolys.headerHeight <= 56 && chromeAudit.ok),
    all7Clickable && chromeAudit.ok
      ? `headerH=${towerPolys.headerHeight}, 7/7 unobstructed, plaque=${JSON.stringify(chromeAudit.plaqueRect)}, card=${JSON.stringify(chromeAudit.cardRect)}`
      : `headerH=${towerPolys?.headerHeight}, blocked=${blockedFloors.join(', ') || 'none'}, plaquePolys=${JSON.stringify(chromeAudit.plaquePolyOverlaps)}, cardPolys=${JSON.stringify(chromeAudit.cardPolyOverlaps)}, plaqueVsCard=${chromeAudit.plaqueCardOverlap.overlaps}`,
  );

  const floor01 = towerPolys?.polygons.find((p) => p.testId === 'floor-hotspot-floor-01');
  const floor07 = towerPolys?.polygons.find((p) => p.testId === 'floor-hotspot-floor-07');
  const floor01LabelOk = Boolean(
    floor01?.ariaLabel?.includes('1. Kat') && !floor01?.ariaLabel?.includes('7. Kat'),
  );
  const floor07LabelOk = Boolean(
    floor07?.ariaLabel?.includes('7. Kat') &&
      floor07?.ariaLabel?.includes('Penthouse') &&
      !floor07?.ariaLabel?.includes('1. Kat'),
  );
  const orderedIds = ['floor-07', 'floor-06', 'floor-05', 'floor-04', 'floor-03', 'floor-02', 'floor-01'];
  const ys = orderedIds.map(
    (id) => towerPolys?.polygons.find((p) => p.testId === `floor-hotspot-${id}`)?.rect.y ?? NaN,
  );
  const strictMonotonicY = ys.every((y, i) => Number.isFinite(y) && (i === 0 || ys[i - 1] < y));

  // Bi-directional hover <-> TowerFloorSelectorCard sync + elevation leader check
  await page.locator('[data-testid="floor-hotspot-floor-01"]').hover();
  await waitForMotionSettled(page, 160);
  const cardHeadingFloor01 = await page.locator('[data-testid="tower-floor-selector-card"] h1').innerText();
  const leaderText01 = (await page.locator('[data-testid="tower-elevation-leader"]').textContent()) ?? '';
  const hover01Ok =
    cardHeadingFloor01.includes('Kat 1') &&
    !cardHeadingFloor01.includes('Kat 7') &&
    leaderText01.includes('01');

  await page.locator('[data-testid="floor-hotspot-floor-07"]').hover();
  await waitForMotionSettled(page, 160);
  const cardHeadingFloor07 = await page.locator('[data-testid="tower-floor-selector-card"] h1').innerText();
  const cardTextFloor07 = await page.locator('[data-testid="tower-floor-selector-card"]').innerText();
  const leaderText07 = (await page.locator('[data-testid="tower-elevation-leader"]').textContent()) ?? '';
  const hover07Ok =
    cardHeadingFloor07.includes('Kat 7') &&
    cardTextFloor07.includes('Penthouse') &&
    leaderText07.includes('07');

  // Move pointer off floor-07 polygon so hover does not override slider activeFloorId in elevation leader
  await page.mouse.move(10, 10);
  await waitForMotionSettled(page, 120);

  // Test floor range slider scrubbing to Floor 4 (index 3)
  const floorSlider = page.locator('[data-testid="tower-floor-slider"]');
  await floorSlider.fill('3');
  await waitForMotionSettled(page, 180);
  const cardHeadingSlider04 = await page.locator('[data-testid="tower-floor-selector-card"] h1').innerText();
  const leaderText04 = (await page.locator('[data-testid="tower-elevation-leader"]').textContent()) ?? '';
  const sliderSyncOk = cardHeadingSlider04.includes('Kat 4') && leaderText04.includes('04');
  const towerScrollH = await page.evaluate(() => document.documentElement.scrollHeight);

  record(
    'Desktop Step 1: floor-01/07 monotonic Y, bi-directional hover/slider <-> TowerFloorSelectorCard & elevation leader sync',
    floor01LabelOk &&
      floor07LabelOk &&
      strictMonotonicY &&
      hover01Ok &&
      hover07Ok &&
      sliderSyncOk &&
      towerScrollH <= 900,
    `f01.y=${floor01?.rect.y}, f07.y=${floor07?.rect.y}, hover01=${hover01Ok}, hover07=${hover07Ok}, slider04=${sliderSyncOk}, docScrollH=${towerScrollH}`,
  );

  await captureShot(page, 'v3_desktop_1440_tower.png');
  await runAxeAudit(page, 'desktop_step1_tower');

  // V3-M5 ProjectDossierModal full interaction flow (architecture -> location -> viewing submit -> Escape close)
  await page.locator('[data-testid="nav-link-architecture"]').click();
  const dossierModal = page.locator('[data-testid="project-dossier-modal"]');
  await dossierModal.waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 360);
  const archPanelVisible = await page.locator('[data-testid="dossier-panel-architecture"]').isVisible();

  await captureShot(page, 'v3_desktop_1440_dossier.png');
  await runAxeAudit(page, 'desktop_project_dossier_modal');

  await page.locator('[data-testid="dossier-tab-location"]').click();
  await waitForMotionSettled(page, 220);
  const locPanelVisible = await page.locator('[data-testid="dossier-panel-location"]').isVisible();

  await page.locator('[data-testid="dossier-tab-viewing"]').click();
  await waitForMotionSettled(page, 220);
  const viewingPanelVisible = await page.locator('[data-testid="dossier-panel-viewing"]').isVisible();

  await page.locator('[data-testid="viewing-name-input"]').fill('Selim Karahan');
  await page.locator('[data-testid="viewing-contact-input"]').fill('+90 532 555 0199');
  await page.locator('[data-testid="viewing-typology-3+1"]').click();
  await page.locator('[data-testid="viewing-submit-btn"]').click();
  await page.locator('[data-testid="viewing-confirmation"]').waitFor({ state: 'visible' });
  const confirmText = await page.locator('[data-testid="viewing-confirmation"]').innerText();

  await page.keyboard.press('Escape');
  await dossierModal.waitFor({ state: 'hidden' });
  await waitForMotionSettled(page, 260);
  const dossierClosedAfterEsc = !(await dossierModal.isVisible());

  record(
    'Desktop V3-M5 ProjectDossierModal: nav-link-architecture -> location -> viewing form submit -> confirmation -> Escape close',
    archPanelVisible &&
      locPanelVisible &&
      viewingPanelVisible &&
      confirmText.includes('Selim Karahan') &&
      dossierClosedAfterEsc,
    `arch=${archPanelVisible}, loc=${locPanelVisible}, viewing=${viewingPanelVisible}, confirmed=${confirmText.includes('Selim Karahan')}, escClosed=${dossierClosedAfterEsc}`,
  );

  // 2. STEP 2: FLOOR_PLATE (via tower-floor-enter-btn — verifies 4-step spine, never skips to ROOM_VIEW!)
  await page.locator('[data-testid="tower-floor-enter-btn"]').click();
  await page.locator('[data-testid="svg-stage-floor-floor-04"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  const floorImg = await verifySvgStageImage(page, 'svg-stage-floor-floor-04');
  metrics.desktopFloorImg = floorImg;
  const backLabelOnFloor = await page.locator('[data-testid="nav-back-btn"]').innerText();
  record(
    'Desktop Step 2: CTA enters FLOOR_PLATE (floor-typical loaded, contextual Back="Kuleye Dön")',
    floorImg.ok &&
      floorImg.href.includes('floor-typical') &&
      backLabelOnFloor.includes('Kuleye Dön'),
    `${floorImg.href} (${floorImg.naturalWidth}x${floorImg.naturalHeight}), back="${backLabelOnFloor.trim()}"`,
  );

  const floorUnitPolys = await measureSvgPolygons(
    page,
    'svg-stage-floor-floor-04',
    'unit-hotspot-',
  );
  metrics.desktopFloorUnitPolys = floorUnitPolys;

  const unitLabels = floorUnitPolys?.polygons.map((p) => p.ariaLabel ?? '') ?? [];
  const hasTypologies =
    unitLabels.some((l) => l.includes('1+1')) &&
    unitLabels.some((l) => l.includes('2+1')) &&
    unitLabels.some((l) => l.includes('3+1'));
  const all4InBounds =
    floorUnitPolys &&
    floorUnitPolys.polygons.length === 4 &&
    floorUnitPolys.polygons.every((p) => p.inImageBounds && p.inViewport);
  const blockedUnits =
    floorUnitPolys?.polygons
      .filter((p) => !p.centerHitIsSelf)
      .map((p) => `${p.testId}(top=${p.topElAtCenterTestId || p.topElAtCenterTag})`) ?? [];

  record(
    'Desktop Step 2: 4 unit polygons (1+1, 2+1, 3+1) inside image bounds & clickable',
    Boolean(all4InBounds && hasTypologies && blockedUnits.length === 0),
    `count=${floorUnitPolys?.polygons.length}, inBounds=${all4InBounds}, typologies=${hasTypologies}, blockedCenter=${blockedUnits.length ? blockedUnits.join(', ') : 'none'}`,
  );

  await testStageZoomControls(page, 'svg-stage-floor-floor-04', 'Desktop Step 2');

  await captureShot(page, 'v3_desktop_1440_floor.png');
  await runAxeAudit(page, 'desktop_step2_floor');

  // 3. STEP 3: APARTMENT_3D
  await page.locator('[data-testid="unit-hotspot-unit-0402"]').click();
  await page.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  const aptImg = await verifySvgStageImage(page, 'svg-stage-unit-unit-0402');
  metrics.desktopAptImg = aptImg;
  const backLabelOnApt = await page.locator('[data-testid="nav-back-btn"]').innerText();
  record(
    'Desktop Step 3: Apartment 3D isometric <image> loaded & contextual Back="Kat Planına Dön"',
    aptImg.ok && backLabelOnApt.includes('Kat Planına Dön'),
    `${aptImg.href} (${aptImg.naturalWidth}x${aptImg.naturalHeight}), back="${backLabelOnApt.trim()}"`,
  );

  const roomPolys = await measureSvgPolygons(
    page,
    'svg-stage-unit-unit-0402',
    'room-hotspot-',
  );
  metrics.desktopRoomPolys = roomPolys;
  const expectedRooms = ['living-bosphorus', 'kitchen-dining', 'master-suite', 'guest-study'];
  const presentRoomIds =
    roomPolys?.polygons.map((p) => p.testId.replace('room-hotspot-', '')) ?? [];
  const allRoomsOk =
    expectedRooms.every((id) => presentRoomIds.includes(id)) &&
    roomPolys.polygons.every((p) => p.inImageBounds && p.inViewport && p.centerHitIsSelf);

  record(
    'Desktop Step 3: All 4 room polygons clickable & inside image bounds',
    Boolean(allRoomsOk),
    `rooms=[${presentRoomIds.join(', ')}]`,
  );

  await testStageZoomControls(page, 'svg-stage-unit-unit-0402', 'Desktop Step 3');

  // Test ContextInfoCard collapse / expand toggle
  const cardLoc = page.locator('[data-testid="context-info-card"]');
  const toggleBtn = page.locator('[data-testid="context-card-toggle"]');
  const expandedHeight = (await cardLoc.boundingBox())?.height ?? 0;
  await toggleBtn.click();
  await waitForMotionSettled(page, 160);
  const collapsedHeight = (await cardLoc.boundingBox())?.height ?? 0;
  const expandedAttrAfterCollapse = await toggleBtn.getAttribute('aria-expanded');
  await toggleBtn.click();
  await waitForMotionSettled(page, 160);
  const restoredHeight = (await cardLoc.boundingBox())?.height ?? 0;
  const expandedAttrAfterRestore = await toggleBtn.getAttribute('aria-expanded');

  record(
    'Desktop Step 3: ContextInfoCard collapse/expand toggle works cleanly',
    expandedHeight > collapsedHeight + 60 &&
      expandedAttrAfterCollapse === 'false' &&
      Math.abs(restoredHeight - expandedHeight) < 2 &&
      expandedAttrAfterRestore === 'true',
    `expandedH=${Math.round(expandedHeight)}, collapsedH=${Math.round(collapsedHeight)}, restoredH=${Math.round(restoredHeight)}`,
  );

  await captureShot(page, 'v3_desktop_1440_unit.png');
  await runAxeAudit(page, 'desktop_step3_apartment');

  // 4. STEP 4: ROOM_VIEW
  await page.locator('[data-testid="room-hotspot-living-bosphorus"]').click();
  const roomImgLoc = page.locator('[data-testid="room-stage-image"]');
  await roomImgLoc.waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return img && img.complete && img.naturalWidth >= 800;
  });
  await waitForMotionSettled(page, 650);

  const modernInfo = await roomImgLoc.evaluate((img) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    currentSrc: img.currentSrc,
  }));
  const hashModern = sha256(await roomImgLoc.screenshot());
  const backLabelOnRoom = await page.locator('[data-testid="nav-back-btn"]').innerText();

  record(
    'Desktop Step 4: Modern Lüks (Furnished) loaded & contextual Back="Daire Planına Dön"',
    modernInfo.complete &&
      modernInfo.naturalWidth >= 800 &&
      modernInfo.currentSrc.includes('living-bosphorus-modern-luxury') &&
      backLabelOnRoom.includes('Daire Planına Dön'),
    `src=${modernInfo.currentSrc} (${modernInfo.naturalWidth}x${modernInfo.naturalHeight}), back="${backLabelOnRoom.trim()}", sha256=${hashModern.slice(0, 14)}...`,
  );

  const roomDock = await measureRoomDockLayout(page);
  record(
    'Desktop Step 4: Frameless caption & floating RoomStyleToolbar fit inside 900px viewport with 0 overlap',
    Boolean(
      roomDock.docScrollH <= roomDock.vh &&
        roomDock.cardRect &&
        roomDock.toolbarRect &&
        !roomDock.overlaps &&
        roomDock.cardRect.bottom <= roomDock.vh + 1 &&
        roomDock.toolbarRect.bottom <= roomDock.vh + 1,
    ),
    `vh=${roomDock.vh}, docScrollH=${roomDock.docScrollH}, overlaps=${roomDock.overlaps}, card=${JSON.stringify(roomDock.cardRect)}, toolbar=${JSON.stringify(roomDock.toolbarRect)}`,
  );

  // Test frameless caption on-demand telemetry toggle (`room-unit-telemetry-toggle`)
  const telemetryToggle = page.locator('[data-testid="room-unit-telemetry-toggle"]');
  await telemetryToggle.click();
  const telemetryPanel = page.locator('[data-testid="room-unit-telemetry-panel"]');
  await telemetryPanel.waitFor({ state: 'visible' });
  const telemetryPriceText = await page.locator('[data-testid="context-unit-price"]').innerText();
  await telemetryToggle.click();
  await telemetryPanel.waitFor({ state: 'hidden' });

  record(
    'Desktop Step 4: Frameless caption on-demand Residence Specs toggle opens & closes cleanly',
    telemetryPriceText.trim().length > 2,
    `price="${telemetryPriceText.trim()}"`,
  );

  await captureShot(page, 'v3_desktop_1440_room_living.png');

  // Test room-fit-toggle-btn (Tam Kadraj <-> Sığdır)
  const fitBtn = page.locator('[data-testid="room-fit-toggle-btn"]');
  const clsBeforeFit = await roomImgLoc.getAttribute('class');
  const pressedBeforeFit = await fitBtn.getAttribute('aria-pressed');
  await fitBtn.click();
  await waitForMotionSettled(page, 140);
  const clsAfterFit = await roomImgLoc.getAttribute('class');
  const pressedAfterFit = await fitBtn.getAttribute('aria-pressed');
  await fitBtn.click();
  await waitForMotionSettled(page, 140);
  const clsRestoredFit = await roomImgLoc.getAttribute('class');

  record(
    'Desktop Step 4: room-fit-toggle-btn toggles object-cover <-> object-contain cleanly',
    Boolean(
      clsBeforeFit?.includes('object-cover') &&
        pressedBeforeFit === 'false' &&
        clsAfterFit?.includes('object-contain') &&
        pressedAfterFit === 'true' &&
        clsRestoredFit?.includes('object-cover'),
    ),
    `before=object-cover(${pressedBeforeFit}), after=object-contain(${pressedAfterFit}), restored=object-cover`,
  );

  // Switch to Minimalist -> verify distinct real render + NO pending banner
  await page.locator('[data-testid="style-btn-minimalist"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return (
      img &&
      img.complete &&
      img.naturalWidth >= 800 &&
      img.currentSrc.includes('living-bosphorus-minimalist')
    );
  });
  await waitForMotionSettled(page, 460);

  const minimalistInfo = await roomImgLoc.evaluate((img) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    currentSrc: img.currentSrc,
  }));
  const hashMinimalist = sha256(await roomImgLoc.screenshot());
  const pendingOnMinimalist = await page
    .locator('[data-testid="concept-pending-banner"]')
    .isVisible();

  // Switch to Japandi (NEWLY GENERATED in #24!) -> verify real render + NO pending banner + NO pending dot
  await page.locator('[data-testid="style-btn-japandi"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return (
      img &&
      img.complete &&
      img.naturalWidth >= 800 &&
      img.currentSrc.includes('living-bosphorus-japandi')
    );
  });
  await waitForMotionSettled(page, 460);

  const japandiInfo = await roomImgLoc.evaluate((img) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    currentSrc: img.currentSrc,
  }));
  const hashJapandi = sha256(await roomImgLoc.screenshot());
  const pendingBannerOnLivingJapandi = await page
    .locator('[data-testid="concept-pending-banner"]')
    .isVisible();
  const pendingLabelOnLivingJapandi = await page
    .locator('[data-testid="room-style-pending-label"]')
    .isVisible();
  const pendingDotOnLivingJapandi = await page
    .locator('[data-testid="style-pending-dot-japandi"]')
    .count();

  // Switch to Empty shell via V3 `empty-shell-toggle` -> verify 4th distinct render
  await page.locator('[data-testid="empty-shell-toggle"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return (
      img &&
      img.complete &&
      img.naturalWidth >= 800 &&
      img.currentSrc.includes('living-bosphorus-empty')
    );
  });
  await waitForMotionSettled(page, 460);

  const emptyInfo = await roomImgLoc.evaluate((img) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    currentSrc: img.currentSrc,
  }));
  const hashEmpty = sha256(await roomImgLoc.screenshot());

  const uniqueSrcs = new Set([
    modernInfo.currentSrc,
    minimalistInfo.currentSrc,
    japandiInfo.currentSrc,
    emptyInfo.currentSrc,
  ]);
  const uniqueHashes = new Set([hashModern, hashMinimalist, hashJapandi, hashEmpty]);

  record(
    'Desktop Step 4: living-bosphorus 4 real renders (Modern Lüks, Minimalist, Japandi, Boş) have 4 distinct currentSrc, 4 distinct SHA-256 & 0 pending badges',
    uniqueSrcs.size === 4 &&
      uniqueHashes.size === 4 &&
      !pendingOnMinimalist &&
      !pendingBannerOnLivingJapandi &&
      !pendingLabelOnLivingJapandi &&
      pendingDotOnLivingJapandi === 0,
    `uniqueSrcs=${uniqueSrcs.size}, uniqueHashes=${uniqueHashes.size}, japandiSrc=${japandiInfo.currentSrc} (${japandiInfo.naturalWidth}x${japandiInfo.naturalHeight}), pendingBanner=${pendingBannerOnLivingJapandi}, pendingDot=${pendingDotOnLivingJapandi}`,
  );

  // Switch back to Modern Lüks, then test IN-ROOM SPATIAL DOORWAY PORTALS (Living -> Kitchen -> Living)
  await page.locator('[data-testid="style-btn-modern-luxury"]').click();
  await waitForMotionSettled(page, 460);

  const livingPortalMetrics = await page.evaluate(() => {
    const portals = Array.from(document.querySelectorAll('button[data-testid^="room-portal-"]'));
    return portals.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        testId: el.getAttribute('data-testid'),
        width: Math.round(r.width),
        height: Math.round(r.height),
      };
    });
  });
  const portalHitTargetsOk =
    livingPortalMetrics.length === 3 &&
    livingPortalMetrics.every((p) => p.width >= 44 && p.height >= 44);

  // Click Living -> Kitchen doorway portal
  await page.locator('[data-testid="room-portal-living-to-kitchen"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return (
      img &&
      img.complete &&
      img.naturalWidth >= 800 &&
      img.currentSrc.includes('kitchen-dining-modern-luxury')
    );
  });
  await waitForMotionSettled(page, 620);

  const kitchenModernInfo = await roomImgLoc.evaluate((img) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    currentSrc: img.currentSrc,
  }));
  const kitchenPending = await page
    .locator('[data-testid="concept-pending-banner"]')
    .isVisible();
  const imgSlotsCountAfterGlide = await page
    .locator('[data-testid="double-buffered-room-viewer"] img')
    .count();

  await captureShot(page, 'v3_desktop_1440_room_kitchen_portal.png');

  // Verify NEWLY GENERATED (#24) kitchen-dining Minimalist & Japandi real renders (0 HTTP 404, 0 pending)
  const httpErrorsBeforeKitchenStyles = telemetry.httpErrors.length;
  await page.locator('[data-testid="style-btn-minimalist"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return (
      img &&
      img.complete &&
      img.naturalWidth >= 800 &&
      img.currentSrc.includes('kitchen-dining-minimalist')
    );
  });
  await waitForMotionSettled(page, 460);
  const kitchenMinInfo = await roomImgLoc.evaluate((img) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    currentSrc: img.currentSrc,
  }));
  const kitchenMinPending = await page
    .locator('[data-testid="concept-pending-banner"]')
    .isVisible();

  await page.locator('[data-testid="style-btn-japandi"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return (
      img &&
      img.complete &&
      img.naturalWidth >= 800 &&
      img.currentSrc.includes('kitchen-dining-japandi')
    );
  });
  await waitForMotionSettled(page, 460);
  const kitchenJapInfo = await roomImgLoc.evaluate((img) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    currentSrc: img.currentSrc,
  }));
  const kitchenJapPending = await page
    .locator('[data-testid="concept-pending-banner"]')
    .isVisible();
  const kitchenStyleHttpErrors = telemetry.httpErrors.length - httpErrorsBeforeKitchenStyles;

  record(
    'Desktop Step 4 (#24 Phase B): kitchen-dining Minimalist & Japandi load real renders with 0 HTTP 404 & 0 pending banners',
    kitchenMinInfo.complete &&
      kitchenMinInfo.naturalWidth >= 800 &&
      kitchenJapInfo.complete &&
      kitchenJapInfo.naturalWidth >= 800 &&
      !kitchenMinPending &&
      !kitchenJapPending &&
      kitchenStyleHttpErrors === 0,
    `min=${kitchenMinInfo.currentSrc} (${kitchenMinInfo.naturalWidth}x${kitchenMinInfo.naturalHeight}), jap=${kitchenJapInfo.currentSrc} (${kitchenJapInfo.naturalWidth}x${kitchenJapInfo.naturalHeight}), httpErrors=${kitchenStyleHttpErrors}`,
  );

  // Switch back to Modern Lüks, then click Kitchen -> Master Suite portal to verify ALL 3 newly generated (#41) master-suite styles (0 HTTP 404, 0 pending)
  await page.locator('[data-testid="style-btn-modern-luxury"]').click();
  await waitForMotionSettled(page, 420);
  const httpErrorsBeforeMaster = telemetry.httpErrors.length;
  await page.locator('[data-testid="room-portal-kitchen-to-master"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return (
      img &&
      img.complete &&
      img.naturalWidth >= 800 &&
      img.currentSrc.includes('master-suite-modern-luxury')
    );
  });
  await waitForMotionSettled(page, 520);
  const readRoomImgState = () =>
    roomImgLoc.evaluate((img) => ({
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      currentSrc: img.currentSrc,
    }));
  const masterModInfo = await readRoomImgState();
  const masterModPending = await page
    .locator('[data-testid="concept-pending-banner"]')
    .isVisible()
    .catch(() => false);

  await page.locator('[data-testid="style-btn-minimalist"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return img && img.complete && img.currentSrc.includes('master-suite-minimalist');
  });
  await waitForMotionSettled(page, 380);
  const masterMinInfo = await readRoomImgState();
  const masterMinPending = await page
    .locator('[data-testid="concept-pending-banner"]')
    .isVisible()
    .catch(() => false);

  await page.locator('[data-testid="style-btn-japandi"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return img && img.complete && img.currentSrc.includes('master-suite-japandi');
  });
  await waitForMotionSettled(page, 380);
  const masterJapInfo = await readRoomImgState();
  const masterJapPending = await page
    .locator('[data-testid="concept-pending-banner"]')
    .isVisible()
    .catch(() => false);

  const masterStyleHttpErrors = telemetry.httpErrors.length - httpErrorsBeforeMaster;
  record(
    'Desktop Step 4 (#41 Phase B): master-suite Modern Lüks, Minimalist & Japandi load real renders with 0 HTTP 404 & 0 pending banners',
    masterModInfo.complete &&
      masterModInfo.naturalWidth >= 800 &&
      masterMinInfo.complete &&
      masterMinInfo.naturalWidth >= 800 &&
      masterJapInfo.complete &&
      masterJapInfo.naturalWidth >= 800 &&
      !masterModPending &&
      !masterMinPending &&
      !masterJapPending &&
      masterStyleHttpErrors === 0,
    `mod=${masterModInfo.currentSrc}, min=${masterMinInfo.currentSrc}, jap=${masterJapInfo.currentSrc}, httpErrors=${masterStyleHttpErrors}`,
  );

  // Switch back to Modern Lüks, then click Master -> Guest Study portal to verify remaining pending concept banner (0 HTTP 404s)
  await page.locator('[data-testid="style-btn-modern-luxury"]').click();
  await waitForMotionSettled(page, 420);
  const httpErrorsBeforePending = telemetry.httpErrors.length;
  await page.locator('[data-testid="room-portal-master-to-study"]').click();
  await page.locator('[data-testid="concept-pending-banner"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 560);
  const studyBannerRole = await page
    .locator('[data-testid="concept-pending-banner"]')
    .getAttribute('role');
  const studyBannerText = await page
    .locator('[data-testid="concept-pending-banner"]')
    .innerText();
  const newHttpErrorsDuringPending = telemetry.httpErrors.length - httpErrorsBeforePending;

  record(
    'Desktop Step 4: Pending room style (guest-study Modern Lüks) emits 0 HTTP 404s & shows role="status" banner',
    studyBannerRole === 'status' &&
      studyBannerText.trim().length > 10 &&
      newHttpErrorsDuringPending === 0,
    `role=${studyBannerRole}, newHttpErrors=${newHttpErrorsDuringPending}`,
  );

  // Return via Guest Study -> Living portal
  await page.locator('[data-testid="room-portal-study-to-living"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return (
      img &&
      img.complete &&
      img.naturalWidth >= 800 &&
      img.currentSrc.includes('living-bosphorus-modern-luxury')
    );
  });
  await waitForMotionSettled(page, 620);

  await page.locator('[data-testid="room-portal-living-to-kitchen"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return img && img.complete && img.currentSrc.includes('kitchen-dining-modern-luxury');
  });
  await waitForMotionSettled(page, 620);
  await page.locator('[data-testid="room-portal-kitchen-to-living"]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return (
      img &&
      img.complete &&
      img.naturalWidth >= 800 &&
      img.currentSrc.includes('living-bosphorus-modern-luxury')
    );
  });
  await waitForMotionSettled(page, 620);

  const returnedLivingSrc = await roomImgLoc.evaluate((img) => img.currentSrc);

  record(
    'Desktop Step 4: Spatial Doorway Portals (Living -> Kitchen -> Master -> Living -> Kitchen -> Living) >= 44px targets & <= 2 DOM <img> slots',
    portalHitTargetsOk &&
      kitchenModernInfo.complete &&
      kitchenModernInfo.naturalWidth >= 800 &&
      kitchenModernInfo.currentSrc.includes('kitchen-dining-modern-luxury') &&
      !kitchenPending &&
      imgSlotsCountAfterGlide <= 2 &&
      returnedLivingSrc.includes('living-bosphorus-modern-luxury'),
    `portals=${livingPortalMetrics.length}, kitchenSrc=${kitchenModernInfo.currentSrc}, imgSlots=${imgSlotsCountAfterGlide}, returnedLiving=${returnedLivingSrc.includes('living-bosphorus')}`,
  );

  await runAxeAudit(page, 'desktop_step4_room');

  // Verify 1+1 typology guard: jump to a 1+1 unit -> Living Room MUST NOT render `room-portal-living-to-study`
  await page.locator('[data-testid="inventory-open-btn"]').click();
  const drawer = page.locator('[data-testid="inventory-drawer"]');
  await drawer.waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 360);

  await page.locator('[data-testid="filter-typology-1+1"]').click();
  await waitForMotionSettled(page, 200);
  const onePlusOneUnitBtn = drawer.locator('button[data-testid^="inventory-unit-"]').first();
  await onePlusOneUnitBtn.click();
  await drawer.waitFor({ state: 'hidden' });
  await page.locator('[data-testid="room-hotspot-living-bosphorus"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 450);

  await page.locator('[data-testid="room-hotspot-living-bosphorus"]').click();
  await roomImgLoc.waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 620);

  const onePlusOneStudyPortalCount = await page
    .locator('[data-testid="room-portal-living-to-study"]')
    .count();
  const onePlusOneKitchenPortalVisible = await page
    .locator('[data-testid="room-portal-living-to-kitchen"]')
    .isVisible();
  const onePlusOneMasterPortalVisible = await page
    .locator('[data-testid="room-portal-living-to-master"]')
    .isVisible();

  record(
    'Desktop Step 4 Typology Guard: 1+1 unit hides guest-study portal (0) while showing kitchen & master portals',
    onePlusOneStudyPortalCount === 0 &&
      onePlusOneKitchenPortalVisible &&
      onePlusOneMasterPortalVisible,
    `studyCount=${onePlusOneStudyPortalCount}, kitchen=${onePlusOneKitchenPortalVisible}, master=${onePlusOneMasterPortalVisible}`,
  );

  // 5. INVENTORY DRAWER, FILTERS, DIRECT-JUMP & HIERARCHICAL BACK / BROWSER BACK
  await page.locator('[data-testid="inventory-open-btn"]').click();
  await drawer.waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 360);

  // Reset typology filter back to All so we verify full 26/26 inventory
  await page.locator('[data-testid="filter-typology-all"]').click();
  await waitForMotionSettled(page, 180);

  const initialCountText = await page
    .locator('[data-testid="inventory-result-count"]')
    .innerText();

  await page.locator('[data-testid="filter-typology-2+1"]').click();
  await page.locator('[data-testid="filter-status-available"]').click();
  await waitForMotionSettled(page, 200);

  const filteredCountText = await page
    .locator('[data-testid="inventory-result-count"]')
    .innerText();
  const filteredButtons = drawer.locator('button[data-testid^="inventory-unit-"]');
  const filteredCount = await filteredButtons.count();
  const cardTexts = [];
  for (let i = 0; i < filteredCount; i++) {
    cardTexts.push(await filteredButtons.nth(i).innerText());
  }
  const allMatch2Plus1Available =
    initialCountText.includes('26 / 26') &&
    filteredCount > 0 &&
    cardTexts.every((txt) => txt.includes('2+1') && txt.toUpperCase().includes('SATILIK'));

  record(
    'Desktop InventoryDrawer: Initial 26/26 units & Filters (2+1 + Satılık) accurately narrow results',
    allMatch2Plus1Available,
    `before="${initialCountText}", after="${filteredCountText}", visibleCards=${filteredCount}`,
  );

  await captureShot(page, 'v3_desktop_inventory_drawer.png');
  await runAxeAudit(page, 'desktop_inventory_drawer');

  const firstUnitBtn = filteredButtons.first();
  const jumpedUnitTestId = await firstUnitBtn.getAttribute('data-testid');
  const jumpedUnitId = jumpedUnitTestId.replace('inventory-unit-', '');
  await firstUnitBtn.click();
  await drawer.waitFor({ state: 'hidden' });
  await page.locator(`[data-testid="svg-stage-unit-${jumpedUnitId}"]`).waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 480);

  record(
    'Desktop Direct-Jump: Clicking filtered unit jumps directly to APARTMENT_3D',
    await page.locator(`[data-testid="svg-stage-unit-${jumpedUnitId}"]`).isVisible(),
    `jumpedUnitId=${jumpedUnitId}, url=${page.url()}`,
  );

  await page.locator('[data-testid="nav-back-btn"]').click();
  await page.locator('[data-testid^="svg-stage-floor-"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 460);
  const floorStageAfterBack = await page
    .locator('[data-testid^="svg-stage-floor-"]')
    .getAttribute('data-testid');

  await page.locator('[data-testid="nav-back-btn"]').click();
  await page.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 460);
  const atTowerAfterBack = await page.locator('[data-testid="svg-stage-tower"]').isVisible();

  record(
    'Desktop Hierarchical Back (nav-back-btn): APARTMENT_3D -> FLOOR_PLATE -> TOWER',
    Boolean(floorStageAfterBack && atTowerAfterBack),
    `intermediate=${floorStageAfterBack}, final=svg-stage-tower`,
  );

  // Browser page.goBack() after Direct-Jump
  await page.locator('[data-testid="inventory-open-btn"]').click();
  await drawer.waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 340);
  await page.locator('[data-testid="inventory-unit-unit-0402"]').click();
  await page.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 460);

  await page.goBack();
  await waitForMotionSettled(page, 480);
  const stageAfterDirectJumpGoBack1 = await page
    .locator('[data-testid^="svg-stage-"]')
    .first()
    .getAttribute('data-testid');

  let stageAfterDirectJumpGoBack2 = null;
  if (stageAfterDirectJumpGoBack1?.startsWith('svg-stage-floor-')) {
    await page.goBack();
    await waitForMotionSettled(page, 480);
    stageAfterDirectJumpGoBack2 = await page
      .locator('[data-testid^="svg-stage-"]')
      .first()
      .getAttribute('data-testid');
  }

  record(
    'Desktop Browser page.goBack() after Direct-Jump (APARTMENT_3D -> FLOOR_PLATE -> TOWER)',
    stageAfterDirectJumpGoBack1 === 'svg-stage-floor-floor-04' &&
      stageAfterDirectJumpGoBack2 === 'svg-stage-tower',
    `goBack#1=${stageAfterDirectJumpGoBack1}, goBack#2=${stageAfterDirectJumpGoBack2}`,
  );

  // Browser page.goBack() after normal drill-down
  if (stageAfterDirectJumpGoBack2 !== 'svg-stage-tower') {
    await page.locator('[data-testid="brand-reset-btn"]').click();
    await page.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
    await waitForMotionSettled(page, 460);
  }
  await page.locator('[data-testid="floor-hotspot-floor-04"]').click();
  await page.locator('[data-testid="svg-stage-floor-floor-04"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 460);
  await page.locator('[data-testid="unit-hotspot-unit-0402"]').click();
  await page.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 460);

  await page.goBack();
  await waitForMotionSettled(page, 480);
  const normalGoBack1 = await page
    .locator('[data-testid^="svg-stage-"]')
    .first()
    .getAttribute('data-testid');

  await page.goBack();
  await waitForMotionSettled(page, 480);
  const normalGoBack2 = await page
    .locator('[data-testid^="svg-stage-"]')
    .first()
    .getAttribute('data-testid');

  record(
    'Desktop Browser page.goBack() after normal drill-down (APARTMENT_3D -> FLOOR_PLATE -> TOWER)',
    normalGoBack1 === 'svg-stage-floor-floor-04' && normalGoBack2 === 'svg-stage-tower',
    `goBack#1=${normalGoBack1}, goBack#2=${normalGoBack2}`,
  );

  // 6. LANGUAGE, CURRENCY, AREA UNIT (via V3 utility-popover-trigger -> utility-popover)
  await page.locator('[data-testid="floor-hotspot-floor-04"]').click();
  await page.locator('[data-testid="svg-stage-floor-floor-04"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 460);
  await page.locator('[data-testid="unit-hotspot-unit-0402"]').click();
  await page.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 460);

  const cardTr = await page.locator('[data-testid="context-info-card"]').innerText();
  const priceTry = await page.locator('[data-testid="context-unit-price"]').innerText();

  await openUtilityPopover(page);
  await page.locator('[data-testid="lang-btn-en"]').click();
  const cardEn = await page.locator('[data-testid="context-info-card"]').innerText();
  const invBtnEn = await page.locator('[data-testid="inventory-open-btn"]').innerText();

  await page.locator('[data-testid="currency-btn-USD"]').click();
  const priceUsd = await page.locator('[data-testid="context-unit-price"]').innerText();
  const cardUsd = await page.locator('[data-testid="context-info-card"]').innerText();

  await page.locator('[data-testid="currency-btn-EUR"]').click();
  const priceEur = await page.locator('[data-testid="context-unit-price"]').innerText();

  await page.locator('[data-testid="area-btn-sqft"]').click();
  const cardSqft = await page.locator('[data-testid="context-info-card"]').innerText();
  const triggerSummaryEn = await page.locator('[data-testid="utility-popover-trigger"]').innerText();

  const prefsOk =
    cardTr.includes('m²') &&
    (priceTry.includes('₺') || priceTry.includes('TRY')) &&
    cardEn !== cardTr &&
    invBtnEn.toLowerCase().includes('inventory') &&
    priceUsd.includes('$') &&
    priceUsd !== priceTry &&
    priceEur.includes('€') &&
    priceEur !== priceUsd &&
    cardSqft.toLowerCase().includes('sq ft') &&
    cardUsd.toLowerCase().includes('indicative') &&
    triggerSummaryEn.includes('EN') &&
    triggerSummaryEn.includes('€');

  record(
    'Desktop Utility Popover Preferences: TR↔EN, TRY↔USD↔EUR (with indicative FX note), m²↔sq ft',
    prefsOk,
    `TRY="${priceTry}", USD="${priceUsd}", EUR="${priceEur}", invBtnEN="${invBtnEn}", pill="${triggerSummaryEn}"`,
  );

  // Restore defaults & close popover via Escape
  await page.locator('[data-testid="lang-btn-tr"]').click();
  await page.locator('[data-testid="currency-btn-TRY"]').click();
  await page.locator('[data-testid="area-btn-sqm"]').click();
  await closeUtilityPopover(page);

  // 7. KEYBOARD-ONLY NAVIGATION & FOCUS RESTORATION
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  await page.locator('[data-testid="floor-hotspot-floor-04"]').focus();
  await page.keyboard.press('Enter');
  await page.locator('[data-testid="svg-stage-floor-floor-04"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 460);

  await page.locator('[data-testid="unit-hotspot-unit-0402"]').focus();
  await page.keyboard.press('Space');
  await page.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 460);

  await page.locator('[data-testid="room-hotspot-living-bosphorus"]').focus();
  await page.keyboard.press('Enter');
  await page.locator('[data-testid="room-stage-image"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 560);

  await page.locator('[data-testid="inventory-open-btn"]').focus();
  await page.keyboard.press('Enter');
  await drawer.waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 360);
  const focusInsideDrawer = await page.evaluate(() =>
    Boolean(document.activeElement?.closest('[data-testid="inventory-drawer"]')),
  );
  await page.keyboard.press('Escape');
  await drawer.waitFor({ state: 'hidden' });
  await waitForMotionSettled(page, 260);
  const focusRestoredToTrigger = await page.evaluate(
    () => document.activeElement?.getAttribute('data-testid') === 'inventory-open-btn',
  );

  record(
    'Desktop Keyboard-Only Flow (Enter/Space 4-step drill-down + Drawer focus trap & Escape restore)',
    focusInsideDrawer && focusRestoredToTrigger,
    `focusInsideDrawer=${focusInsideDrawer}, focusRestored=${focusRestoredToTrigger}`,
  );

  await context.close();
}

async function runTablet768Suite(browser) {
  console.log('\n=== TABLET SUITE (768x1024) ===');
  const context = await browser.newContext({
    viewport: { width: 768, height: 1024 },
    deviceScaleFactor: 2,
    hasTouch: true,
  });
  const page = await context.newPage();
  attachTelemetry(page, 'tablet768');

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  const towerOverflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  const towerPolys = await measureSvgPolygons(page, 'svg-stage-tower', 'floor-hotspot-');
  const all7Ok =
    towerPolys &&
    towerPolys.polygons.length === 7 &&
    towerPolys.polygons.every((p) => p.inViewport && p.centerHitIsSelf);

  record(
    'Tablet 768x1024 Step 1: Zero horizontal overflow & 7/7 floors visible',
    towerOverflow.scrollWidth <= towerOverflow.clientWidth && Boolean(all7Ok),
    `scrollW=${towerOverflow.scrollWidth}/${towerOverflow.clientWidth}, all7Ok=${all7Ok}`,
  );

  await captureShot(page, 'v3_tablet_768_tower.png');

  await page.locator('[data-testid="floor-hotspot-floor-04"]').click();
  await page.locator('[data-testid="svg-stage-floor-floor-04"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 480);

  await page.locator('[data-testid="unit-hotspot-unit-0402"]').click();
  await page.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page, 480);

  const aptOverflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  const roomPolys = await measureSvgPolygons(page, 'svg-stage-unit-unit-0402', 'room-hotspot-');
  const all4RoomsOk =
    roomPolys &&
    roomPolys.polygons.length === 4 &&
    roomPolys.polygons.every((p) => p.inViewport && p.centerHitIsSelf);

  record(
    'Tablet 768x1024 Step 3: Zero horizontal overflow & all 4 rooms unobstructed',
    aptOverflow.scrollWidth <= aptOverflow.clientWidth && Boolean(all4RoomsOk),
    `scrollW=${aptOverflow.scrollWidth}/${aptOverflow.clientWidth}, all4RoomsOk=${all4RoomsOk}`,
  );

  await captureShot(page, 'v3_tablet_step3_apartment.png');
  await runAxeAudit(page, 'tablet768_step3_apartment');

  await context.close();
}

async function runMobileSuite(browser) {
  console.log('\n=== MOBILE SUITE (390x844 @ DPR 3) ===');
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  attachTelemetry(page, 'mobile');

  const checkNoOverflow = async (stageName) => {
    const dims = await page.evaluate(() => {
      const vw = 390;
      const offenders = [];
      for (const el of Array.from(document.querySelectorAll('body *'))) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.right > vw + 1) {
          offenders.push({
            tag: el.tagName,
            testId: el.getAttribute('data-testid'),
            right: Math.round(r.right),
            width: Math.round(r.width),
            text: (el.textContent ?? '').trim().slice(0, 32),
          });
        }
      }
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        innerWidth: window.innerWidth,
        offenders: offenders.slice(0, 6),
      };
    });
    const ok = dims.scrollWidth <= 390 && dims.innerWidth <= 390;
    record(
      `Mobile Overflow Check (${stageName})`,
      ok,
      `scrollWidth=${dims.scrollWidth}, innerWidth=${dims.innerWidth} (target <= 390)${dims.offenders.length ? `, offenders=${JSON.stringify(dims.offenders)}` : ''}`,
    );
    return ok;
  };

  const checkQuickStripAndOrder = async (stageName, stageTestId) => {
    const strip = page.locator('[data-testid="mobile-quick-strip"]');
    const visible = await strip.isVisible();
    const btns = await strip.locator('button').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          testId: el.getAttribute('data-testid'),
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
        };
      }),
    );
    const undersized = btns.filter((b) => b.width < 44 || b.height < 44);

    const layout = await page.evaluate((sTestId) => {
      const stage = document.querySelector(`[data-testid="${sTestId}"]`);
      const stripEl = document.querySelector('[data-testid="mobile-quick-strip"]');
      const cardEl = document.querySelector('[data-testid="context-info-card"]');
      const sr = stage?.getBoundingClientRect();
      const qr = stripEl?.getBoundingClientRect();
      const cr = cardEl?.getBoundingClientRect();
      return {
        stageH: sr ? Math.round(sr.height) : 0,
        stageBottom: sr ? Math.round(sr.bottom) : 0,
        stripTop: qr ? Math.round(qr.top) : 0,
        cardTop: cr ? Math.round(cr.top) : 0,
      };
    }, stageTestId);

    const orderOk =
      layout.stageH >= 280 &&
      layout.stripTop >= layout.stageBottom - 2 &&
      layout.stripTop < layout.cardTop;

    record(
      `Mobile ${stageName}: Stage >= 280px, QuickStrip directly below stage (above Card), >= 44x44px targets`,
      visible && btns.length > 0 && undersized.length === 0 && orderOk,
      `stageH=${layout.stageH}px, stripTop=${layout.stripTop}, cardTop=${layout.cardTop}, btns=${btns.length}, undersized=${undersized.length}`,
    );
  };

  // STEP 1: TOWER (Mobile — V3 hero dominance + mobile editorial plaque + TowerFloorSelectorCard)
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  await checkNoOverflow('TOWER');

  const mobileTowerLayout = await page.evaluate(() => {
    const stage = document.querySelector('[data-testid="svg-stage-tower"]');
    const plaqueMobile = document.querySelector('[data-testid="tower-editorial-plaque-mobile"]');
    const dossierBtn = document.querySelector('[data-testid="mobile-dossier-btn"]');
    const viewingBtn = document.querySelector('[data-testid="mobile-viewing-btn"]');
    const card = document.querySelector('[data-testid="tower-floor-selector-card"]');
    const slider = document.querySelector('[data-testid="tower-floor-slider"]');
    const cta = document.querySelector('[data-testid="tower-floor-enter-btn"]');
    const sr = stage?.getBoundingClientRect();
    const pmr = plaqueMobile?.getBoundingClientRect();
    const dbr = dossierBtn?.getBoundingClientRect();
    const vbr = viewingBtn?.getBoundingClientRect();
    const cr = card?.getBoundingClientRect();
    const slr = slider?.getBoundingClientRect();
    const ctar = cta?.getBoundingClientRect();
    return {
      stageH: sr ? Math.round(sr.height) : 0,
      stageBottom: sr ? Math.round(sr.bottom) : 0,
      plaqueMobileVisible: Boolean(pmr && pmr.width > 0 && pmr.height > 0),
      plaqueTop: pmr ? Math.round(pmr.top) : 0,
      dossierBtnH: dbr ? Math.round(dbr.height) : 0,
      viewingBtnH: vbr ? Math.round(vbr.height) : 0,
      cardTop: cr ? Math.round(cr.top) : 0,
      sliderH: slr ? Math.round(slr.height) : 0,
      ctaH: ctar ? Math.round(ctar.height) : 0,
    };
  });

  record(
    'Mobile TOWER: Hero >= 400px, tower-editorial-plaque-mobile visible above TowerFloorSelectorCard, all controls >= 44px',
    mobileTowerLayout.stageH >= 400 &&
      mobileTowerLayout.plaqueMobileVisible &&
      mobileTowerLayout.plaqueTop >= mobileTowerLayout.stageBottom - 2 &&
      mobileTowerLayout.cardTop >= mobileTowerLayout.plaqueTop &&
      mobileTowerLayout.dossierBtnH >= 44 &&
      mobileTowerLayout.viewingBtnH >= 44 &&
      mobileTowerLayout.sliderH >= 44 &&
      mobileTowerLayout.ctaH >= 44,
    `stageH=${mobileTowerLayout.stageH}px, plaqueMobile=${mobileTowerLayout.plaqueMobileVisible}(top=${mobileTowerLayout.plaqueTop}), cardTop=${mobileTowerLayout.cardTop}, sliderH=${mobileTowerLayout.sliderH}px, ctaH=${mobileTowerLayout.ctaH}px`,
  );

  const mobileTowerImg = await verifySvgStageImage(page, 'svg-stage-tower');
  record(
    'Mobile Retina (390x844 @ DPR 3): tower-hero selects w1920 AVIF (not w960)',
    mobileTowerImg.ok &&
      mobileTowerImg.href.includes('1920w') &&
      mobileTowerImg.href.endsWith('.avif'),
    `href=${mobileTowerImg.href} (${mobileTowerImg.naturalWidth}x${mobileTowerImg.naturalHeight})`,
  );

  const mobileTowerPolys = await measureSvgPolygons(page, 'svg-stage-tower', 'floor-hotspot-');
  metrics.mobileTowerPolys = mobileTowerPolys;

  let maxTowerDelta = 0;
  if (metrics.desktopTowerPolys && mobileTowerPolys) {
    for (const dPoly of metrics.desktopTowerPolys.polygons) {
      const mPoly = mobileTowerPolys.polygons.find((p) => p.testId === dPoly.testId);
      if (mPoly) {
        const dx = Math.abs(dPoly.norm.x - mPoly.norm.x);
        const dy = Math.abs(dPoly.norm.y - mPoly.norm.y);
        const dw = Math.abs(dPoly.norm.w - mPoly.norm.w);
        const dh = Math.abs(dPoly.norm.h - mPoly.norm.h);
        maxTowerDelta = Math.max(maxTowerDelta, dx, dy, dw, dh);
      }
    }
  }
  record(
    'Desktop vs Mobile Polygon Coordinate Consistency (TOWER)',
    maxTowerDelta < 0.015,
    `maxNormalizedDelta=${maxTowerDelta.toFixed(5)} (threshold < 0.015), mobileImg=${mobileTowerImg.href}`,
  );

  await captureShot(page, 'v3_mobile_390_tower.png');
  await runAxeAudit(page, 'mobile_step1_tower');

  // STEP 2: FLOOR_PLATE (select Floor 4 via mobile floor slider + CTA)
  await page.locator('[data-testid="tower-floor-slider"]').fill('3');
  await waitForMotionSettled(page, 160);
  await page.locator('[data-testid="tower-floor-enter-btn"]').click();
  await page.locator('[data-testid="svg-stage-floor-floor-04"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  await checkNoOverflow('FLOOR_PLATE');
  await checkQuickStripAndOrder('FLOOR_PLATE', 'svg-stage-floor-floor-04');

  const mobileFloorPolys = await measureSvgPolygons(
    page,
    'svg-stage-floor-floor-04',
    'unit-hotspot-',
  );
  let maxFloorDelta = 0;
  if (metrics.desktopFloorUnitPolys && mobileFloorPolys) {
    for (const dPoly of metrics.desktopFloorUnitPolys.polygons) {
      const mPoly = mobileFloorPolys.polygons.find((p) => p.testId === dPoly.testId);
      if (mPoly) {
        const dx = Math.abs(dPoly.norm.x - mPoly.norm.x);
        const dy = Math.abs(dPoly.norm.y - mPoly.norm.y);
        const dw = Math.abs(dPoly.norm.w - mPoly.norm.w);
        const dh = Math.abs(dPoly.norm.h - mPoly.norm.h);
        maxFloorDelta = Math.max(maxFloorDelta, dx, dy, dw, dh);
      }
    }
  }
  record(
    'Desktop vs Mobile Polygon Coordinate Consistency (FLOOR_PLATE)',
    maxFloorDelta < 0.015,
    `maxNormalizedDelta=${maxFloorDelta.toFixed(5)} (threshold < 0.015)`,
  );

  await captureShot(page, 'v3_mobile_step2_floor.png');

  // STEP 3: APARTMENT_3D
  await page.locator('[data-testid="mobile-unit-unit-0402"]').click();
  await page.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(page);

  await checkNoOverflow('APARTMENT_3D');
  await checkQuickStripAndOrder('APARTMENT_3D', 'svg-stage-unit-unit-0402');

  await captureShot(page, 'v3_mobile_step3_apartment.png');

  // STEP 4: ROOM_VIEW
  await page.locator('[data-testid="mobile-room-living-bosphorus"]').click();
  const roomImgLoc = page.locator('[data-testid="room-stage-image"]');
  await roomImgLoc.waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return img && img.complete && img.naturalWidth >= 800;
  });
  await waitForMotionSettled(page, 620);

  await checkNoOverflow('ROOM_VIEW');

  const mobileRoomImgInfo = await roomImgLoc.evaluate((img) => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    currentSrc: img.currentSrc,
  }));
  record(
    'Mobile Step 4: ROOM_VIEW loaded (complete && naturalWidth >= 800, Retina w1920 AVIF)',
    mobileRoomImgInfo.complete &&
      mobileRoomImgInfo.naturalWidth >= 800 &&
      mobileRoomImgInfo.currentSrc.includes('1920w') &&
      mobileRoomImgInfo.currentSrc.endsWith('.avif'),
    `src=${mobileRoomImgInfo.currentSrc} (${mobileRoomImgInfo.naturalWidth}x${mobileRoomImgInfo.naturalHeight})`,
  );

  const toolbarBtns = await page
    .locator('[data-testid="room-style-toolbar"] button')
    .evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          testId: el.getAttribute('data-testid'),
          width: Math.round(r.width * 10) / 10,
          height: Math.round(r.height * 10) / 10,
        };
      }),
    );
  const undersizedToolbar = toolbarBtns.filter((b) => b.width < 44 || b.height < 44);
  record(
    'Mobile Step 4: RoomStyleToolbar touch targets >= 44x44px',
    toolbarBtns.length > 0 && undersizedToolbar.length === 0,
    `count=${toolbarBtns.length}, undersized=${undersizedToolbar.length ? JSON.stringify(undersizedToolbar) : 'none'}`,
  );

  // Verify mobile spatial doorway portals stay clamped inside 390px viewport with >= 44x44px hit areas
  const mobilePortals = await page
    .locator('button[data-testid^="room-portal-"]')
    .evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          testId: el.getAttribute('data-testid'),
          left: Math.round(r.left),
          right: Math.round(r.right),
          width: Math.round(r.width),
          height: Math.round(r.height),
        };
      }),
    );
  const mobilePortalsSafe =
    mobilePortals.length > 0 &&
    mobilePortals.every(
      (p) => p.left >= 0 && p.right <= 391 && p.width >= 44 && p.height >= 44,
    );
  record(
    'Mobile Step 4: Spatial Doorway Portals clamped inside 390px viewport & >= 44x44px targets',
    mobilePortalsSafe,
    `portals=${JSON.stringify(mobilePortals)}`,
  );

  await captureShot(page, 'v3_mobile_390_room.png');
  await runAxeAudit(page, 'mobile_step4_room');

  await context.close();
}

async function runRetinaAndReducedMotionSuite(browser) {
  console.log('\n=== RETINA DPR (2x) & PREFERS-REDUCED-MOTION SUITE ===');

  // 1. Desktop Retina 1440x900 @ DPR 2 -> verify w2560 AVIF selection on 2K masters
  const retinaCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const retinaPage = await retinaCtx.newPage();
  attachTelemetry(retinaPage, 'desktopRetina2x');

  await retinaPage.goto(BASE_URL, { waitUntil: 'networkidle' });
  await retinaPage.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(retinaPage, 400);

  const retinaTowerImg = await verifySvgStageImage(retinaPage, 'svg-stage-tower');
  record(
    'Desktop Retina (1440x900 @ DPR 2): tower-hero loads 2560w AVIF',
    retinaTowerImg.ok &&
      retinaTowerImg.href.includes('2560w') &&
      retinaTowerImg.href.endsWith('.avif'),
    `href=${retinaTowerImg.href} (${retinaTowerImg.naturalWidth}x${retinaTowerImg.naturalHeight})`,
  );

  // Live Ambient Bosphorus Water Video Hero alignment (<= 0.5px vs SVG <image>) & WCAG 2.2.2 Pause/Play toggle
  const ambientVideoLoc = retinaPage.locator('[data-testid="ambient-hero-video"]');
  const heroToggleLoc = retinaPage.locator('[data-testid="hero-video-toggle"]');
  await ambientVideoLoc.waitFor({ state: 'attached', timeout: 8000 });
  await heroToggleLoc.waitFor({ state: 'visible', timeout: 8000 });

  const videoSyncMetrics = await retinaPage.evaluate(() => {
    const vid = document.querySelector('[data-testid="ambient-hero-video"]');
    const svgImg = document.querySelector('[data-testid="svg-stage-tower"] image');
    if (!vid || !svgImg) return null;
    const vr = vid.getBoundingClientRect();
    const ir = svgImg.getBoundingClientRect();
    const dx = Math.abs(vr.left - ir.left);
    const dy = Math.abs(vr.top - ir.top);
    const dw = Math.abs(vr.width - ir.width);
    const dh = Math.abs(vr.height - ir.height);
    return {
      maxDeltaPx: Math.max(dx, dy, dw, dh),
      dx,
      dy,
      dw,
      dh,
      readyState: vid.readyState,
      currentSrc: vid.currentSrc,
      videoWidth: vid.videoWidth,
      videoHeight: vid.videoHeight,
    };
  });
  record(
    'Ambient Hero Video (1440x900): <video> aligns <= 0.5px with SVG <image> and decodes cleanly',
    Boolean(
      videoSyncMetrics &&
        videoSyncMetrics.maxDeltaPx <= 0.5 &&
        videoSyncMetrics.readyState >= 2 &&
        videoSyncMetrics.videoWidth >= 1280,
    ),
    videoSyncMetrics
      ? `maxDelta=${videoSyncMetrics.maxDeltaPx.toFixed(3)}px, readyState=${videoSyncMetrics.readyState}, ${videoSyncMetrics.videoWidth}x${videoSyncMetrics.videoHeight}, src=${videoSyncMetrics.currentSrc}`
      : 'video or svg image missing',
  );

  await heroToggleLoc.click();
  const pausedState = await retinaPage.evaluate(() => {
    const vid = document.querySelector('[data-testid="ambient-hero-video"]');
    const btn = document.querySelector('[data-testid="hero-video-toggle"]');
    return {
      paused: Boolean(vid && vid.paused),
      ariaPressed: btn?.getAttribute('aria-pressed'),
    };
  });
  await heroToggleLoc.click();
  const resumedState = await retinaPage.evaluate(() => {
    const vid = document.querySelector('[data-testid="ambient-hero-video"]');
    const btn = document.querySelector('[data-testid="hero-video-toggle"]');
    return {
      paused: Boolean(vid && vid.paused),
      ariaPressed: btn?.getAttribute('aria-pressed'),
    };
  });
  record(
    'Ambient Hero Video WCAG 2.2.2 Pause/Play toggle (hero-video-toggle) pauses and resumes cleanly',
    pausedState.paused === true &&
      pausedState.ariaPressed === 'true' &&
      resumedState.paused === false &&
      resumedState.ariaPressed === 'false',
    `afterPause=${JSON.stringify(pausedState)}, afterResume=${JSON.stringify(resumedState)}`,
  );

  await retinaPage.locator('[data-testid="floor-hotspot-floor-04"]').click();
  await retinaPage.locator('[data-testid="svg-stage-floor-floor-04"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(retinaPage, 460);
  await retinaPage.locator('[data-testid="unit-hotspot-unit-0402"]').click();
  await retinaPage.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(retinaPage, 460);
  await retinaPage.locator('[data-testid="room-hotspot-living-bosphorus"]').click();
  await retinaPage.locator('[data-testid="room-stage-image"]').waitFor({ state: 'visible' });
  await retinaPage.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return img && img.complete && img.naturalWidth >= 1920;
  });
  await waitForMotionSettled(retinaPage, 460);

  const retinaRoomSrc = await retinaPage
    .locator('[data-testid="room-stage-image"]')
    .evaluate((img) => ({
      currentSrc: img.currentSrc,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    }));
  record(
    'Desktop Retina (1440x900 @ DPR 2): living-bosphorus Modern Lüks loads 2560w AVIF',
    retinaRoomSrc.currentSrc.includes('2560w') &&
      retinaRoomSrc.currentSrc.endsWith('.avif') &&
      retinaRoomSrc.naturalWidth >= 2400,
    `src=${retinaRoomSrc.currentSrc} (${retinaRoomSrc.naturalWidth}x${retinaRoomSrc.naturalHeight})`,
  );

  await retinaCtx.close();

  // 2. prefers-reduced-motion: reduce -> 0 video bytes, 0 <video> nodes, clean 4-step + portal journey
  const reducedCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const reducedPage = await reducedCtx.newPage();
  attachTelemetry(reducedPage, 'reducedMotion');

  const videoRequests = [];
  reducedPage.on('request', (req) => {
    const url = req.url();
    if (/\.(mp4|webm)(\?|$)/i.test(url)) {
      videoRequests.push(url);
    }
  });

  await reducedPage.goto(BASE_URL, { waitUntil: 'networkidle' });
  await reducedPage.locator('[data-testid="svg-stage-tower"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(reducedPage, 250);

  const videoDomCount = await reducedPage.locator('video').count();

  // Exercise 4-step drill-in + room portal + unwind under reduced motion
  await reducedPage.locator('[data-testid="floor-hotspot-floor-04"]').click();
  await reducedPage.locator('[data-testid="svg-stage-floor-floor-04"]').waitFor({ state: 'visible' });
  await reducedPage.locator('[data-testid="unit-hotspot-unit-0402"]').click();
  await reducedPage.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });
  await reducedPage.locator('[data-testid="room-hotspot-living-bosphorus"]').click();
  await reducedPage.locator('[data-testid="room-stage-image"]').waitFor({ state: 'visible' });
  await waitForMotionSettled(reducedPage, 250);

  await reducedPage.locator('[data-testid="room-portal-living-to-kitchen"]').click();
  await reducedPage.waitForFunction(() => {
    const img = document.querySelector('[data-testid="room-stage-image"]');
    return img && img.complete && img.currentSrc.includes('kitchen-dining');
  });
  await reducedPage.locator('[data-testid="nav-back-btn"]').click();
  await reducedPage.locator('[data-testid="svg-stage-unit-unit-0402"]').waitFor({ state: 'visible' });

  record(
    'Reduced Motion (prefers-reduced-motion: reduce): 0 video bytes/DOM nodes & smooth 4-step + portal + Back unwind',
    videoRequests.length === 0 && videoDomCount === 0,
    `videoRequests=${videoRequests.length}, videoDomCount=${videoDomCount}`,
  );

  await reducedCtx.close();
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    await runLaptop1366Suite(browser);
    await runFullHd1920Suite(browser);
    await runDesktopSuite(browser);
    await runTablet768Suite(browser);
    await runMobileSuite(browser);
    await runRetinaAndReducedMotionSuite(browser);
  } finally {
    await browser.close();
  }

  console.log('\n=== ZERO-ERROR TELEMETRY GATE ===');
  record(
    'Zero console.error across entire run',
    telemetry.consoleErrors.length === 0,
    telemetry.consoleErrors.length ? JSON.stringify(telemetry.consoleErrors) : '0 errors',
  );
  record(
    'Zero pageerror across entire run',
    telemetry.pageErrors.length === 0,
    telemetry.pageErrors.length ? JSON.stringify(telemetry.pageErrors) : '0 errors',
  );
  record(
    'Zero HTTP 4xx/5xx across entire run',
    telemetry.httpErrors.length === 0,
    telemetry.httpErrors.length ? JSON.stringify(telemetry.httpErrors) : '0 errors',
  );
  const realFailedRequests = telemetry.requestFailed.filter(
    (r) => !(r.errorText === 'net::ERR_ABORTED' && r.url.includes('/data/vespera-bosphorus.v1.json')),
  );
  record(
    'Zero unexpected failed network requests across entire run',
    realFailedRequests.length === 0,
    realFailedRequests.length
      ? JSON.stringify(realFailedRequests)
      : `0 unexpected failures (${telemetry.requestFailed.length} React StrictMode dev AbortController cancels on manifest fetch)`,
  );

  const failed = results.filter((r) => !r.passed);
  const summary = {
    timestamp: new Date().toISOString(),
    baseUrl: BASE_URL,
    totalChecks: results.length,
    passedChecks: results.length - failed.length,
    failedChecks: failed.length,
    results,
    telemetry,
    axeReports,
    chromeOverlapMetrics: {
      laptop1366: metrics.laptop1366TowerChrome ?? null,
      desktop1440: metrics.desktop1440TowerChrome ?? null,
      fullhd1920: metrics.fullhd1920TowerChrome ?? null,
    },
    screenshots: savedScreenshots,
  };

  const reportPath = path.join(SCREENSHOT_DIR, 'v3_qa_telemetry.json');
  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2));
  console.log(
    `\nSummary: ${summary.passedChecks}/${summary.totalChecks} checks passed. Telemetry written to ${reportPath}`,
  );

  if (failed.length > 0) {
    console.log('\nFAILED CHECKS:');
    for (const f of failed) {
      console.log(`  - ${f.name}: ${f.details}`);
    }
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('FATAL QA HARNESS ERROR:', err);
  process.exitCode = 1;
});
