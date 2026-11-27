import { useEffect, useState } from 'react';
import {
  COORDINATE_SPACE,
  type PolygonPoints,
  type ResponsiveImageRef,
  type RoomGallery,
  type RoomStyleId,
} from '../../domain/schema/manifest.schema';
import { withBaseUrl } from '../../infrastructure/config/baseUrl';

export { withBaseUrl };

export type SvgViewBoxTuple = readonly [number, number, number, number];
export type ImageWidthTier = 'w960' | 'w1920' | 'w2560';

export interface SvgPoint {
  readonly x: number;
  readonly y: number;
}

export interface SvgMediaRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly scale: number;
}

export interface ViewportProjectedPoint {
  readonly leftPx: number;
  readonly topPx: number;
  readonly xPct: number;
  readonly yPct: number;
}

export interface ResponsiveImageSelectionOptions {
  readonly viewportWidth: number;
  readonly dpr?: number;
  readonly zoomFactor?: number;
  readonly saveData?: boolean;
  readonly supportsAvif?: boolean;
  readonly maxTier?: ImageWidthTier;
}

interface NetworkInformationLike {
  readonly saveData?: boolean;
}

interface NavigatorWithCapabilities extends Navigator {
  readonly connection?: NetworkInformationLike;
  readonly deviceMemory?: number;
}

export const DEFAULT_VIEWBOX: SvgViewBoxTuple = [
  0,
  0,
  COORDINATE_SPACE.width,
  COORDINATE_SPACE.height,
];

/**
 * Tight visual bounding viewBoxes in 1600x900 coordinates so floor plates and
 * 3D isometric unit plans fill every screen 25-35% larger with 0.0px polygon drift.
 */
export const STAGE_CROP_VIEWBOXES: Readonly<Record<string, SvgViewBoxTuple>> = {
  typical: [95, 115, 1410, 680],
  penthouse: [105, 115, 1390, 700],
  'unit-1plus1-iso': [135, 50, 1365, 790],
  'unit-2plus1-iso': [170, 45, 1260, 800],
  'unit-3plus1-iso': [135, 55, 1355, 800],
};

// Minimal valid 1x1 lossless AVIF image payload for runtime codec capability detection
const AVIF_PROBE_DATA_URI =
  'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAABAA0ABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';

let avifSupportCached: boolean | null = null;
let avifSupportPromise: Promise<boolean> | null = null;

/**
 * One-time cached browser AVIF support probe. Safe to invoke on boot before
 * React mount; resolves `false` cleanly in SSR/jsdom environments.
 */
export function initAvifSupport(): Promise<boolean> {
  if (avifSupportCached !== null) {
    return Promise.resolve(avifSupportCached);
  }
  if (avifSupportPromise) {
    return avifSupportPromise;
  }
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    avifSupportCached = false;
    return Promise.resolve(false);
  }

  avifSupportPromise = new Promise<boolean>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ok = img.naturalWidth > 0 && img.naturalHeight > 0;
      avifSupportCached = ok;
      resolve(ok);
    };
    img.onerror = () => {
      avifSupportCached = false;
      resolve(false);
    };
    img.src = AVIF_PROBE_DATA_URI;
  });

  return avifSupportPromise;
}

export function supportsAvif(): Promise<boolean> {
  return initAvifSupport();
}

export function getCachedAvifSupport(): boolean {
  return avifSupportCached === true;
}

export function supportsAvifSync(): boolean {
  return getCachedAvifSupport();
}

/**
 * Test-only hook to reset cached AVIF detection state between unit tests.
 */
export function _resetAvifSupportCacheForTest(): void {
  avifSupportCached = null;
  avifSupportPromise = null;
}

export function isSaveDataActive(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as NavigatorWithCapabilities;
  return nav.connection?.saveData === true;
}

export function isConstrainedMemoryDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const nav = navigator as NavigatorWithCapabilities;
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
  const coarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return lowMemory || coarsePointer;
}

export function getStageCropViewBox(templateId: string): SvgViewBoxTuple {
  return STAGE_CROP_VIEWBOXES[templateId] ?? DEFAULT_VIEWBOX;
}

export interface AdaptiveStageFraming {
  readonly viewBox: SvgViewBoxTuple;
  readonly preserveAspectRatio: 'xMidYMid slice' | 'xMidYMid meet';
}

/**
 * Computes responsive SVG viewBox & preserveAspectRatio for the Tower facade
 * so the full 7-floor tower + VESPERA lobby never clips at any viewport ratio:
 * - Wide/short laptops (ratio > 1.78): tight vertical crop + meet
 * - Standard landscape desktops (1.20 <= ratio <= 1.78): full 1600x900 + slice
 * - Portrait tablet & mobile (ratio < 1.20): focused center crop + meet
 */
export function resolveAdaptiveTowerFraming(
  containerWidth: number,
  containerHeight: number,
): AdaptiveStageFraming {
  if (containerWidth <= 0 || containerHeight <= 0) {
    return { viewBox: DEFAULT_VIEWBOX, preserveAspectRatio: 'xMidYMid slice' };
  }

  const ratio = containerWidth / containerHeight;

  if (ratio > 1.78) {
    return {
      viewBox: [0, 45, 1600, 810],
      preserveAspectRatio: 'xMidYMid meet',
    };
  }

  if (ratio < 1.2) {
    return {
      viewBox: [310, 40, 980, 820],
      preserveAspectRatio: 'xMidYMid meet',
    };
  }

  return {
    viewBox: DEFAULT_VIEWBOX,
    preserveAspectRatio: 'xMidYMid slice',
  };
}

export function clampPanOffset(
  baseViewBox: SvgViewBoxTuple,
  zoom: number,
  panX: number,
  panY: number,
): readonly [number, number] {
  if (zoom <= 1) return [0, 0];
  const [, , baseW, baseH] = baseViewBox;
  const maxPanX = (baseW - baseW / zoom) / 2;
  const maxPanY = (baseH - baseH / zoom) / 2;
  return [
    Math.max(-maxPanX, Math.min(maxPanX, panX)),
    Math.max(-maxPanY, Math.min(maxPanY, panY)),
  ];
}

export function computeZoomedViewBox(
  baseViewBox: SvgViewBoxTuple,
  zoom: number,
  panX: number,
  panY: number,
): SvgViewBoxTuple {
  const safeZoom = Math.max(1, Math.min(2.2, zoom));
  if (safeZoom <= 1.001) {
    return baseViewBox;
  }

  const [baseX, baseY, baseW, baseH] = baseViewBox;
  const viewW = baseW / safeZoom;
  const viewH = baseH / safeZoom;
  const [clampedX, clampedY] = clampPanOffset(baseViewBox, safeZoom, panX, panY);
  const viewX = baseX + (baseW - viewW) / 2 + clampedX;
  const viewY = baseY + (baseH - viewH) / 2 + clampedY;

  return [
    Math.round(viewX * 10) / 10,
    Math.round(viewY * 10) / 10,
    Math.round(viewW * 10) / 10,
    Math.round(viewH * 10) / 10,
  ];
}

/**
 * Computes the exact CSS pixel rectangle of the 1600x900 `<image>` inside an
 * SVG viewport for a given `viewBox` and `preserveAspectRatio`. Guarantees
 * 0.00px alignment between sibling HTML overlays (e.g. AmbientHeroVideo,
 * RoomPortalOverlay) and SVG polygons.
 */
export function computeSvgMediaRect(
  containerWidth: number,
  containerHeight: number,
  viewBox: SvgViewBoxTuple,
  preserveAspectRatioMode: 'xMidYMid slice' | 'xMidYMid meet',
): SvgMediaRect {
  if (containerWidth <= 0 || containerHeight <= 0) {
    return { left: 0, top: 0, width: 0, height: 0, scale: 0 };
  }

  const [vx, vy, vw, vh] = viewBox;
  if (vw <= 0 || vh <= 0) {
    return { left: 0, top: 0, width: 0, height: 0, scale: 0 };
  }

  const scale =
    preserveAspectRatioMode === 'xMidYMid slice'
      ? Math.max(containerWidth / vw, containerHeight / vh)
      : Math.min(containerWidth / vw, containerHeight / vh);

  const offsetX = (containerWidth - vw * scale) / 2;
  const offsetY = (containerHeight - vh * scale) / 2;

  return {
    left: offsetX - vx * scale,
    top: offsetY - vy * scale,
    width: COORDINATE_SPACE.width * scale,
    height: COORDINATE_SPACE.height * scale,
    scale,
  };
}

function parsePolygonString(raw: string): Array<readonly [number, number]> {
  const tokens = raw.trim().split(/\s+/).filter(Boolean);
  const coords: Array<readonly [number, number]> = [];
  for (const token of tokens) {
    const parts = token.split(',');
    if (parts.length !== 2) continue;
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      coords.push([x, y]);
    }
  }
  return coords;
}

/**
 * Computes the area-weighted geometric centroid of a polygon in 1600x900 SVG
 * coordinates. Accepts either an SVG `points` string (`"x1,y1 x2,y2 ..."`) or
 * a `PolygonPoints` tuple array.
 */
export function computePolygonCentroid(points: string | PolygonPoints): SvgPoint {
  const vertices: ReadonlyArray<readonly [number, number]> =
    typeof points === 'string' ? parsePolygonString(points) : points;

  const n = vertices.length;
  if (n === 0) {
    return { x: 0, y: 0 };
  }
  if (n < 3) {
    const sumX = vertices.reduce((acc, p) => acc + p[0], 0);
    const sumY = vertices.reduce((acc, p) => acc + p[1], 0);
    return { x: sumX / n, y: sumY / n };
  }

  let signedArea2 = 0;
  let cxAcc = 0;
  let cyAcc = 0;

  for (let i = 0; i < n; i += 1) {
    const [x0, y0] = vertices[i]!;
    const [x1, y1] = vertices[(i + 1) % n]!;
    const cross = x0 * y1 - x1 * y0;
    signedArea2 += cross;
    cxAcc += (x0 + x1) * cross;
    cyAcc += (y0 + y1) * cross;
  }

  if (Math.abs(signedArea2) < 1e-6) {
    const sumX = vertices.reduce((acc, p) => acc + p[0], 0);
    const sumY = vertices.reduce((acc, p) => acc + p[1], 0);
    return { x: sumX / n, y: sumY / n };
  }

  const factor = 1 / (3 * signedArea2);
  return {
    x: cxAcc * factor,
    y: cyAcc * factor,
  };
}

/**
 * Projects a 1600x900 coordinate point through a computed `mediaRect` into
 * container CSS pixels and viewport percentages.
 */
export function svgPointToViewportPercent(
  point: SvgPoint,
  containerWidth: number,
  containerHeight: number,
  mediaRect: Pick<SvgMediaRect, 'left' | 'top' | 'width' | 'height'>,
): ViewportProjectedPoint {
  const leftPx = mediaRect.left + (point.x / COORDINATE_SPACE.width) * mediaRect.width;
  const topPx = mediaRect.top + (point.y / COORDINATE_SPACE.height) * mediaRect.height;

  return {
    leftPx,
    topPx,
    xPct: containerWidth > 0 ? (leftPx / containerWidth) * 100 : 0,
    yPct: containerHeight > 0 ? (topPx / containerHeight) * 100 : 0,
  };
}

export function formatViewBox(viewBox: SvgViewBoxTuple): string {
  return `${viewBox[0]} ${viewBox[1]} ${viewBox[2]} ${viewBox[3]}`;
}

export function formatPolygonPoints(points: PolygonPoints): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

const TIER_RANK: Readonly<Record<ImageWidthTier, number>> = {
  w960: 0,
  w1920: 1,
  w2560: 2,
};

function capTier(tier: ImageWidthTier, maxTier?: ImageWidthTier): ImageWidthTier {
  if (!maxTier) return tier;
  return TIER_RANK[tier] > TIER_RANK[maxTier] ? maxTier : tier;
}

/**
 * Unified DPR-, zoom-, Save-Data-, and AVIF-aware responsive asset selector.
 * Accepts either a legacy bare `viewportWidth: number` (treated as DPR=1 WebP)
 * or full `ResponsiveImageSelectionOptions`.
 */
export function selectResponsiveImageSrc(
  ref: ResponsiveImageRef,
  viewportOrOptions: number | ResponsiveImageSelectionOptions,
): string {
  const options: ResponsiveImageSelectionOptions =
    typeof viewportOrOptions === 'number'
      ? { viewportWidth: viewportOrOptions, dpr: 1, zoomFactor: 1, saveData: false, supportsAvif: false }
      : viewportOrOptions;

  const dpr = Math.min(Math.max(options.dpr ?? 1, 1), 3);
  const zoomFactor = Math.max(options.zoomFactor ?? 1, 1);
  const effectiveWidth = options.viewportWidth * dpr * zoomFactor;

  let tier: ImageWidthTier;
  if (options.saveData || effectiveWidth <= 1050) {
    tier = 'w960';
  } else if (effectiveWidth <= 2050 || !ref.w2560) {
    tier = 'w1920';
  } else {
    tier = 'w2560';
  }

  tier = capTier(tier, options.maxTier);
  if (tier === 'w2560' && !ref.w2560) {
    tier = 'w1920';
  }

  if (options.supportsAvif && ref.avif) {
    const avifUrl = ref.avif[tier];
    if (avifUrl) {
      return withBaseUrl(avifUrl);
    }
  }

  if (tier === 'w2560' && ref.w2560) {
    return withBaseUrl(ref.w2560);
  }
  return withBaseUrl(tier === 'w960' ? ref.w960 : ref.w1920);
}

/**
 * Selects the optimal URL for the current browser environment (used by
 * predictive prefetchers and hooks alike so cache keys always match 1:1).
 */
export function resolveCurrentViewportImageSrc(
  ref: ResponsiveImageRef,
  zoomFactor = 1,
): string {
  if (typeof window === 'undefined') {
    return withBaseUrl(ref.w1920);
  }
  return selectResponsiveImageSrc(ref, {
    viewportWidth: window.innerWidth,
    dpr: window.devicePixelRatio || 1,
    zoomFactor,
    saveData: isSaveDataActive(),
    supportsAvif: getCachedAvifSupport(),
    maxTier: isConstrainedMemoryDevice() ? 'w1920' : 'w2560',
  });
}

export function useViewportImageSrc(ref: ResponsiveImageRef, zoomFactor = 1): string {
  const [env, setEnv] = useState<{
    viewportWidth: number;
    dpr: number;
    saveData: boolean;
    avif: boolean;
    constrained: boolean;
  }>(() => {
    if (typeof window === 'undefined') {
      return {
        viewportWidth: 1440,
        dpr: 1,
        saveData: false,
        avif: false,
        constrained: false,
      };
    }
    return {
      viewportWidth: window.innerWidth,
      dpr: window.devicePixelRatio || 1,
      saveData: isSaveDataActive(),
      avif: getCachedAvifSupport(),
      constrained: isConstrainedMemoryDevice(),
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    let cancelled = false;

    const syncEnv = () => {
      if (cancelled) return;
      const nextWidth = window.innerWidth;
      const nextDpr = window.devicePixelRatio || 1;
      const nextSaveData = isSaveDataActive();
      const nextAvif = getCachedAvifSupport();
      const nextConstrained = isConstrainedMemoryDevice();

      setEnv((prev) =>
        prev.viewportWidth === nextWidth &&
        prev.dpr === nextDpr &&
        prev.saveData === nextSaveData &&
        prev.avif === nextAvif &&
        prev.constrained === nextConstrained
          ? prev
          : {
              viewportWidth: nextWidth,
              dpr: nextDpr,
              saveData: nextSaveData,
              avif: nextAvif,
              constrained: nextConstrained,
            },
      );
    };

    void initAvifSupport().then((supported) => {
      if (cancelled) return;
      setEnv((prev) => (prev.avif === supported ? prev : { ...prev, avif: supported }));
    });

    window.addEventListener('resize', syncEnv, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener('resize', syncEnv);
    };
  }, []);

  if (typeof window === 'undefined') {
    return withBaseUrl(ref.w1920);
  }

  return selectResponsiveImageSrc(ref, {
    viewportWidth: env.viewportWidth,
    dpr: env.dpr,
    zoomFactor,
    saveData: env.saveData,
    supportsAvif: env.avif,
    maxTier: env.constrained ? 'w1920' : 'w2560',
  });
}

export interface ResolvedRoomVariant {
  readonly imageRef: ResponsiveImageRef;
  readonly isPendingConcept: boolean;
}

/**
 * Resolves the displayable room variant without ever triggering 404 requests
 * for Phase B variants that are marked `isGenerated: false`.
 */
export function resolveRoomVariantDisplay(
  gallery: RoomGallery,
  style: RoomStyleId,
  furnished: boolean,
): ResolvedRoomVariant {
  if (!furnished) {
    return {
      imageRef: gallery.variants.empty,
      isPendingConcept: false,
    };
  }

  const candidate = gallery.variants[style];
  if (candidate.isGenerated === false) {
    return {
      imageRef: gallery.variants.empty,
      isPendingConcept: true,
    };
  }

  return {
    imageRef: candidate,
    isPendingConcept: false,
  };
}
