import { z } from 'zod';

export const COORDINATE_SPACE = {
  width: 1600,
  height: 900,
} as const;

export const LocaleCodeSchema = z.enum(['tr', 'en']);
export type LocaleCode = z.infer<typeof LocaleCodeSchema>;

export const LocalizedTextSchema = z.object({
  tr: z.string().min(1),
  en: z.string().min(1),
});
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

export const BuildingTypeSchema = z.enum(['tower', 'boutique-apartment', 'villa-cluster']);
export type BuildingType = z.infer<typeof BuildingTypeSchema>;

export const RoomStyleIdSchema = z.enum(['modern-luxury', 'minimalist', 'japandi']);
export type RoomStyleId = z.infer<typeof RoomStyleIdSchema>;

export const RoomVisualVariantSchema = z.enum(['empty', 'modern-luxury', 'minimalist', 'japandi']);
export type RoomVisualVariant = z.infer<typeof RoomVisualVariantSchema>;

export const UnitStatusSchema = z.enum(['available', 'reserved', 'sold']);
export type UnitStatus = z.infer<typeof UnitStatusSchema>;

export const UnitTypologySchema = z.enum(['1+1', '2+1', '3+1', 'penthouse']);
export type UnitTypology = z.infer<typeof UnitTypologySchema>;

export const CoordinatePointSchema = z.tuple([
  z.number().min(0).max(COORDINATE_SPACE.width),
  z.number().min(0).max(COORDINATE_SPACE.height),
]);
export type CoordinatePoint = z.infer<typeof CoordinatePointSchema>;

export const PolygonPointsSchema = z.array(CoordinatePointSchema).min(3);
export type PolygonPoints = z.infer<typeof PolygonPointsSchema>;

export const ResponsiveAvifSourcesSchema = z.object({
  w960: z.string().min(1).optional(),
  w1920: z.string().min(1).optional(),
  w2560: z.string().min(1).optional(),
});
export type ResponsiveAvifSources = z.infer<typeof ResponsiveAvifSourcesSchema>;

export const ResponsiveImageRefSchema = z.object({
  w1920: z.string().min(1),
  w960: z.string().min(1),
  w2560: z.string().min(1).optional(),
  avif: ResponsiveAvifSourcesSchema.optional(),
  intrinsicWidth: z.number().int().positive().optional(),
  intrinsicHeight: z.number().int().positive().optional(),
  width: z.literal(COORDINATE_SPACE.width).default(COORDINATE_SPACE.width),
  height: z.literal(COORDINATE_SPACE.height).default(COORDINATE_SPACE.height),
  alt: LocalizedTextSchema,
  isGenerated: z.boolean().default(true),
});
export type ResponsiveImageRef = z.infer<typeof ResponsiveImageRefSchema>;

export const AmbientVideoSourcePairSchema = z.object({
  webm: z.string().min(1),
  mp4: z.string().min(1),
});
export type AmbientVideoSourcePair = z.infer<typeof AmbientVideoSourcePairSchema>;

export const AmbientVideoRefSchema = z.object({
  enabled: z.boolean(),
  desktop: AmbientVideoSourcePairSchema,
  mobile: AmbientVideoSourcePairSchema,
  posterW1920: z.string().min(1),
  posterW960: z.string().min(1),
  durationSec: z.number().positive(),
  aspectRatio: z.string().min(1),
  upperFacadeMaskY: z.number().min(0).max(COORDINATE_SPACE.height).optional(),
});
export type AmbientVideoRef = z.infer<typeof AmbientVideoRefSchema>;

export const ExteriorFloorHotspotSchema = z.object({
  floorId: z.string().min(1),
  floorNumber: z.number().int(),
  label: LocalizedTextSchema,
  polygon: PolygonPointsSchema,
  safeZoneBadgeAnchor: CoordinatePointSchema,
});
export type ExteriorFloorHotspot = z.infer<typeof ExteriorFloorHotspotSchema>;

export const ExteriorStageSchema = z.object({
  image: ResponsiveImageRefSchema,
  ambientVideo: AmbientVideoRefSchema.optional(),
  preserveAspectRatio: z.literal('xMidYMid slice'),
  safeZoneXRange: z.tuple([
    z.number().min(0).max(COORDINATE_SPACE.width),
    z.number().min(0).max(COORDINATE_SPACE.width),
  ]),
  floorHotspots: z.array(ExteriorFloorHotspotSchema).min(1),
});
export type ExteriorStage = z.infer<typeof ExteriorStageSchema>;

export const FloorUnitSlotSchema = z.object({
  slotId: z.string().min(1),
  unitTypeKey: z.string().min(1),
  polygon: PolygonPointsSchema,
  labelAnchor: CoordinatePointSchema,
});
export type FloorUnitSlot = z.infer<typeof FloorUnitSlotSchema>;

export const FloorTemplateSchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  image: ResponsiveImageRefSchema,
  preserveAspectRatio: z.literal('xMidYMid meet'),
  unitSlots: z.array(FloorUnitSlotSchema).min(1),
});
export type FloorTemplate = z.infer<typeof FloorTemplateSchema>;

export const FloorRecordSchema = z.object({
  id: z.string().min(1),
  number: z.number().int(),
  label: LocalizedTextSchema,
  collection: LocalizedTextSchema,
  templateId: z.string().min(1),
});
export type FloorRecord = z.infer<typeof FloorRecordSchema>;

export const UnitRoomHotspotSchema = z.object({
  roomId: z.string().min(1),
  label: LocalizedTextSchema,
  areaSqm: z.number().positive(),
  polygon: PolygonPointsSchema,
  pinAnchor: CoordinatePointSchema,
});
export type UnitRoomHotspot = z.infer<typeof UnitRoomHotspotSchema>;

export const UnitTemplateSchema = z.object({
  id: z.string().min(1),
  typology: UnitTypologySchema,
  name: LocalizedTextSchema,
  image: ResponsiveImageRefSchema,
  preserveAspectRatio: z.literal('xMidYMid meet'),
  roomHotspots: z.array(UnitRoomHotspotSchema).min(1),
});
export type UnitTemplate = z.infer<typeof UnitTemplateSchema>;

export const UnitRecordSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  floorId: z.string().min(1),
  slotId: z.string().min(1),
  templateId: z.string().min(1),
  typology: UnitTypologySchema,
  status: UnitStatusSchema,
  grossAreaSqm: z.number().positive(),
  netAreaSqm: z.number().positive(),
  terraceAreaSqm: z.number().nonnegative(),
  aspect: LocalizedTextSchema,
  priceTry: z.number().positive(),
  roomIds: z.array(z.string().min(1)).min(1),
});
export type UnitRecord = z.infer<typeof UnitRecordSchema>;

export const PortalDirectionSchema = z.enum([
  'left',
  'right',
  'forward',
  'back-left',
  'back-right',
]);
export type PortalDirection = z.infer<typeof PortalDirectionSchema>;

export const RoomSpatialPortalSchema = z.object({
  id: z.string().min(1),
  targetRoomId: z.string().min(1),
  label: LocalizedTextSchema,
  anchor: z.object({
    x: z.number().min(0).max(COORDINATE_SPACE.width),
    y: z.number().min(0).max(COORDINATE_SPACE.height),
  }),
  direction: PortalDirectionSchema,
});
export type RoomSpatialPortal = z.infer<typeof RoomSpatialPortalSchema>;

export const RoomGallerySchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  description: LocalizedTextSchema,
  defaultStyle: RoomStyleIdSchema,
  variants: z.object({
    empty: ResponsiveImageRefSchema,
    'modern-luxury': ResponsiveImageRefSchema,
    minimalist: ResponsiveImageRefSchema,
    japandi: ResponsiveImageRefSchema,
  }),
  portals: z.array(RoomSpatialPortalSchema).default([]),
});
export type RoomGallery = z.infer<typeof RoomGallerySchema>;

/**
 * Foreign exchange snapshot relative to TRY base currency.
 * `rates[target]` converts 1 TRY into target currency (e.g. `priceTry * rates.USD`).
 */
export const FxSnapshotSchema = z.object({
  baseCurrency: z.literal('TRY'),
  rates: z.object({
    TRY: z.literal(1),
    USD: z.number().positive(),
    EUR: z.number().positive(),
  }),
  asOfIso: z.string().min(1),
  isIndicative: z.boolean(),
});
export type FxSnapshot = z.infer<typeof FxSnapshotSchema>;

export const ProjectManifestV1Schema = z
  .object({
    schemaVersion: z.literal('1.0'),
    projectId: z.string().min(1),
    slug: z.string().min(1),
    buildingType: BuildingTypeSchema,
    title: LocalizedTextSchema,
    subtitle: LocalizedTextSchema,
    location: LocalizedTextSchema,
    coordinateSpace: z.object({
      width: z.literal(COORDINATE_SPACE.width),
      height: z.literal(COORDINATE_SPACE.height),
    }),
    defaultLocale: LocaleCodeSchema.default('tr'),
    exteriorStage: ExteriorStageSchema,
    floorTemplates: z.record(z.string().min(1), FloorTemplateSchema),
    floors: z.array(FloorRecordSchema).min(1),
    unitTemplates: z.record(z.string().min(1), UnitTemplateSchema),
    units: z.array(UnitRecordSchema).min(1),
    roomGalleries: z.record(z.string().min(1), RoomGallerySchema),
    fxSnapshot: FxSnapshotSchema,
  })
  .superRefine((manifest, ctx) => {
    const [safeMinX, safeMaxX] = manifest.exteriorStage.safeZoneXRange;
    if (safeMinX >= safeMaxX) {
      ctx.addIssue({
        code: 'custom',
        path: ['exteriorStage', 'safeZoneXRange'],
        message: 'safeZoneXRange[0] must be strictly less than safeZoneXRange[1]',
      });
    }

    const floorMap = new Map(manifest.floors.map((f) => [f.id, f]));

    manifest.exteriorStage.floorHotspots.forEach((hotspot, index) => {
      if (!floorMap.has(hotspot.floorId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['exteriorStage', 'floorHotspots', index, 'floorId'],
          message: `Unknown floorId "${hotspot.floorId}" in exteriorStage.floorHotspots`,
        });
      }
    });

    manifest.floors.forEach((floor, index) => {
      if (!manifest.floorTemplates[floor.templateId]) {
        ctx.addIssue({
          code: 'custom',
          path: ['floors', index, 'templateId'],
          message: `Unknown floor templateId "${floor.templateId}"`,
        });
      }
    });

    manifest.units.forEach((unit, index) => {
      if (unit.netAreaSqm > unit.grossAreaSqm) {
        ctx.addIssue({
          code: 'custom',
          path: ['units', index, 'netAreaSqm'],
          message: `netAreaSqm (${unit.netAreaSqm}) cannot exceed grossAreaSqm (${unit.grossAreaSqm})`,
        });
      }

      const floor = floorMap.get(unit.floorId);
      if (!floor) {
        ctx.addIssue({
          code: 'custom',
          path: ['units', index, 'floorId'],
          message: `Unit "${unit.id}" references unknown floorId "${unit.floorId}"`,
        });
      } else {
        const floorTemplate = manifest.floorTemplates[floor.templateId];
        if (floorTemplate && !floorTemplate.unitSlots.some((slot) => slot.slotId === unit.slotId)) {
          ctx.addIssue({
            code: 'custom',
            path: ['units', index, 'slotId'],
            message: `Unit "${unit.id}" slotId "${unit.slotId}" missing in floor template "${floor.templateId}"`,
          });
        }
      }

      const unitTemplate = manifest.unitTemplates[unit.templateId];
      if (!unitTemplate) {
        ctx.addIssue({
          code: 'custom',
          path: ['units', index, 'templateId'],
          message: `Unit "${unit.id}" references unknown templateId "${unit.templateId}"`,
        });
      } else {
        const templateRoomIds = new Set(unitTemplate.roomHotspots.map((r) => r.roomId));
        unit.roomIds.forEach((roomId, roomIndex) => {
          if (!templateRoomIds.has(roomId)) {
            ctx.addIssue({
              code: 'custom',
              path: ['units', index, 'roomIds', roomIndex],
              message: `Unit "${unit.id}" roomId "${roomId}" missing in unit template "${unit.templateId}"`,
            });
          }
          if (!manifest.roomGalleries[roomId]) {
            ctx.addIssue({
              code: 'custom',
              path: ['units', index, 'roomIds', roomIndex],
              message: `Unit "${unit.id}" roomId "${roomId}" missing in roomGalleries`,
            });
          }
        });
      }
    });

    // Validate spatial portals across roomGalleries
    for (const [roomKey, gallery] of Object.entries(manifest.roomGalleries)) {
      const seenPortalIds = new Set<string>();
      gallery.portals.forEach((portal, portalIndex) => {
        if (seenPortalIds.has(portal.id)) {
          ctx.addIssue({
            code: 'custom',
            path: ['roomGalleries', roomKey, 'portals', portalIndex, 'id'],
            message: `Duplicate portal id "${portal.id}" in room "${roomKey}"`,
          });
        }
        seenPortalIds.add(portal.id);

        if (portal.targetRoomId === gallery.id || portal.targetRoomId === roomKey) {
          ctx.addIssue({
            code: 'custom',
            path: ['roomGalleries', roomKey, 'portals', portalIndex, 'targetRoomId'],
            message: `Portal "${portal.id}" in room "${roomKey}" cannot target itself`,
          });
        } else if (!manifest.roomGalleries[portal.targetRoomId]) {
          ctx.addIssue({
            code: 'custom',
            path: ['roomGalleries', roomKey, 'portals', portalIndex, 'targetRoomId'],
            message: `Portal "${portal.id}" references unknown targetRoomId "${portal.targetRoomId}"`,
          });
        }
      });
    }
  });

export type ProjectManifestV1 = z.infer<typeof ProjectManifestV1Schema>;
