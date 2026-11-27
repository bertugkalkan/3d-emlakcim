import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ProjectManifestV1,
  ResponsiveImageRef,
  RoomStyleId,
} from '../domain/schema/manifest.schema';
import {
  INITIAL_SPATIAL_STATE,
  spatialReducer,
  type SpatialAction,
  type SpatialState,
} from '../domain/state/spatialFsm';
import {
  buildHistorySteps,
  decodeSearchToSpatialState,
  mergeSpatialSearchParams,
} from '../domain/state/urlCodec';
import { sharedImagePrefetcher } from '../infrastructure/media/imagePrefetcher';
import {
  resolveCurrentViewportImageSrc,
  resolveRoomVariantDisplay,
} from '../presentation/stage/stageUtils';

function resolveGeneratedUrl(ref: ResponsiveImageRef | undefined): string | null {
  if (!ref || ref.isGenerated === false) {
    return null;
  }
  return resolveCurrentViewportImageSrc(ref);
}

function collectPredictivePrefetchUrls(
  state: SpatialState,
  manifest: ProjectManifestV1,
): string[] {
  const urls: string[] = [];
  const pushUrl = (ref: ResponsiveImageRef | undefined) => {
    const url = resolveGeneratedUrl(ref);
    if (url) urls.push(url);
  };

  switch (state.step) {
    case 'TOWER': {
      if (state.hoveredFloorId) {
        const floor = manifest.floors.find((f) => f.id === state.hoveredFloorId);
        const template = floor ? manifest.floorTemplates[floor.templateId] : undefined;
        pushUrl(template?.image);
        return urls;
      }
      const firstFloor = manifest.floors[0];
      const firstTemplate = firstFloor ? manifest.floorTemplates[firstFloor.templateId] : undefined;
      pushUrl(firstTemplate?.image);
      return urls;
    }

    case 'FLOOR_PLATE': {
      if (state.hoveredUnitId) {
        const unit = manifest.units.find((u) => u.id === state.hoveredUnitId);
        const unitTemplate = unit ? manifest.unitTemplates[unit.templateId] : undefined;
        pushUrl(unitTemplate?.image);
        return urls;
      }
      const floorUnits = manifest.units.filter((u) => u.floorId === state.floorId);
      const uniqueTemplateImages = new Set<string>();
      for (const unit of floorUnits) {
        const tpl = manifest.unitTemplates[unit.templateId];
        const url = resolveGeneratedUrl(tpl?.image);
        if (url) uniqueTemplateImages.add(url);
      }
      return Array.from(uniqueTemplateImages).slice(0, 3);
    }

    case 'APARTMENT_3D': {
      const unit = manifest.units.find((u) => u.id === state.unitId);
      if (!unit) return [];
      if (state.hoveredRoomId) {
        const gallery = manifest.roomGalleries[state.hoveredRoomId];
        if (gallery) {
          const preferred = gallery.variants[gallery.defaultStyle];
          pushUrl(preferred.isGenerated === false ? gallery.variants.empty : preferred);
        }
        return urls;
      }
      for (const roomId of unit.roomIds.slice(0, 4)) {
        const gallery = manifest.roomGalleries[roomId];
        if (gallery) {
          const preferred = gallery.variants[gallery.defaultStyle];
          pushUrl(preferred.isGenerated === false ? gallery.variants.empty : preferred);
        }
      }
      return urls;
    }

    case 'ROOM_VIEW': {
      const gallery = manifest.roomGalleries[state.roomId];
      if (!gallery) return [];

      // Prioritize connected spatial portal target rooms (in the user's current style/furnished mode)
      const unit = manifest.units.find((u) => u.id === state.unitId);
      const allowedRoomIds = unit ? new Set(unit.roomIds) : null;
      for (const portal of gallery.portals) {
        if (allowedRoomIds && !allowedRoomIds.has(portal.targetRoomId)) {
          continue;
        }
        const targetGallery = manifest.roomGalleries[portal.targetRoomId];
        if (targetGallery) {
          const resolved = resolveRoomVariantDisplay(targetGallery, state.style, state.furnished);
          pushUrl(resolved.imageRef);
        }
      }

      // Then prefetch alternate styles & empty shell of the active room
      const variants = gallery.variants;
      pushUrl(variants.empty);
      pushUrl(variants['modern-luxury']);
      pushUrl(variants.minimalist);
      pushUrl(variants.japandi);
      return urls;
    }
  }
}

export interface SpatialNavigationApi {
  readonly state: SpatialState;
  readonly hoverFloor: (floorId: string | null) => void;
  readonly selectFloor: (floorId: string) => void;
  readonly hoverUnit: (unitId: string | null) => void;
  readonly selectUnit: (floorId: string, unitId: string) => void;
  readonly directJumpToUnit: (floorId: string, unitId: string) => void;
  readonly hoverRoom: (roomId: string | null) => void;
  readonly selectRoom: (roomId: string, style?: RoomStyleId, furnished?: boolean) => void;
  readonly setRoomStyle: (style: RoomStyleId) => void;
  readonly toggleFurnished: () => void;
  readonly setFurnished: (furnished: boolean) => void;
  readonly goBack: () => void;
  readonly resetToTower: () => void;
}

export function useSpatialNavigation(manifest: ProjectManifestV1 | null): SpatialNavigationApi {
  const [state, setState] = useState<SpatialState>(INITIAL_SPATIAL_STATE);
  const stateRef = useRef<SpatialState>(state);
  stateRef.current = state;

  // Hydrate initial URL state once manifest arrives
  useEffect(() => {
    if (!manifest || typeof window === 'undefined') return;
    const decoded = decodeSearchToSpatialState(window.location.search, manifest);
    stateRef.current = decoded;
    setState(decoded);

    const canonicalSearch = mergeSpatialSearchParams(window.location.search, decoded);
    if (canonicalSearch !== window.location.search) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${canonicalSearch}${window.location.hash}`,
      );
    }
  }, [manifest]);

  // Listen to browser Back/Forward hardware navigation
  useEffect(() => {
    if (!manifest || typeof window === 'undefined') return;

    const handlePopState = () => {
      const next = decodeSearchToSpatialState(window.location.search, manifest);
      stateRef.current = next;
      setState(next);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [manifest]);

  // Predictive 1-step prefetching bounded by adaptive Safari-safe LRU cap
  useEffect(() => {
    if (!manifest) return;
    const urls = collectPredictivePrefetchUrls(state, manifest);
    if (urls.length > 0) {
      void sharedImagePrefetcher.prefetchBatch(urls);
    }
  }, [state, manifest]);

  const dispatch = useCallback((action: SpatialAction) => {
    const prev = stateRef.current;
    const next = spatialReducer(prev, action);
    if (next === prev) return;

    stateRef.current = next;
    setState(next);

    if (typeof window !== 'undefined') {
      const steps = buildHistorySteps(prev, next, action.type, window.location.search);
      for (const step of steps) {
        const nextUrl = `${window.location.pathname}${step.search}${window.location.hash}`;
        if (step.method === 'pushState') {
          window.history.pushState(null, '', nextUrl);
        } else {
          window.history.replaceState(null, '', nextUrl);
        }
      }
    }
  }, []);

  const hoverFloor = useCallback(
    (floorId: string | null) => dispatch({ type: 'HOVER_FLOOR', floorId }),
    [dispatch],
  );
  const selectFloor = useCallback(
    (floorId: string) => dispatch({ type: 'SELECT_FLOOR', floorId }),
    [dispatch],
  );
  const hoverUnit = useCallback(
    (unitId: string | null) => dispatch({ type: 'HOVER_UNIT', unitId }),
    [dispatch],
  );
  const selectUnit = useCallback(
    (floorId: string, unitId: string) => dispatch({ type: 'SELECT_UNIT', floorId, unitId }),
    [dispatch],
  );
  const directJumpToUnit = useCallback(
    (floorId: string, unitId: string) =>
      dispatch({ type: 'DIRECT_JUMP_TO_UNIT', floorId, unitId }),
    [dispatch],
  );
  const hoverRoom = useCallback(
    (roomId: string | null) => dispatch({ type: 'HOVER_ROOM', roomId }),
    [dispatch],
  );
  const selectRoom = useCallback(
    (roomId: string, style?: RoomStyleId, furnished?: boolean) =>
      dispatch({ type: 'SELECT_ROOM', roomId, style, furnished }),
    [dispatch],
  );
  const setRoomStyle = useCallback(
    (style: RoomStyleId) => dispatch({ type: 'SET_ROOM_STYLE', style }),
    [dispatch],
  );
  const toggleFurnished = useCallback(() => dispatch({ type: 'TOGGLE_FURNISHED' }), [dispatch]);
  const setFurnished = useCallback(
    (furnished: boolean) => dispatch({ type: 'SET_FURNISHED', furnished }),
    [dispatch],
  );
  const goBack = useCallback(() => dispatch({ type: 'GO_BACK' }), [dispatch]);
  const resetToTower = useCallback(() => dispatch({ type: 'RESET_TO_TOWER' }), [dispatch]);

  return {
    state,
    hoverFloor,
    selectFloor,
    hoverUnit,
    selectUnit,
    directJumpToUnit,
    hoverRoom,
    selectRoom,
    setRoomStyle,
    toggleFurnished,
    setFurnished,
    goBack,
    resetToTower,
  };
}
