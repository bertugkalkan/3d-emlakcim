import { describe, expect, it } from 'vitest';
import {
  INITIAL_SPATIAL_STATE,
  getStepIndex,
  goBack,
  spatialReducer,
  type SpatialState,
} from '@/domain/state/spatialFsm';

describe('spatialFsm', () => {
  it('starts in TOWER state at step index 1', () => {
    expect(INITIAL_SPATIAL_STATE).toEqual({ step: 'TOWER', hoveredFloorId: null });
    expect(getStepIndex(INITIAL_SPATIAL_STATE.step)).toBe(1);
  });

  it('transitions sequentially forward across all 4 stages', () => {
    const floorState = spatialReducer(INITIAL_SPATIAL_STATE, {
      type: 'SELECT_FLOOR',
      floorId: 'floor-03',
    });
    expect(floorState).toEqual({
      step: 'FLOOR_PLATE',
      floorId: 'floor-03',
      hoveredUnitId: null,
    });
    expect(getStepIndex(floorState.step)).toBe(2);

    const aptState = spatialReducer(floorState, {
      type: 'SELECT_UNIT',
      floorId: 'floor-03',
      unitId: 'unit-0301',
    });
    expect(aptState).toEqual({
      step: 'APARTMENT_3D',
      floorId: 'floor-03',
      unitId: 'unit-0301',
      hoveredRoomId: null,
      jumpedDirectly: false,
    });
    expect(getStepIndex(aptState.step)).toBe(3);

    const roomState = spatialReducer(aptState, {
      type: 'SELECT_ROOM',
      roomId: 'living-bosphorus',
    });
    expect(roomState).toEqual({
      step: 'ROOM_VIEW',
      floorId: 'floor-03',
      unitId: 'unit-0301',
      roomId: 'living-bosphorus',
      style: 'modern-luxury',
      furnished: true,
      jumpedDirectly: false,
    });
    expect(getStepIndex(roomState.step)).toBe(4);
  });

  it('sets jumpedDirectly=true on DIRECT_JUMP_TO_UNIT and preserves hierarchical unwind', () => {
    const jumped = spatialReducer(INITIAL_SPATIAL_STATE, {
      type: 'DIRECT_JUMP_TO_UNIT',
      floorId: 'floor-05',
      unitId: 'unit-0504',
    });

    expect(jumped).toEqual({
      step: 'APARTMENT_3D',
      floorId: 'floor-05',
      unitId: 'unit-0504',
      hoveredRoomId: null,
      jumpedDirectly: true,
    });

    const room = spatialReducer(jumped, {
      type: 'SELECT_ROOM',
      roomId: 'master-suite',
      style: 'japandi',
      furnished: true,
    });
    expect(room.step).toBe('ROOM_VIEW');

    // Hierarchical unwind: ROOM_VIEW -> APARTMENT_3D -> FLOOR_PLATE -> TOWER
    const backToApt = goBack(room);
    expect(backToApt).toEqual({
      step: 'APARTMENT_3D',
      floorId: 'floor-05',
      unitId: 'unit-0504',
      hoveredRoomId: null,
      jumpedDirectly: true,
    });

    const backToFloor = goBack(backToApt);
    expect(backToFloor).toEqual({
      step: 'FLOOR_PLATE',
      floorId: 'floor-05',
      hoveredUnitId: null,
    });

    const backToTower = goBack(backToFloor);
    expect(backToTower).toEqual(INITIAL_SPATIAL_STATE);
    expect(goBack(backToTower)).toEqual(INITIAL_SPATIAL_STATE);
  });

  it('toggles style and furnished state inside ROOM_VIEW and ignores them outside ROOM_VIEW', () => {
    const ignored = spatialReducer(INITIAL_SPATIAL_STATE, {
      type: 'SET_ROOM_STYLE',
      style: 'minimalist',
    });
    expect(ignored).toBe(INITIAL_SPATIAL_STATE);

    const roomState: SpatialState = {
      step: 'ROOM_VIEW',
      floorId: 'floor-03',
      unitId: 'unit-0302',
      roomId: 'kitchen-dining',
      style: 'modern-luxury',
      furnished: true,
      jumpedDirectly: false,
    };

    const minimalist = spatialReducer(roomState, {
      type: 'SET_ROOM_STYLE',
      style: 'minimalist',
    });
    expect(minimalist).toMatchObject({ step: 'ROOM_VIEW', style: 'minimalist', furnished: true });

    const empty = spatialReducer(minimalist, { type: 'TOGGLE_FURNISHED' });
    expect(empty).toMatchObject({ step: 'ROOM_VIEW', style: 'minimalist', furnished: false });

    const refurnished = spatialReducer(empty, { type: 'SET_FURNISHED', furnished: true });
    expect(refurnished).toMatchObject({ step: 'ROOM_VIEW', furnished: true });
  });

  it('updates hover targets only in matching steps without mutating stage', () => {
    const hoveredTower = spatialReducer(INITIAL_SPATIAL_STATE, {
      type: 'HOVER_FLOOR',
      floorId: 'floor-07',
    });
    expect(hoveredTower).toEqual({ step: 'TOWER', hoveredFloorId: 'floor-07' });

    const ignoredUnitHover = spatialReducer(hoveredTower, {
      type: 'HOVER_UNIT',
      unitId: 'unit-0301',
    });
    expect(ignoredUnitHover).toBe(hoveredTower);
  });

  it('blocks SELECT_ROOM from TOWER or FLOOR_PLATE', () => {
    const floorState: SpatialState = {
      step: 'FLOOR_PLATE',
      floorId: 'floor-01',
      hoveredUnitId: null,
    };
    expect(spatialReducer(INITIAL_SPATIAL_STATE, { type: 'SELECT_ROOM', roomId: 'living-bosphorus' })).toBe(
      INITIAL_SPATIAL_STATE,
    );
    expect(spatialReducer(floorState, { type: 'SELECT_ROOM', roomId: 'living-bosphorus' })).toBe(
      floorState,
    );
  });

  it('resets directly to TOWER via RESET_TO_TOWER', () => {
    const roomState: SpatialState = {
      step: 'ROOM_VIEW',
      floorId: 'floor-07',
      unitId: 'unit-0701',
      roomId: 'living-bosphorus',
      style: 'japandi',
      furnished: false,
      jumpedDirectly: true,
    };
    expect(spatialReducer(roomState, { type: 'RESET_TO_TOWER' })).toEqual(INITIAL_SPATIAL_STATE);
  });
});
