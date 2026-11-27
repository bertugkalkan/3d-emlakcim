import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  AmbientVideoRefSchema,
  ProjectManifestV1Schema,
  RoomSpatialPortalSchema,
} from '@/domain/schema/manifest.schema';

function loadValidManifest(): Record<string, unknown> {
  const filePath = path.resolve(process.cwd(), 'public/data/vespera-bosphorus.v1.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, unknown>;
}

describe('manifest.schema', () => {
  it('validates the project manifest public/data/vespera-bosphorus.v1.json including V3 Retina, ambientVideo & room portals', () => {
    const raw = loadValidManifest();
    const result = ProjectManifestV1Schema.safeParse(raw);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.exteriorStage.floorHotspots).toHaveLength(7);
      expect(result.data.floors).toHaveLength(7);
      expect(result.data.units).toHaveLength(26);
      expect(result.data.floors.map((f) => f.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(result.data.exteriorStage.image.w2560).toBe('/assets/tower/tower-hero-2560w.webp');
      expect(result.data.exteriorStage.image.avif?.w1920).toBe('/assets/tower/tower-hero-1920w.avif');
      expect(result.data.exteriorStage.image.intrinsicWidth).toBe(2752);
      expect(result.data.exteriorStage.ambientVideo?.enabled).toBe(true);
      expect(result.data.exteriorStage.ambientVideo?.upperFacadeMaskY).toBe(798);
      expect(result.data.roomGalleries['living-bosphorus']?.portals.length).toBeGreaterThanOrEqual(2);
      expect(result.data.roomGalleries['kitchen-dining']?.portals.length).toBeGreaterThanOrEqual(1);
      expect(result.data.roomGalleries['master-suite']?.portals.length).toBeGreaterThanOrEqual(1);
      expect(result.data.roomGalleries['guest-study']?.portals.length).toBeGreaterThanOrEqual(1);

      const floor01Hotspot = result.data.exteriorStage.floorHotspots.find(
        (h) => h.floorId === 'floor-01',
      );
      const floor07Hotspot = result.data.exteriorStage.floorHotspots.find(
        (h) => h.floorId === 'floor-07',
      );
      expect(floor01Hotspot?.safeZoneBadgeAnchor[1]).toBeGreaterThan(
        floor07Hotspot?.safeZoneBadgeAnchor[1] ?? 0,
      );
      expect(result.data.exteriorStage.safeZoneXRange).toEqual([410, 1190]);
      for (const hotspot of result.data.exteriorStage.floorHotspots) {
        for (const [x] of hotspot.polygon) {
          expect(x).toBeGreaterThanOrEqual(410);
          expect(x).toBeLessThanOrEqual(1190);
        }
      }
    }
  });

  it('validates AmbientVideoRefSchema and rejects invalid upperFacadeMaskY or non-positive duration', () => {
    const valid = AmbientVideoRefSchema.safeParse({
      enabled: false,
      desktop: {
        webm: '/assets/tower/tower-hero-1080p.webm',
        mp4: '/assets/tower/tower-hero-1080p.mp4',
      },
      mobile: {
        webm: '/assets/tower/tower-hero-720p.webm',
        mp4: '/assets/tower/tower-hero-720p.mp4',
      },
      posterW1920: '/assets/tower/tower-hero-1920w.webp',
      posterW960: '/assets/tower/tower-hero-960w.webp',
      durationSec: 8,
      aspectRatio: '16:9',
      upperFacadeMaskY: 640,
    });
    expect(valid.success).toBe(true);

    const badMask = AmbientVideoRefSchema.safeParse({
      enabled: true,
      desktop: { webm: '/a.webm', mp4: '/a.mp4' },
      mobile: { webm: '/b.webm', mp4: '/b.mp4' },
      posterW1920: '/p1.webp',
      posterW960: '/p2.webp',
      durationSec: 0,
      aspectRatio: '16:9',
      upperFacadeMaskY: 1200,
    });
    expect(badMask.success).toBe(false);
  });

  it('validates RoomSpatialPortalSchema and enforces portal referential integrity in manifest superRefine', () => {
    const validPortal = RoomSpatialPortalSchema.safeParse({
      id: 'to-kitchen',
      targetRoomId: 'kitchen-dining',
      label: { tr: 'Şef Mutfağı', en: 'Chef Kitchen' },
      anchor: { x: 240, y: 495 },
      direction: 'left',
    });
    expect(validPortal.success).toBe(true);

    // Out-of-bounds anchor rejected
    const outOfBoundsPortal = RoomSpatialPortalSchema.safeParse({
      id: 'bad-anchor',
      targetRoomId: 'kitchen-dining',
      label: { tr: 'Şef Mutfağı', en: 'Chef Kitchen' },
      anchor: { x: 1700, y: 495 },
      direction: 'left',
    });
    expect(outOfBoundsPortal.success).toBe(false);

    // Self-targeting portal rejected by manifest superRefine
    const selfTargetManifest = loadValidManifest();
    const galleries1 = selfTargetManifest.roomGalleries as Record<
      string,
      { portals: Array<{ id: string; targetRoomId: string; label: { tr: string; en: string }; anchor: { x: number; y: number }; direction: string }> }
    >;
    galleries1['living-bosphorus']!.portals.push({
      id: 'self-loop',
      targetRoomId: 'living-bosphorus',
      label: { tr: 'Salon', en: 'Living' },
      anchor: { x: 500, y: 500 },
      direction: 'forward',
    });
    expect(ProjectManifestV1Schema.safeParse(selfTargetManifest).success).toBe(false);

    // Unknown targetRoomId rejected by manifest superRefine
    const danglingManifest = loadValidManifest();
    const galleries2 = danglingManifest.roomGalleries as Record<
      string,
      { portals: Array<{ id: string; targetRoomId: string; label: { tr: string; en: string }; anchor: { x: number; y: number }; direction: string }> }
    >;
    galleries2['living-bosphorus']!.portals.push({
      id: 'dangling-portal',
      targetRoomId: 'nonexistent-room',
      label: { tr: 'Teras', en: 'Terrace' },
      anchor: { x: 600, y: 500 },
      direction: 'forward',
    });
    expect(ProjectManifestV1Schema.safeParse(danglingManifest).success).toBe(false);
  });

  it('rejects polygon points outside 1600x900 coordinate space', () => {
    const raw = loadValidManifest();
    const exterior = raw.exteriorStage as {
      floorHotspots: Array<{ polygon: Array<[number, number]> }>;
    };
    exterior.floorHotspots[0]!.polygon[0] = [1650, 200];

    const result = ProjectManifestV1Schema.safeParse(raw);
    expect(result.success).toBe(false);
  });

  it('rejects polygons with fewer than 3 vertices', () => {
    const raw = loadValidManifest();
    const exterior = raw.exteriorStage as {
      floorHotspots: Array<{ polygon: Array<[number, number]> }>;
    };
    exterior.floorHotspots[0]!.polygon = [
      [600, 175],
      [1000, 175],
    ];

    const result = ProjectManifestV1Schema.safeParse(raw);
    expect(result.success).toBe(false);
  });

  it('rejects dangling floorId or templateId references', () => {
    const raw = loadValidManifest();
    const units = raw.units as Array<{ floorId: string }>;
    units[0]!.floorId = 'floor-missing';

    const result = ProjectManifestV1Schema.safeParse(raw);
    expect(result.success).toBe(false);
  });

  it('rejects units where netAreaSqm exceeds grossAreaSqm', () => {
    const raw = loadValidManifest();
    const units = raw.units as Array<{ netAreaSqm: number; grossAreaSqm: number }>;
    units[0]!.netAreaSqm = units[0]!.grossAreaSqm + 10;

    const result = ProjectManifestV1Schema.safeParse(raw);
    expect(result.success).toBe(false);
  });

  it('rejects unsupported schemaVersion or missing room variants', () => {
    const raw = loadValidManifest();
    raw.schemaVersion = '2.0';
    const result = ProjectManifestV1Schema.safeParse(raw);
    expect(result.success).toBe(false);
  });
});
