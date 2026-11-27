import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ProjectManifestV1Schema, type ProjectManifestV1 } from '@/domain/schema/manifest.schema';
import { INITIAL_SPATIAL_STATE, type SpatialState } from '@/domain/state/spatialFsm';
import {
  buildHistorySteps,
  decodeSearchToSpatialState,
  didCanonicalUrlChange,
  encodeSpatialStateToSearch,
  mergeSpatialSearchParams,
  shouldPushHistory,
} from '@/domain/state/urlCodec';

const manifestRaw = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'public/data/vespera-bosphorus.v1.json'), 'utf8'),
) as unknown;
const manifest: ProjectManifestV1 = ProjectManifestV1Schema.parse(manifestRaw);

describe('urlCodec', () => {
  it('roundtrips all 4 SpatialState variants cleanly', () => {
    const states: SpatialState[] = [
      INITIAL_SPATIAL_STATE,
      { step: 'FLOOR_PLATE', floorId: 'floor-03', hoveredUnitId: null },
      {
        step: 'APARTMENT_3D',
        floorId: 'floor-03',
        unitId: 'unit-0301',
        hoveredRoomId: null,
        jumpedDirectly: false,
      },
      {
        step: 'ROOM_VIEW',
        floorId: 'floor-03',
        unitId: 'unit-0304',
        roomId: 'living-bosphorus',
        style: 'japandi',
        furnished: false,
        jumpedDirectly: false,
      },
    ];

    for (const state of states) {
      const search = encodeSpatialStateToSearch(state);
      const decoded = decodeSearchToSpatialState(search, manifest);
      expect(decoded).toEqual(state);
    }
  });

  it('falls back safely when floor, unit, room, or style params are invalid', () => {
    expect(decodeSearchToSpatialState('?floor=non-existent&unit=unit-0301', manifest)).toEqual(
      INITIAL_SPATIAL_STATE,
    );

    expect(decodeSearchToSpatialState('?floor=floor-03&unit=unit-9999', manifest)).toEqual({
      step: 'FLOOR_PLATE',
      floorId: 'floor-03',
      hoveredUnitId: null,
    });

    // unit-0101 does not belong to floor-03
    expect(decodeSearchToSpatialState('?floor=floor-03&unit=unit-0101', manifest)).toEqual({
      step: 'FLOOR_PLATE',
      floorId: 'floor-03',
      hoveredUnitId: null,
    });

    // unit-0301 is 1+1 and does not include guest-study
    expect(
      decodeSearchToSpatialState('?floor=floor-03&unit=unit-0301&room=guest-study', manifest),
    ).toEqual({
      step: 'APARTMENT_3D',
      floorId: 'floor-03',
      unitId: 'unit-0301',
      hoveredRoomId: null,
      jumpedDirectly: false,
    });

    // invalid style falls back to roomGallery.defaultStyle
    expect(
      decodeSearchToSpatialState(
        '?floor=floor-03&unit=unit-0301&room=living-bosphorus&style=neon-cyber&furnished=0',
        manifest,
      ),
    ).toEqual({
      step: 'ROOM_VIEW',
      floorId: 'floor-03',
      unitId: 'unit-0301',
      roomId: 'living-bosphorus',
      style: 'modern-luxury',
      furnished: false,
      jumpedDirectly: false,
    });
  });

  it('preserves unrelated query parameters via mergeSpatialSearchParams', () => {
    const merged = mergeSpatialSearchParams('?utm_source=instagram&floor=floor-01', {
      step: 'FLOOR_PLATE',
      floorId: 'floor-07',
      hoveredUnitId: null,
    });
    expect(merged).toBe('?utm_source=instagram&floor=floor-07');

    const cleared = mergeSpatialSearchParams(merged, INITIAL_SPATIAL_STATE);
    expect(cleared).toBe('?utm_source=instagram');
  });

  it('distinguishes pushState (spatial transitions) from replaceState (style/furnished)', () => {
    const tower = INITIAL_SPATIAL_STATE;
    const floor: SpatialState = { step: 'FLOOR_PLATE', floorId: 'floor-03', hoveredUnitId: null };
    const apt: SpatialState = {
      step: 'APARTMENT_3D',
      floorId: 'floor-03',
      unitId: 'unit-0302',
      hoveredRoomId: null,
      jumpedDirectly: false,
    };
    const roomLux: SpatialState = {
      step: 'ROOM_VIEW',
      floorId: 'floor-03',
      unitId: 'unit-0302',
      roomId: 'living-bosphorus',
      style: 'modern-luxury',
      furnished: true,
      jumpedDirectly: false,
    };
    const roomJapandi: SpatialState = { ...roomLux, style: 'japandi' };
    const roomEmpty: SpatialState = { ...roomJapandi, furnished: false };
    const otherRoom: SpatialState = { ...roomEmpty, roomId: 'master-suite' };

    expect(shouldPushHistory(tower, floor)).toBe(true);
    expect(shouldPushHistory(floor, apt)).toBe(true);
    expect(shouldPushHistory(apt, roomLux)).toBe(true);
    expect(shouldPushHistory(roomLux, roomJapandi)).toBe(false);
    expect(shouldPushHistory(roomJapandi, roomEmpty)).toBe(false);
    expect(shouldPushHistory(roomEmpty, otherRoom)).toBe(true);
  });

  it('reports no canonical URL change when only hover state mutates', () => {
    const hovered: SpatialState = { step: 'TOWER', hoveredFloorId: 'floor-03' };
    expect(didCanonicalUrlChange(INITIAL_SPATIAL_STATE, hovered)).toBe(false);
  });

  it('pushes intermediate FLOOR_PLATE before APARTMENT_3D on DIRECT_JUMP_TO_UNIT from TOWER so browser Back unwinds hierarchically', () => {
    const jumped: SpatialState = {
      step: 'APARTMENT_3D',
      floorId: 'floor-04',
      unitId: 'unit-0402',
      hoveredRoomId: null,
      jumpedDirectly: true,
    };

    const stepsFromTower = buildHistorySteps(
      INITIAL_SPATIAL_STATE,
      jumped,
      'DIRECT_JUMP_TO_UNIT',
      '',
    );

    expect(stepsFromTower).toEqual([
      { method: 'pushState', search: '?floor=floor-04' },
      { method: 'pushState', search: '?floor=floor-04&unit=unit-0402' },
    ]);

    // Simulated browser hardware back stack: unit-0402 -> floor-04 -> tower
    const stack = ['', ...stepsFromTower.map((s) => s.search)];
    expect(decodeSearchToSpatialState(stack.pop()!, manifest)).toMatchObject({
      step: 'APARTMENT_3D',
      floorId: 'floor-04',
      unitId: 'unit-0402',
    });
    expect(decodeSearchToSpatialState(stack.pop()!, manifest)).toEqual({
      step: 'FLOOR_PLATE',
      floorId: 'floor-04',
      hoveredUnitId: null,
    });
    expect(decodeSearchToSpatialState(stack.pop()!, manifest)).toEqual(INITIAL_SPATIAL_STATE);
  });

  it('pushes only APARTMENT_3D on DIRECT_JUMP_TO_UNIT when already on the same FLOOR_PLATE', () => {
    const sameFloor: SpatialState = {
      step: 'FLOOR_PLATE',
      floorId: 'floor-04',
      hoveredUnitId: null,
    };
    const jumped: SpatialState = {
      step: 'APARTMENT_3D',
      floorId: 'floor-04',
      unitId: 'unit-0402',
      hoveredRoomId: null,
      jumpedDirectly: true,
    };

    const steps = buildHistorySteps(sameFloor, jumped, 'DIRECT_JUMP_TO_UNIT', '?floor=floor-04');
    expect(steps).toEqual([{ method: 'pushState', search: '?floor=floor-04&unit=unit-0402' }]);
  });
});
