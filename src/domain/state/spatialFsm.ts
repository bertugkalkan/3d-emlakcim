import type { RoomStyleId } from '../schema/manifest.schema';

export type SpatialStep = 'TOWER' | 'FLOOR_PLATE' | 'APARTMENT_3D' | 'ROOM_VIEW';

export type SpatialState =
  | {
      readonly step: 'TOWER';
      readonly hoveredFloorId: string | null;
    }
  | {
      readonly step: 'FLOOR_PLATE';
      readonly floorId: string;
      readonly hoveredUnitId: string | null;
    }
  | {
      readonly step: 'APARTMENT_3D';
      readonly floorId: string;
      readonly unitId: string;
      readonly hoveredRoomId: string | null;
      readonly jumpedDirectly: boolean;
    }
  | {
      readonly step: 'ROOM_VIEW';
      readonly floorId: string;
      readonly unitId: string;
      readonly roomId: string;
      readonly style: RoomStyleId;
      readonly furnished: boolean;
      readonly jumpedDirectly: boolean;
    };

export type SpatialAction =
  | { readonly type: 'RESET_TO_TOWER' }
  | { readonly type: 'HOVER_FLOOR'; readonly floorId: string | null }
  | { readonly type: 'SELECT_FLOOR'; readonly floorId: string }
  | { readonly type: 'HOVER_UNIT'; readonly unitId: string | null }
  | { readonly type: 'SELECT_UNIT'; readonly floorId: string; readonly unitId: string }
  | { readonly type: 'DIRECT_JUMP_TO_UNIT'; readonly floorId: string; readonly unitId: string }
  | { readonly type: 'HOVER_ROOM'; readonly roomId: string | null }
  | {
      readonly type: 'SELECT_ROOM';
      readonly roomId: string;
      readonly style?: RoomStyleId;
      readonly furnished?: boolean;
    }
  | { readonly type: 'SET_ROOM_STYLE'; readonly style: RoomStyleId }
  | { readonly type: 'SET_FURNISHED'; readonly furnished: boolean }
  | { readonly type: 'TOGGLE_FURNISHED' }
  | { readonly type: 'GO_BACK' }
  | { readonly type: 'SYNC_FROM_URL'; readonly state: SpatialState };

export const INITIAL_SPATIAL_STATE: SpatialState = {
  step: 'TOWER',
  hoveredFloorId: null,
};

/**
 * Hierarchical unwind across the 4-stage spine.
 * Even when a user arrived via Direct-Jump (`jumpedDirectly: true`),
 * backing out always unwinds deterministically:
 * ROOM_VIEW -> APARTMENT_3D -> FLOOR_PLATE -> TOWER.
 */
export function goBack(state: SpatialState): SpatialState {
  switch (state.step) {
    case 'ROOM_VIEW':
      return {
        step: 'APARTMENT_3D',
        floorId: state.floorId,
        unitId: state.unitId,
        hoveredRoomId: null,
        jumpedDirectly: state.jumpedDirectly,
      };
    case 'APARTMENT_3D':
      return {
        step: 'FLOOR_PLATE',
        floorId: state.floorId,
        hoveredUnitId: null,
      };
    case 'FLOOR_PLATE':
      return INITIAL_SPATIAL_STATE;
    case 'TOWER':
      return state;
  }
}

export function spatialReducer(state: SpatialState, action: SpatialAction): SpatialState {
  switch (action.type) {
    case 'RESET_TO_TOWER':
      return INITIAL_SPATIAL_STATE;

    case 'HOVER_FLOOR':
      if (state.step !== 'TOWER') return state;
      if (state.hoveredFloorId === action.floorId) return state;
      return { ...state, hoveredFloorId: action.floorId };

    case 'SELECT_FLOOR':
      return {
        step: 'FLOOR_PLATE',
        floorId: action.floorId,
        hoveredUnitId: null,
      };

    case 'HOVER_UNIT':
      if (state.step !== 'FLOOR_PLATE') return state;
      if (state.hoveredUnitId === action.unitId) return state;
      return { ...state, hoveredUnitId: action.unitId };

    case 'SELECT_UNIT':
      return {
        step: 'APARTMENT_3D',
        floorId: action.floorId,
        unitId: action.unitId,
        hoveredRoomId: null,
        jumpedDirectly: false,
      };

    case 'DIRECT_JUMP_TO_UNIT':
      return {
        step: 'APARTMENT_3D',
        floorId: action.floorId,
        unitId: action.unitId,
        hoveredRoomId: null,
        jumpedDirectly: true,
      };

    case 'HOVER_ROOM':
      if (state.step !== 'APARTMENT_3D') return state;
      if (state.hoveredRoomId === action.roomId) return state;
      return { ...state, hoveredRoomId: action.roomId };

    case 'SELECT_ROOM':
      if (state.step !== 'APARTMENT_3D' && state.step !== 'ROOM_VIEW') return state;
      return {
        step: 'ROOM_VIEW',
        floorId: state.floorId,
        unitId: state.unitId,
        roomId: action.roomId,
        style: action.style ?? (state.step === 'ROOM_VIEW' ? state.style : 'modern-luxury'),
        furnished: action.furnished ?? (state.step === 'ROOM_VIEW' ? state.furnished : true),
        jumpedDirectly: state.jumpedDirectly,
      };

    case 'SET_ROOM_STYLE':
      if (state.step !== 'ROOM_VIEW') return state;
      if (state.style === action.style) return state;
      return { ...state, style: action.style };

    case 'SET_FURNISHED':
      if (state.step !== 'ROOM_VIEW') return state;
      if (state.furnished === action.furnished) return state;
      return { ...state, furnished: action.furnished };

    case 'TOGGLE_FURNISHED':
      if (state.step !== 'ROOM_VIEW') return state;
      return { ...state, furnished: !state.furnished };

    case 'GO_BACK':
      return goBack(state);

    case 'SYNC_FROM_URL':
      return action.state;
  }
}

export function getStepIndex(step: SpatialStep): 1 | 2 | 3 | 4 {
  switch (step) {
    case 'TOWER':
      return 1;
    case 'FLOOR_PLATE':
      return 2;
    case 'APARTMENT_3D':
      return 3;
    case 'ROOM_VIEW':
      return 4;
  }
}
