#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

const WIDTH = 1600;
const HEIGHT = 900;
const MIN_POLYGON_AREA = 400;

// V3 Retina WebP & AVIF byte budgets
const MAX_WEBP_W960_BYTES = 180 * 1024;
const MAX_WEBP_W1920_BYTES = 520 * 1024;
const MAX_WEBP_W2560_BYTES = 820 * 1024;

const MAX_AVIF_W960_BYTES = 130 * 1024;
const MAX_AVIF_W1920_BYTES = 360 * 1024;
const MAX_AVIF_W2560_BYTES = 580 * 1024;

// V3 Living Video Hero byte budgets (checked when ambientVideo.enabled === true)
const MAX_VIDEO_DESKTOP_WEBM_BYTES = Math.round(2.5 * 1024 * 1024);
const MAX_VIDEO_DESKTOP_MP4_BYTES = Math.round(3.5 * 1024 * 1024);
const MAX_VIDEO_MOBILE_WEBM_BYTES = Math.round(1.2 * 1024 * 1024);
const MAX_VIDEO_MOBILE_MP4_BYTES = Math.round(1.6 * 1024 * 1024);

const EXPECTED_WEBP_COUNT = 44;

const LocalizedTextSchema = z.object({
  tr: z.string().min(1),
  en: z.string().min(1),
});

const CoordinatePointSchema = z.tuple([
  z.number().min(0).max(WIDTH),
  z.number().min(0).max(HEIGHT),
]);

const PolygonPointsSchema = z.array(CoordinatePointSchema).min(3);

const ResponsiveAvifSourcesSchema = z.object({
  w960: z.string().min(1).optional(),
  w1920: z.string().min(1).optional(),
  w2560: z.string().min(1).optional(),
});

const ResponsiveImageRefSchema = z.object({
  w1920: z.string().min(1),
  w960: z.string().min(1),
  w2560: z.string().min(1).optional(),
  avif: ResponsiveAvifSourcesSchema.optional(),
  intrinsicWidth: z.number().int().positive().optional(),
  intrinsicHeight: z.number().int().positive().optional(),
  width: z.literal(WIDTH).default(WIDTH),
  height: z.literal(HEIGHT).default(HEIGHT),
  alt: LocalizedTextSchema,
  isGenerated: z.boolean().default(true),
});

const AmbientVideoSourcePairSchema = z.object({
  webm: z.string().min(1),
  mp4: z.string().min(1),
});

const AmbientVideoRefSchema = z.object({
  enabled: z.boolean(),
  desktop: AmbientVideoSourcePairSchema,
  mobile: AmbientVideoSourcePairSchema,
  posterW1920: z.string().min(1),
  posterW960: z.string().min(1),
  durationSec: z.number().positive(),
  aspectRatio: z.string().min(1),
  upperFacadeMaskY: z.number().min(0).max(HEIGHT).optional(),
});

const RoomSpatialPortalSchema = z.object({
  id: z.string().min(1),
  targetRoomId: z.string().min(1),
  label: LocalizedTextSchema,
  anchor: z.object({
    x: z.number().min(0).max(WIDTH),
    y: z.number().min(0).max(HEIGHT),
  }),
  direction: z.enum(['left', 'right', 'forward', 'back-left', 'back-right']),
});

const ManifestSchema = z.object({
  schemaVersion: z.literal('1.0'),
  projectId: z.string().min(1),
  slug: z.string().min(1),
  buildingType: z.enum(['tower', 'boutique-apartment', 'villa-cluster']),
  title: LocalizedTextSchema,
  subtitle: LocalizedTextSchema,
  location: LocalizedTextSchema,
  coordinateSpace: z.object({
    width: z.literal(WIDTH),
    height: z.literal(HEIGHT),
  }),
  defaultLocale: z.enum(['tr', 'en']).default('tr'),
  exteriorStage: z.object({
    image: ResponsiveImageRefSchema,
    ambientVideo: AmbientVideoRefSchema.optional(),
    preserveAspectRatio: z.literal('xMidYMid slice'),
    safeZoneXRange: z.tuple([z.number().min(0).max(WIDTH), z.number().min(0).max(WIDTH)]),
    floorHotspots: z
      .array(
        z.object({
          floorId: z.string().min(1),
          floorNumber: z.number().int(),
          label: LocalizedTextSchema,
          polygon: PolygonPointsSchema,
          safeZoneBadgeAnchor: CoordinatePointSchema,
        }),
      )
      .min(1),
  }),
  floorTemplates: z.record(
    z.string().min(1),
    z.object({
      id: z.string().min(1),
      name: LocalizedTextSchema,
      image: ResponsiveImageRefSchema,
      preserveAspectRatio: z.literal('xMidYMid meet'),
      unitSlots: z
        .array(
          z.object({
            slotId: z.string().min(1),
            unitTypeKey: z.string().min(1),
            polygon: PolygonPointsSchema,
            labelAnchor: CoordinatePointSchema,
          }),
        )
        .min(1),
    }),
  ),
  floors: z
    .array(
      z.object({
        id: z.string().min(1),
        number: z.number().int(),
        label: LocalizedTextSchema,
        collection: LocalizedTextSchema,
        templateId: z.string().min(1),
      }),
    )
    .min(1),
  unitTemplates: z.record(
    z.string().min(1),
    z.object({
      id: z.string().min(1),
      typology: z.enum(['1+1', '2+1', '3+1', 'penthouse']),
      name: LocalizedTextSchema,
      image: ResponsiveImageRefSchema,
      preserveAspectRatio: z.literal('xMidYMid meet'),
      roomHotspots: z
        .array(
          z.object({
            roomId: z.string().min(1),
            label: LocalizedTextSchema,
            areaSqm: z.number().positive(),
            polygon: PolygonPointsSchema,
            pinAnchor: CoordinatePointSchema,
          }),
        )
        .min(1),
    }),
  ),
  units: z
    .array(
      z.object({
        id: z.string().min(1),
        code: z.string().min(1),
        floorId: z.string().min(1),
        slotId: z.string().min(1),
        templateId: z.string().min(1),
        typology: z.enum(['1+1', '2+1', '3+1', 'penthouse']),
        status: z.enum(['available', 'reserved', 'sold']),
        grossAreaSqm: z.number().positive(),
        netAreaSqm: z.number().positive(),
        terraceAreaSqm: z.number().nonnegative(),
        aspect: LocalizedTextSchema,
        priceTry: z.number().positive(),
        roomIds: z.array(z.string().min(1)).min(1),
      }),
    )
    .min(1),
  roomGalleries: z.record(
    z.string().min(1),
    z.object({
      id: z.string().min(1),
      name: LocalizedTextSchema,
      description: LocalizedTextSchema,
      defaultStyle: z.enum(['modern-luxury', 'minimalist', 'japandi']),
      variants: z.object({
        empty: ResponsiveImageRefSchema,
        'modern-luxury': ResponsiveImageRefSchema,
        minimalist: ResponsiveImageRefSchema,
        japandi: ResponsiveImageRefSchema,
      }),
      portals: z.array(RoomSpatialPortalSchema).default([]),
    }),
  ),
  fxSnapshot: z.object({
    baseCurrency: z.literal('TRY'),
    rates: z.object({
      TRY: z.literal(1),
      USD: z.number().positive(),
      EUR: z.number().positive(),
    }),
    asOfIso: z.string().min(1),
    isIndicative: z.boolean(),
  }),
});

function parseArgs(argv) {
  const args = {
    manifestPath: 'public/data/vespera-bosphorus.v1.json',
    publicDir: 'public',
    schemaOnly: false,
    strictAll: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--manifest' && argv[i + 1]) {
      args.manifestPath = argv[++i];
    } else if (token === '--public' && argv[i + 1]) {
      args.publicDir = argv[++i];
    } else if (token === '--schema-only') {
      args.schemaOnly = true;
    } else if (token === '--strict-all') {
      args.strictAll = true;
    } else if (token === '--help' || token === '-h') {
      args.help = true;
    }
  }
  return args;
}

function shoelaceArea(points) {
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

function collectPolygons(manifest) {
  const polygons = [];

  for (const hotspot of manifest.exteriorStage.floorHotspots) {
    polygons.push({
      label: `exteriorStage.floorHotspots[${hotspot.floorId}]`,
      points: hotspot.polygon,
      safeZone: manifest.exteriorStage.safeZoneXRange,
    });
  }

  for (const [tplId, tpl] of Object.entries(manifest.floorTemplates)) {
    for (const slot of tpl.unitSlots) {
      polygons.push({
        label: `floorTemplates.${tplId}.unitSlots[${slot.slotId}]`,
        points: slot.polygon,
        safeZone: null,
      });
    }
  }

  for (const [tplId, tpl] of Object.entries(manifest.unitTemplates)) {
    for (const room of tpl.roomHotspots) {
      polygons.push({
        label: `unitTemplates.${tplId}.roomHotspots[${room.roomId}]`,
        points: room.polygon,
        safeZone: null,
      });
    }
  }

  return polygons;
}

function collectImageRefs(manifest) {
  const refs = [];
  refs.push({ label: 'exteriorStage.image', ref: manifest.exteriorStage.image });

  for (const [tplId, tpl] of Object.entries(manifest.floorTemplates)) {
    refs.push({ label: `floorTemplates.${tplId}.image`, ref: tpl.image });
  }

  for (const [tplId, tpl] of Object.entries(manifest.unitTemplates)) {
    refs.push({ label: `unitTemplates.${tplId}.image`, ref: tpl.image });
  }

  for (const [roomId, room] of Object.entries(manifest.roomGalleries)) {
    for (const [variantName, variantRef] of Object.entries(room.variants)) {
      refs.push({ label: `roomGalleries.${roomId}.variants.${variantName}`, ref: variantRef });
    }
  }

  return refs;
}

async function checkFileWithBudget(publicAbs, url, maxBytes, label, errors) {
  const relAsset = url.replace(/^\/+/, '');
  const absAsset = path.join(publicAbs, relAsset);
  try {
    const stat = await fs.stat(absAsset);
    if (stat.size > maxBytes) {
      errors.push(
        `${label} (${url}) size ${(stat.size / 1024).toFixed(1)} KB exceeds ${(maxBytes / 1024).toFixed(0)} KB`,
      );
      return false;
    }
    return true;
  } catch {
    errors.push(`Missing asset for ${label}: ${absAsset}`);
    return false;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'Usage: node scripts/verify-manifest.mjs [--manifest public/data/vespera-bosphorus.v1.json] [--public public] [--schema-only] [--strict-all]',
    );
    process.exit(0);
  }

  const manifestAbs = path.resolve(process.cwd(), args.manifestPath);
  const publicAbs = path.resolve(process.cwd(), args.publicDir);

  const rawText = await fs.readFile(manifestAbs, 'utf8');
  const rawJson = JSON.parse(rawText);
  const parsed = ManifestSchema.safeParse(rawJson);

  if (!parsed.success) {
    console.error('Manifest Zod schema validation failed:');
    console.error(JSON.stringify(parsed.error.issues, null, 2));
    process.exit(1);
  }

  const manifest = parsed.data;
  const errors = [];

  // Referential integrity
  const floorMap = new Map(manifest.floors.map((f) => [f.id, f]));
  for (const hotspot of manifest.exteriorStage.floorHotspots) {
    if (!floorMap.has(hotspot.floorId)) {
      errors.push(`Dangling floorId "${hotspot.floorId}" in exteriorStage.floorHotspots`);
    }
  }
  for (const floor of manifest.floors) {
    if (!manifest.floorTemplates[floor.templateId]) {
      errors.push(`Dangling templateId "${floor.templateId}" on floor "${floor.id}"`);
    }
  }
  for (const unit of manifest.units) {
    if (unit.netAreaSqm > unit.grossAreaSqm) {
      errors.push(`Unit "${unit.id}" netAreaSqm exceeds grossAreaSqm`);
    }
    const floor = floorMap.get(unit.floorId);
    if (!floor) {
      errors.push(`Unit "${unit.id}" references unknown floorId "${unit.floorId}"`);
    } else {
      const fTpl = manifest.floorTemplates[floor.templateId];
      if (fTpl && !fTpl.unitSlots.some((s) => s.slotId === unit.slotId)) {
        errors.push(`Unit "${unit.id}" slotId "${unit.slotId}" missing in template "${floor.templateId}"`);
      }
    }
    const uTpl = manifest.unitTemplates[unit.templateId];
    if (!uTpl) {
      errors.push(`Unit "${unit.id}" references unknown templateId "${unit.templateId}"`);
    } else {
      const tplRooms = new Set(uTpl.roomHotspots.map((r) => r.roomId));
      for (const roomId of unit.roomIds) {
        if (!tplRooms.has(roomId)) {
          errors.push(`Unit "${unit.id}" roomId "${roomId}" missing in unitTemplate "${unit.templateId}"`);
        }
        if (!manifest.roomGalleries[roomId]) {
          errors.push(`Unit "${unit.id}" roomId "${roomId}" missing in roomGalleries`);
        }
      }
    }
  }

  // Room spatial portals referential integrity
  let totalPortals = 0;
  for (const [roomKey, room] of Object.entries(manifest.roomGalleries)) {
    const seenPortalIds = new Set();
    for (const portal of room.portals) {
      totalPortals += 1;
      if (seenPortalIds.has(portal.id)) {
        errors.push(`Duplicate portal id "${portal.id}" in roomGalleries.${roomKey}`);
      }
      seenPortalIds.add(portal.id);
      if (portal.targetRoomId === room.id || portal.targetRoomId === roomKey) {
        errors.push(`Portal "${portal.id}" in roomGalleries.${roomKey} targets itself`);
      } else if (!manifest.roomGalleries[portal.targetRoomId]) {
        errors.push(
          `Portal "${portal.id}" in roomGalleries.${roomKey} references unknown targetRoomId "${portal.targetRoomId}"`,
        );
      }
    }
  }

  // Polygon geometry & area verification
  const polygons = collectPolygons(manifest);
  for (const poly of polygons) {
    const area = shoelaceArea(poly.points);
    if (area < MIN_POLYGON_AREA) {
      errors.push(`${poly.label} polygon area (${area.toFixed(1)}) is below ${MIN_POLYGON_AREA} px²`);
    }
    for (const [x, y] of poly.points) {
      if (x < 0 || x > WIDTH || y < 0 || y > HEIGHT) {
        errors.push(`${poly.label} point (${x}, ${y}) out of 0..${WIDTH} x 0..${HEIGHT} bounds`);
      }
      if (poly.safeZone && (x < poly.safeZone[0] || x > poly.safeZone[1])) {
        errors.push(
          `${poly.label} x=${x} falls outside safeZoneXRange [${poly.safeZone[0]}, ${poly.safeZone[1]}]`,
        );
      }
    }
  }

  // Image asset count, existence, and V3 byte-budget checks (WebP + AVIF)
  const imageRefs = collectImageRefs(manifest);
  const uniqueBaseWebpPaths = new Set();
  const pendingPairs = [];
  let verifiedWebpCount = 0;
  let verifiedAvifCount = 0;
  let verifiedVideoCount = 0;

  for (const { label, ref } of imageRefs) {
    uniqueBaseWebpPaths.add(ref.w1920);
    uniqueBaseWebpPaths.add(ref.w960);

    if (args.schemaOnly) {
      continue;
    }

    const isPending = ref.isGenerated === false && !args.strictAll;
    if (isPending) {
      pendingPairs.push(label);
      continue;
    }

    const webpVariants = [
      { key: 'w1920', url: ref.w1920, maxBytes: MAX_WEBP_W1920_BYTES },
      { key: 'w960', url: ref.w960, maxBytes: MAX_WEBP_W960_BYTES },
    ];
    if (ref.w2560) {
      webpVariants.push({ key: 'w2560', url: ref.w2560, maxBytes: MAX_WEBP_W2560_BYTES });
    }

    for (const variant of webpVariants) {
      const ok = await checkFileWithBudget(
        publicAbs,
        variant.url,
        variant.maxBytes,
        `${label}.${variant.key}`,
        errors,
      );
      if (ok) verifiedWebpCount += 1;
    }

    if (ref.avif) {
      const avifVariants = [];
      if (ref.avif.w960) {
        avifVariants.push({ key: 'avif.w960', url: ref.avif.w960, maxBytes: MAX_AVIF_W960_BYTES });
      }
      if (ref.avif.w1920) {
        avifVariants.push({ key: 'avif.w1920', url: ref.avif.w1920, maxBytes: MAX_AVIF_W1920_BYTES });
      }
      if (ref.avif.w2560) {
        avifVariants.push({ key: 'avif.w2560', url: ref.avif.w2560, maxBytes: MAX_AVIF_W2560_BYTES });
      }
      for (const variant of avifVariants) {
        const ok = await checkFileWithBudget(
          publicAbs,
          variant.url,
          variant.maxBytes,
          `${label}.${variant.key}`,
          errors,
        );
        if (ok) verifiedAvifCount += 1;
      }
    }
  }

  // Ambient hero video verification (only required on disk when enabled === true)
  const ambientVideo = manifest.exteriorStage.ambientVideo;
  if (!args.schemaOnly && ambientVideo) {
    // Always verify posters exist
    await checkFileWithBudget(
      publicAbs,
      ambientVideo.posterW1920,
      MAX_WEBP_W1920_BYTES,
      'exteriorStage.ambientVideo.posterW1920',
      errors,
    );
    await checkFileWithBudget(
      publicAbs,
      ambientVideo.posterW960,
      MAX_WEBP_W960_BYTES,
      'exteriorStage.ambientVideo.posterW960',
      errors,
    );

    if (ambientVideo.enabled) {
      const videoChecks = [
        { key: 'desktop.webm', url: ambientVideo.desktop.webm, maxBytes: MAX_VIDEO_DESKTOP_WEBM_BYTES },
        { key: 'desktop.mp4', url: ambientVideo.desktop.mp4, maxBytes: MAX_VIDEO_DESKTOP_MP4_BYTES },
        { key: 'mobile.webm', url: ambientVideo.mobile.webm, maxBytes: MAX_VIDEO_MOBILE_WEBM_BYTES },
        { key: 'mobile.mp4', url: ambientVideo.mobile.mp4, maxBytes: MAX_VIDEO_MOBILE_MP4_BYTES },
      ];
      for (const check of videoChecks) {
        const ok = await checkFileWithBudget(
          publicAbs,
          check.url,
          check.maxBytes,
          `exteriorStage.ambientVideo.${check.key}`,
          errors,
        );
        if (ok) verifiedVideoCount += 1;
      }
    }
  }

  if (args.strictAll && uniqueBaseWebpPaths.size !== EXPECTED_WEBP_COUNT) {
    errors.push(
      `Expected ${EXPECTED_WEBP_COUNT} unique base WebP files across 22 scenes, found ${uniqueBaseWebpPaths.size}`,
    );
  }

  if (errors.length > 0) {
    console.error(`Manifest verification failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  if (pendingPairs.length > 0) {
    console.warn(
      `[INFO] Faz B pending (${pendingPairs.length} scene pairs / ${pendingPairs.length * 2} base WebP refs skipped with isGenerated:false): ${pendingPairs.join(', ')}`,
    );
  }

  const videoStatus = ambientVideo
    ? ambientVideo.enabled
      ? `${verifiedVideoCount} video files validated`
      : 'ambientVideo disabled (poster validated)'
    : 'no ambientVideo';

  console.log(
    `Manifest verified cleanly: ${polygons.length} polygons, ${totalPortals} room portals, ${manifest.floors.length} floors, ${manifest.units.length} units, ${verifiedWebpCount} WebP + ${verifiedAvifCount} AVIF files validated, ${videoStatus}${args.schemaOnly ? ' [schema-only mode]' : args.strictAll ? ' [strict-all mode]' : ''}.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
