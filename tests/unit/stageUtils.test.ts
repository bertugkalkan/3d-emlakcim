import { describe, expect, it } from 'vitest';
import type { ResponsiveImageRef, RoomGallery } from '@/domain/schema/manifest.schema';
import { ImagePrefetcher } from '@/infrastructure/media/imagePrefetcher';
import {
  clampPanOffset,
  computePolygonCentroid,
  computeSvgMediaRect,
  computeZoomedViewBox,
  formatPolygonPoints,
  getStageCropViewBox,
  resolveAdaptiveTowerFraming,
  resolveRoomVariantDisplay,
  selectResponsiveImageSrc,
  svgPointToViewportPercent,
  withBaseUrl,
} from '@/presentation/stage/stageUtils';

const SAMPLE_HERO_2K_REF: ResponsiveImageRef = {
  w1920: '/assets/tower/tower-hero-1920w.webp',
  w960: '/assets/tower/tower-hero-960w.webp',
  w2560: '/assets/tower/tower-hero-2560w.webp',
  avif: {
    w960: '/assets/tower/tower-hero-960w.avif',
    w1920: '/assets/tower/tower-hero-1920w.avif',
    w2560: '/assets/tower/tower-hero-2560w.avif',
  },
  intrinsicWidth: 2752,
  intrinsicHeight: 1536,
  width: 1600,
  height: 900,
  isGenerated: true,
  alt: { tr: 'Kule', en: 'Tower' },
};

const SAMPLE_GALLERY: RoomGallery = {
  id: 'living-bosphorus',
  name: { tr: 'Boğaz Salonu', en: 'Bosphorus Living Room' },
  description: { tr: 'Boğaz manzaralı salon.', en: 'Living room overlooking the Bosphorus.' },
  defaultStyle: 'modern-luxury',
  variants: {
    empty: {
      w1920: '/assets/rooms/living-bosphorus-empty-1920w.webp',
      w960: '/assets/rooms/living-bosphorus-empty-960w.webp',
      avif: {
        w960: '/assets/rooms/living-bosphorus-empty-960w.avif',
        w1920: '/assets/rooms/living-bosphorus-empty-1920w.avif',
      },
      intrinsicWidth: 1376,
      intrinsicHeight: 768,
      width: 1600,
      height: 900,
      isGenerated: true,
      alt: { tr: 'Boş', en: 'Empty' },
    },
    'modern-luxury': {
      w1920: '/assets/rooms/living-bosphorus-modern-luxury-1920w.webp',
      w960: '/assets/rooms/living-bosphorus-modern-luxury-960w.webp',
      w2560: '/assets/rooms/living-bosphorus-modern-luxury-2560w.webp',
      avif: {
        w960: '/assets/rooms/living-bosphorus-modern-luxury-960w.avif',
        w1920: '/assets/rooms/living-bosphorus-modern-luxury-1920w.avif',
        w2560: '/assets/rooms/living-bosphorus-modern-luxury-2560w.avif',
      },
      intrinsicWidth: 2752,
      intrinsicHeight: 1536,
      width: 1600,
      height: 900,
      isGenerated: false,
      alt: { tr: 'Modern Lüks', en: 'Modern Luxury' },
    },
    minimalist: {
      w1920: '/assets/rooms/living-bosphorus-minimalist-1920w.webp',
      w960: '/assets/rooms/living-bosphorus-minimalist-960w.webp',
      width: 1600,
      height: 900,
      isGenerated: true,
      alt: { tr: 'Minimalist', en: 'Minimalist' },
    },
    japandi: {
      w1920: '/assets/rooms/living-bosphorus-japandi-1920w.webp',
      w960: '/assets/rooms/living-bosphorus-japandi-960w.webp',
      width: 1600,
      height: 900,
      isGenerated: false,
      alt: { tr: 'Japandi', en: 'Japandi' },
    },
  },
  portals: [],
};

describe('stageUtils', () => {
  it('formats 1600x900 polygon tuples into SVG points string', () => {
    expect(
      formatPolygonPoints([
        [424, 98],
        [1176, 98],
        [1176, 152],
      ]),
    ).toBe('424,98 1176,98 1176,152');
  });

  it('selects w960 for legacy bare viewport widths <= 960px and w1920 for desktop viewports', () => {
    expect(selectResponsiveImageSrc(SAMPLE_GALLERY.variants.empty, 390)).toBe(
      '/assets/rooms/living-bosphorus-empty-960w.webp',
    );
    expect(selectResponsiveImageSrc(SAMPLE_GALLERY.variants.empty, 960)).toBe(
      '/assets/rooms/living-bosphorus-empty-960w.webp',
    );
    expect(selectResponsiveImageSrc(SAMPLE_GALLERY.variants.empty, 1440)).toBe(
      '/assets/rooms/living-bosphorus-empty-1920w.webp',
    );
  });

  it('selects DPR-, zoom-, Save-Data-, and AVIF-aware tiers accurately', () => {
    // Mobile Retina 390px @ DPR=3 => effective 1170 (>1050, <=2050) => w1920 AVIF
    expect(
      selectResponsiveImageSrc(SAMPLE_HERO_2K_REF, {
        viewportWidth: 390,
        dpr: 3,
        supportsAvif: true,
      }),
    ).toBe('/assets/tower/tower-hero-1920w.avif');

    // Desktop Retina 1440px @ DPR=2 => effective 2880 (>2050) => w2560 AVIF
    expect(
      selectResponsiveImageSrc(SAMPLE_HERO_2K_REF, {
        viewportWidth: 1440,
        dpr: 2,
        supportsAvif: true,
      }),
    ).toBe('/assets/tower/tower-hero-2560w.avif');

    // Desktop Retina without AVIF support => w2560 WebP
    expect(
      selectResponsiveImageSrc(SAMPLE_HERO_2K_REF, {
        viewportWidth: 1440,
        dpr: 2,
        supportsAvif: false,
      }),
    ).toBe('/assets/tower/tower-hero-2560w.webp');

    // 1K asset without w2560 falls back cleanly to w1920 AVIF on Retina desktop
    expect(
      selectResponsiveImageSrc(SAMPLE_GALLERY.variants.empty, {
        viewportWidth: 1440,
        dpr: 2,
        supportsAvif: true,
      }),
    ).toBe('/assets/rooms/living-bosphorus-empty-1920w.avif');

    // Save-Data always forces w960 even on 4K Retina displays
    expect(
      selectResponsiveImageSrc(SAMPLE_HERO_2K_REF, {
        viewportWidth: 1920,
        dpr: 2,
        saveData: true,
        supportsAvif: true,
      }),
    ).toBe('/assets/tower/tower-hero-960w.avif');

    // Zoom factor elevates tier (e.g. 1280px @ DPR=1 zoomed 1.8x => 2304px => w2560)
    expect(
      selectResponsiveImageSrc(SAMPLE_HERO_2K_REF, {
        viewportWidth: 1280,
        dpr: 1,
        zoomFactor: 1.8,
        supportsAvif: false,
      }),
    ).toBe('/assets/tower/tower-hero-2560w.webp');

    // Constrained mobile RAM cap prevents w2560 even when effective width > 2050
    expect(
      selectResponsiveImageSrc(SAMPLE_HERO_2K_REF, {
        viewportWidth: 834,
        dpr: 3,
        supportsAvif: true,
        maxTier: 'w1920',
      }),
    ).toBe('/assets/tower/tower-hero-1920w.avif');
  });

  it('falls back cleanly to empty shell without 404 when variant isGenerated is false', () => {
    const pending = resolveRoomVariantDisplay(SAMPLE_GALLERY, 'modern-luxury', true);
    expect(pending.isPendingConcept).toBe(true);
    expect(pending.imageRef.w1920).toBe('/assets/rooms/living-bosphorus-empty-1920w.webp');

    const emptyMode = resolveRoomVariantDisplay(SAMPLE_GALLERY, 'modern-luxury', false);
    expect(emptyMode.isPendingConcept).toBe(false);
    expect(emptyMode.imageRef.w1920).toBe('/assets/rooms/living-bosphorus-empty-1920w.webp');

    const ready = resolveRoomVariantDisplay(SAMPLE_GALLERY, 'minimalist', true);
    expect(ready.isPendingConcept).toBe(false);
    expect(ready.imageRef.w1920).toBe('/assets/rooms/living-bosphorus-minimalist-1920w.webp');
  });

  it('resolves adaptive tower framing across wide laptops, standard desktops, and portrait/mobile', () => {
    expect(resolveAdaptiveTowerFraming(1920, 1020)).toEqual({
      viewBox: [0, 45, 1600, 810],
      preserveAspectRatio: 'xMidYMid meet',
    });
    expect(resolveAdaptiveTowerFraming(1366, 710)).toEqual({
      viewBox: [0, 45, 1600, 810],
      preserveAspectRatio: 'xMidYMid meet',
    });

    expect(resolveAdaptiveTowerFraming(1440, 840)).toEqual({
      viewBox: [0, 0, 1600, 900],
      preserveAspectRatio: 'xMidYMid slice',
    });

    expect(resolveAdaptiveTowerFraming(390, 370)).toEqual({
      viewBox: [310, 40, 980, 820],
      preserveAspectRatio: 'xMidYMid meet',
    });
    expect(resolveAdaptiveTowerFraming(768, 900)).toEqual({
      viewBox: [310, 40, 980, 820],
      preserveAspectRatio: 'xMidYMid meet',
    });
  });

  it('returns calibrated tight crop viewBoxes for floor and unit templates', () => {
    expect(getStageCropViewBox('typical')).toEqual([95, 115, 1410, 680]);
    expect(getStageCropViewBox('penthouse')).toEqual([105, 115, 1390, 700]);
    expect(getStageCropViewBox('unit-1plus1-iso')).toEqual([135, 50, 1365, 790]);
    expect(getStageCropViewBox('unit-2plus1-iso')).toEqual([170, 45, 1260, 800]);
    expect(getStageCropViewBox('unit-3plus1-iso')).toEqual([135, 55, 1355, 800]);
    expect(getStageCropViewBox('unknown-template')).toEqual([0, 0, 1600, 900]);
  });

  it('computes clamped zoomed viewBox and pan offsets cleanly without drifting out of bounds', () => {
    const base = getStageCropViewBox('typical'); // [95, 115, 1410, 680]
    expect(computeZoomedViewBox(base, 1.0, 200, 200)).toEqual(base);

    const zoomed = computeZoomedViewBox(base, 2.0, 0, 0);
    expect(zoomed).toEqual([447.5, 285, 705, 340]);

    const [clampedX, clampedY] = clampPanOffset(base, 2.0, 5000, -5000);
    expect(clampedX).toBe(352.5);
    expect(clampedY).toBe(-170);

    const pannedEdge = computeZoomedViewBox(base, 2.0, 5000, -5000);
    expect(pannedEdge[0]).toBeGreaterThanOrEqual(base[0]);
    expect(pannedEdge[0] + pannedEdge[2]).toBeLessThanOrEqual(base[0] + base[2]);
    expect(pannedEdge[1]).toBeGreaterThanOrEqual(base[1]);
    expect(pannedEdge[1] + pannedEdge[3]).toBeLessThanOrEqual(base[1] + base[3]);
  });

  it('computes exact 0.00px SVG media rects for slice and meet modes across viewBoxes', () => {
    // 16:9 container with default viewBox => exact 1:1 fill
    const exact169 = computeSvgMediaRect(1600, 900, [0, 0, 1600, 900], 'xMidYMid slice');
    expect(exact169).toEqual({ left: 0, top: 0, width: 1600, height: 900, scale: 1 });

    // Standard desktop 1440x900 (1.6 ratio) with 1600x900 slice => height matches 900, width overflows horizontally by 80px each side
    const sliced = computeSvgMediaRect(1440, 900, [0, 0, 1600, 900], 'xMidYMid slice');
    expect(sliced.scale).toBeCloseTo(1, 6);
    expect(sliced.left).toBeCloseTo(-80, 6);
    expect(sliced.top).toBeCloseTo(0, 6);
    expect(sliced.width).toBeCloseTo(1600, 6);
    expect(sliced.height).toBeCloseTo(900, 6);

    // Portrait mobile 390x420 with tower crop [310, 40, 980, 820] meet
    const mobileMeet = computeSvgMediaRect(390, 420, [310, 40, 980, 820], 'xMidYMid meet');
    const expectedScale = 390 / 980;
    expect(mobileMeet.scale).toBeCloseTo(expectedScale, 6);
    // Point (310, 40) must project to (0, topMargin)
    const topLeftCorner = svgPointToViewportPercent({ x: 310, y: 40 }, 390, 420, mobileMeet);
    expect(topLeftCorner.leftPx).toBeCloseTo(0, 5);
    expect(topLeftCorner.topPx).toBeCloseTo((420 - 820 * expectedScale) / 2, 5);

    // Center of tower (800, 450) must project to horizontal center 50%
    const towerCenter = svgPointToViewportPercent({ x: 800, y: 450 }, 390, 420, mobileMeet);
    expect(towerCenter.xPct).toBeCloseTo(50, 5);
    expect(towerCenter.yPct).toBeCloseTo(50, 5);
  });

  it('computes area-weighted polygon centroids for string and tuple inputs', () => {
    // Axis-aligned floor band rectangle
    const rectCentroid = computePolygonCentroid('424,98 1176,98 1176,152 424,152');
    expect(rectCentroid.x).toBeCloseTo(800, 5);
    expect(rectCentroid.y).toBeCloseTo(125, 5);

    // Tuple array input (right triangle with vertices (0,0), (600,0), (0,300) => centroid (200, 100))
    const triCentroid = computePolygonCentroid([
      [0, 0],
      [600, 0],
      [0, 300],
    ]);
    expect(triCentroid.x).toBeCloseTo(200, 5);
    expect(triCentroid.y).toBeCloseTo(100, 5);

    // Empty input returns origin cleanly
    expect(computePolygonCentroid('')).toEqual({ x: 0, y: 0 });
  });

  it('respects explicit and adaptive LRU caps on ImagePrefetcher', () => {
    const mobileCap = new ImagePrefetcher(3);
    expect(mobileCap.getMaxEntries()).toBe(3);

    const desktopCap = new ImagePrefetcher(5);
    expect(desktopCap.getMaxEntries()).toBe(5);
  });

  it('resolves root-relative asset and data paths cleanly under root "/" and subpath "/3d-emlakcim/"', () => {
    // Root base URL
    expect(withBaseUrl('/assets/tower/tower-hero-1920w.avif', '/')).toBe(
      '/assets/tower/tower-hero-1920w.avif',
    );
    expect(withBaseUrl('/data/vespera-bosphorus.v1.json', '/')).toBe(
      '/data/vespera-bosphorus.v1.json',
    );

    // GitHub Pages subpath base URL
    expect(withBaseUrl('/assets/tower/tower-hero-1920w.avif', '/3d-emlakcim/')).toBe(
      '/3d-emlakcim/assets/tower/tower-hero-1920w.avif',
    );
    expect(withBaseUrl('/data', '/3d-emlakcim/')).toBe('/3d-emlakcim/data');
    expect(withBaseUrl('assets/tower/tower-hero-1920w.webp', '/3d-emlakcim')).toBe(
      '/3d-emlakcim/assets/tower/tower-hero-1920w.webp',
    );

    // Idempotent when already prefixed
    expect(withBaseUrl('/3d-emlakcim/assets/tower/tower-hero-1920w.avif', '/3d-emlakcim/')).toBe(
      '/3d-emlakcim/assets/tower/tower-hero-1920w.avif',
    );

    // External URLs, data URIs, and empty strings remain untouched
    expect(withBaseUrl('https://cdn.example.com/hero.avif', '/3d-emlakcim/')).toBe(
      'https://cdn.example.com/hero.avif',
    );
    expect(withBaseUrl('data:image/avif;base64,AAAA', '/3d-emlakcim/')).toBe(
      'data:image/avif;base64,AAAA',
    );
    expect(withBaseUrl('', '/3d-emlakcim/')).toBe('');
  });
});
