import { RoomStyleIdSchema, type ProjectManifestV1, type RoomStyleId } from '../schema/manifest.schema';
import { INITIAL_SPATIAL_STATE, type SpatialAction, type SpatialState } from './spatialFsm';

const SPATIAL_QUERY_KEYS = ['floor', 'unit', 'room', 'style', 'furnished'] as const;

export function encodeSpatialStateToSearch(state: SpatialState): string {
  const params = new URLSearchParams();

  switch (state.step) {
    case 'TOWER':
      return '';
    case 'FLOOR_PLATE':
      params.set('floor', state.floorId);
      break;
    case 'APARTMENT_3D':
      params.set('floor', state.floorId);
      params.set('unit', state.unitId);
      break;
    case 'ROOM_VIEW':
      params.set('floor', state.floorId);
      params.set('unit', state.unitId);
      params.set('room', state.roomId);
      params.set('style', state.style);
      params.set('furnished', state.furnished ? '1' : '0');
      break;
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

/**
 * Preserves non-spatial query params (e.g. UTM tags) while updating spatial params.
 */
export function mergeSpatialSearchParams(currentSearch: string, state: SpatialState): string {
  const params = new URLSearchParams(currentSearch);
  for (const key of SPATIAL_QUERY_KEYS) {
    params.delete(key);
  }

  const nextParams = new URLSearchParams(encodeSpatialStateToSearch(state));
  nextParams.forEach((value, key) => {
    params.set(key, value);
  });

  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

/**
 * Decodes query parameters into a verified SpatialState using the manifest.
 * Invalid or dangling references safely fall back to the highest valid ancestor state.
 */
export function decodeSearchToSpatialState(
  search: string,
  manifest: ProjectManifestV1,
): SpatialState {
  const params = new URLSearchParams(search);
  const floorId = params.get('floor');
  if (!floorId) {
    return INITIAL_SPATIAL_STATE;
  }

  const floor = manifest.floors.find((f) => f.id === floorId);
  if (!floor) {
    return INITIAL_SPATIAL_STATE;
  }

  const unitId = params.get('unit');
  if (!unitId) {
    return {
      step: 'FLOOR_PLATE',
      floorId: floor.id,
      hoveredUnitId: null,
    };
  }

  const unit = manifest.units.find((u) => u.id === unitId && u.floorId === floor.id);
  if (!unit) {
    return {
      step: 'FLOOR_PLATE',
      floorId: floor.id,
      hoveredUnitId: null,
    };
  }

  const roomId = params.get('room');
  if (!roomId) {
    return {
      step: 'APARTMENT_3D',
      floorId: floor.id,
      unitId: unit.id,
      hoveredRoomId: null,
      jumpedDirectly: false,
    };
  }

  const roomGallery = manifest.roomGalleries[roomId];
  if (!roomGallery || !unit.roomIds.includes(roomId)) {
    return {
      step: 'APARTMENT_3D',
      floorId: floor.id,
      unitId: unit.id,
      hoveredRoomId: null,
      jumpedDirectly: false,
    };
  }

  const rawStyle = params.get('style');
  const parsedStyle = RoomStyleIdSchema.safeParse(rawStyle);
  const style: RoomStyleId = parsedStyle.success ? parsedStyle.data : roomGallery.defaultStyle;

  const rawFurnished = params.get('furnished');
  const furnished = rawFurnished === '0' || rawFurnished === 'false' ? false : true;

  return {
    step: 'ROOM_VIEW',
    floorId: floor.id,
    unitId: unit.id,
    roomId: roomGallery.id,
    style,
    furnished,
    jumpedDirectly: false,
  };
}

/**
 * Determines whether transitioning from `prev` to `next` represents a new
 * spatial navigation entry (`history.pushState`) vs an in-place parameter update
 * (`history.replaceState` for room style or furnished toggle).
 */
export function shouldPushHistory(prev: SpatialState, next: SpatialState): boolean {
  if (prev.step !== next.step) {
    return true;
  }

  switch (next.step) {
    case 'TOWER':
      return false;
    case 'FLOOR_PLATE':
      return prev.step === 'FLOOR_PLATE' && prev.floorId !== next.floorId;
    case 'APARTMENT_3D':
      return (
        prev.step === 'APARTMENT_3D' &&
        (prev.floorId !== next.floorId || prev.unitId !== next.unitId)
      );
    case 'ROOM_VIEW':
      return (
        prev.step === 'ROOM_VIEW' &&
        (prev.floorId !== next.floorId ||
          prev.unitId !== next.unitId ||
          prev.roomId !== next.roomId)
      );
  }
}

/**
 * Returns true if the canonical URL representation actually differs between states.
 * Pure hover changes return false so they never touch History API.
 */
export function didCanonicalUrlChange(prev: SpatialState, next: SpatialState): boolean {
  return encodeSpatialStateToSearch(prev) !== encodeSpatialStateToSearch(next);
}

export interface HistoryMutationStep {
  readonly method: 'pushState' | 'replaceState';
  readonly search: string;
}

/**
 * Plans browser History API updates for a spatial state transition.
 * On `DIRECT_JUMP_TO_UNIT`, when not already on the target floor's FLOOR_PLATE,
 * an intermediate `?floor=...` entry is pushed before `?floor=...&unit=...` so
 * browser hardware Back (`popstate`) unwinds `APARTMENT_3D -> FLOOR_PLATE -> TOWER`.
 */
export function buildHistorySteps(
  prev: SpatialState,
  next: SpatialState,
  actionType: SpatialAction['type'],
  currentSearch: string,
): readonly HistoryMutationStep[] {
  if (!didCanonicalUrlChange(prev, next)) {
    return [];
  }

  if (
    actionType === 'DIRECT_JUMP_TO_UNIT' &&
    next.step === 'APARTMENT_3D' &&
    !(prev.step === 'FLOOR_PLATE' && prev.floorId === next.floorId)
  ) {
    const intermediateFloorState: SpatialState = {
      step: 'FLOOR_PLATE',
      floorId: next.floorId,
      hoveredUnitId: null,
    };
    return [
      {
        method: 'pushState',
        search: mergeSpatialSearchParams(currentSearch, intermediateFloorState),
      },
      {
        method: 'pushState',
        search: mergeSpatialSearchParams(currentSearch, next),
      },
    ];
  }

  return [
    {
      method: shouldPushHistory(prev, next) ? 'pushState' : 'replaceState',
      search: mergeSpatialSearchParams(currentSearch, next),
    },
  ];
}
