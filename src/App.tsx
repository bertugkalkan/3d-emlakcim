import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInventoryFilter } from './application/useInventoryFilter';
import { usePreferences } from './application/usePreferences';
import { useProjectManifest } from './application/useProjectManifest';
import { useSpatialNavigation } from './application/useSpatialNavigation';
import { t } from './domain/i18n/dictionary';
import {
  COORDINATE_SPACE,
  type PortalDirection,
  type RoomStyleId,
} from './domain/schema/manifest.schema';
import { getStepIndex } from './domain/state/spatialFsm';
import { StaticJsonProjectRepository } from './infrastructure/repositories/staticJsonProjectRepository';
import { ContextInfoCard } from './presentation/chrome/ContextInfoCard';
import { InventoryDrawer } from './presentation/chrome/InventoryDrawer';
import { MobileQuickStrip } from './presentation/chrome/MobileQuickStrip';
import { ProjectDossierModal, type DossierTab } from './presentation/chrome/ProjectDossierModal';
import { RoomStyleToolbar } from './presentation/chrome/RoomStyleToolbar';
import { TopEditorialBar } from './presentation/chrome/TopEditorialBar';
import { TowerEditorialPlaque } from './presentation/chrome/TowerEditorialPlaque';
import { TowerFloorSelectorCard } from './presentation/chrome/TowerFloorSelectorCard';
import {
  DRILL_IN_MS,
  PULL_OUT_MS,
  REDUCED_FADE_MS,
  STAGE_EASE,
  msToSec,
  type RoomGlideDirection,
} from './presentation/motion/motionTokens';
import { SpecularTransitionVeil } from './presentation/motion/SpecularTransitionVeil';
import {
  useStageChoreography,
  type StageOriginPercent,
  type StageTransitionMeta,
} from './presentation/motion/useStageChoreography';
import { ApartmentIsoStage } from './presentation/stage/ApartmentIsoStage';
import { DoubleBufferedRoomViewer } from './presentation/stage/DoubleBufferedRoomViewer';
import { FloorPlateStage } from './presentation/stage/FloorPlateStage';
import { TowerStage } from './presentation/stage/TowerStage';

interface StageMotionCustom {
  readonly meta: StageTransitionMeta;
  readonly reduced: boolean;
}

const STAGE_VARIANTS: Variants = {
  initial: ({ meta, reduced }: StageMotionCustom) => {
    if (reduced || meta.mode === 'instant') {
      return { opacity: 0, scale: 1 };
    }
    if (meta.mode === 'pull-out') {
      return { opacity: 0, scale: 1.09 };
    }
    return { opacity: 0, scale: 0.94 };
  },
  animate: ({ meta, reduced }: StageMotionCustom) => ({
    opacity: 1,
    scale: 1,
    transition: {
      duration: msToSec(
        reduced
          ? REDUCED_FADE_MS
          : meta.mode === 'pull-out'
            ? PULL_OUT_MS
            : DRILL_IN_MS,
      ),
      delay: reduced || meta.mode === 'instant' ? 0 : meta.mode === 'drill-in' ? 0.05 : 0.02,
      ease: STAGE_EASE,
    },
  }),
  exit: ({ meta, reduced }: StageMotionCustom) => {
    if (reduced) {
      return {
        opacity: 0,
        scale: 1,
        transition: { duration: msToSec(REDUCED_FADE_MS), ease: STAGE_EASE },
      };
    }
    if (meta.mode === 'pull-out') {
      return {
        opacity: 0,
        scale: 0.93,
        transition: { duration: msToSec(280), ease: STAGE_EASE },
      };
    }
    return {
      opacity: 0,
      scale: 1.14,
      transition: { duration: msToSec(340), ease: STAGE_EASE },
    };
  },
};

function AppShell() {
  const repository = useMemo(() => new StaticJsonProjectRepository('/data'), []);
  const { manifest, isLoading, error, reload } = useProjectManifest(
    'vespera-bosphorus',
    repository,
  );
  const prefs = usePreferences();
  const nav = useSpatialNavigation(manifest);
  const inventory = useInventoryFilter(manifest);
  const choreography = useStageChoreography();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [dossierTab, setDossierTab] = useState<DossierTab | null>(null);
  const [activeTowerFloorId, setActiveTowerFloorId] = useState<string>('');
  const [roomGlideDirection, setRoomGlideDirection] = useState<RoomGlideDirection>('neutral');

  const inventoryTriggerRef = useRef<HTMLButtonElement>(null);
  const pendingOriginRef = useRef<StageOriginPercent | undefined>(undefined);

  // Initialize active tower selector floor to the highest floor once manifest loads
  useEffect(() => {
    if (!manifest || manifest.floors.length === 0) return;
    setActiveTowerFloorId((prev) => {
      if (prev && manifest.floors.some((f) => f.id === prev)) {
        return prev;
      }
      const highest = [...manifest.floors].sort((a, b) => b.number - a.number)[0];
      return highest?.id ?? manifest.floors[0]!.id;
    });
  }, [manifest]);

  const openInventory = useCallback(() => {
    setDossierTab(null);
    setIsInventoryOpen(true);
  }, []);
  const closeInventory = useCallback(() => setIsInventoryOpen(false), []);
  const openDossier = useCallback((tab: DossierTab) => {
    setIsInventoryOpen(false);
    setDossierTab(tab);
  }, []);
  const closeDossier = useCallback(() => setDossierTab(null), []);

  const handleRecordOrigin = useCallback((origin: StageOriginPercent) => {
    pendingOriginRef.current = origin;
  }, []);

  const consumeOrigin = useCallback((fallback?: StageOriginPercent): StageOriginPercent => {
    const captured = pendingOriginRef.current;
    pendingOriginRef.current = undefined;
    return captured ?? fallback ?? { x: 50, y: 50 };
  }, []);

  const resolveFloorAnchorOrigin = useCallback(
    (floorId: string): StageOriginPercent => {
      const hotspot = manifest?.exteriorStage.floorHotspots.find((h) => h.floorId === floorId);
      if (!hotspot) return { x: 50, y: 50 };
      return {
        x: (hotspot.safeZoneBadgeAnchor[0] / COORDINATE_SPACE.width) * 100,
        y: (hotspot.safeZoneBadgeAnchor[1] / COORDINATE_SPACE.height) * 100,
      };
    },
    [manifest],
  );

  const handleSelectFloor = useCallback(
    (floorId: string) => {
      setActiveTowerFloorId(floorId);
      const currentIdx = getStepIndex(nav.state.step);
      if (currentIdx > 2) {
        choreography.beginPullOut();
      } else {
        choreography.beginDrillIn(consumeOrigin(resolveFloorAnchorOrigin(floorId)));
      }
      nav.selectFloor(floorId);
    },
    [nav, choreography, consumeOrigin, resolveFloorAnchorOrigin],
  );

  const handleSelectUnit = useCallback(
    (floorId: string, unitId: string) => {
      const currentIdx = getStepIndex(nav.state.step);
      if (currentIdx > 3) {
        choreography.beginPullOut();
      } else {
        choreography.beginDrillIn(consumeOrigin());
      }
      nav.selectUnit(floorId, unitId);
    },
    [nav, choreography, consumeOrigin],
  );

  const handleDirectJumpToUnit = useCallback(
    (floorId: string, unitId: string) => {
      setActiveTowerFloorId(floorId);
      pendingOriginRef.current = undefined;
      choreography.beginDrillIn({ x: 50, y: 50 });
      nav.directJumpToUnit(floorId, unitId);
    },
    [nav, choreography],
  );

  const handleSelectRoom = useCallback(
    (roomId: string, style?: RoomStyleId, furnished?: boolean) => {
      if (nav.state.step === 'ROOM_VIEW') {
        setRoomGlideDirection('neutral');
        choreography.beginRoomGlide(undefined, { x: 50, y: 50 });
      } else {
        setRoomGlideDirection('neutral');
        choreography.beginDrillIn(consumeOrigin());
      }
      nav.selectRoom(roomId, style, furnished);
    },
    [nav, choreography, consumeOrigin],
  );

  const handleNavigateRoomPortal = useCallback(
    (targetRoomId: string, direction: PortalDirection, origin: StageOriginPercent) => {
      setRoomGlideDirection(direction);
      choreography.beginRoomGlide(direction, origin);
      nav.selectRoom(targetRoomId);
    },
    [nav, choreography],
  );

  const handleGoBack = useCallback(() => {
    if (nav.state.step === 'TOWER') return;
    pendingOriginRef.current = undefined;
    choreography.beginPullOut();
    nav.goBack();
  }, [nav, choreography]);

  const handleResetToTower = useCallback(() => {
    if (nav.state.step === 'TOWER') return;
    pendingOriginRef.current = undefined;
    choreography.beginResetToTower();
    nav.resetToTower();
  }, [nav, choreography]);

  const stageKey = useMemo(() => {
    switch (nav.state.step) {
      case 'TOWER':
        return 'stage-tower';
      case 'FLOOR_PLATE':
        return `stage-floor-${nav.state.floorId}`;
      case 'APARTMENT_3D':
        return `stage-unit-${nav.state.unitId}`;
      case 'ROOM_VIEW':
        // Keep constant across room-to-room glides so DoubleBufferedRoomViewer stays mounted
        return 'stage-room';
    }
  }, [nav.state]);

  const isTowerStage = nav.state.step === 'TOWER';
  const isRoomStage = nav.state.step === 'ROOM_VIEW';
  const stageMotionCustom: StageMotionCustom = {
    meta: choreography.meta,
    reduced: prefersReducedMotion,
  };
  const stageTransformOrigin = `${choreography.meta.origin.x}% ${choreography.meta.origin.y}%`;

  const resolvedActiveTowerFloorId =
    activeTowerFloorId || manifest?.floors[manifest.floors.length - 1]?.id || '';

  const handleEnterActiveFloor = useCallback(() => {
    if (resolvedActiveTowerFloorId) {
      handleSelectFloor(resolvedActiveTowerFloorId);
    }
  }, [resolvedActiveTowerFloorId, handleSelectFloor]);

  const handleSliderFloorChange = useCallback(
    (floorId: string) => {
      // Clear any stale facade hover highlight when user scrubs the slider
      nav.hoverFloor(null);
      setActiveTowerFloorId(floorId);
    },
    [nav],
  );

  return (
    <div
      className={`relative flex min-h-dvh flex-col bg-[var(--bg-studio)] text-[var(--text-primary)] ${
        isTowerStage ? 'lg:h-dvh lg:overflow-hidden' : 'md:h-dvh md:overflow-hidden'
      }`}
      aria-label={t(prefs.locale, 'appLandmarkLabel')}
    >
      <div
        inert={isInventoryOpen || dossierTab !== null ? true : undefined}
        className={`relative flex min-h-dvh flex-1 flex-col ${
          isTowerStage
            ? 'lg:h-full lg:min-h-0 lg:overflow-hidden'
            : 'md:h-full md:min-h-0 md:overflow-hidden'
        }`}
      >
        <a
          href="#main-stage"
          className="visually-hidden fixed top-3 left-3 z-50 border border-[var(--accent-brass)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
        >
          {t(prefs.locale, 'skipToStage')}
        </a>

        <TopEditorialBar
          manifest={manifest}
          state={nav.state}
          locale={prefs.locale}
          currency={prefs.currency}
          areaUnit={prefs.areaUnit}
          isInventoryOpen={isInventoryOpen}
          inventoryTriggerRef={inventoryTriggerRef}
          isTransitioning={choreography.isTransitioning}
          activeTowerFloorId={resolvedActiveTowerFloorId}
          activeDossierTab={dossierTab}
          onSetLocale={prefs.setLocale}
          onSetCurrency={prefs.setCurrency}
          onSetAreaUnit={prefs.setAreaUnit}
          onResetToTower={handleResetToTower}
          onGoBack={handleGoBack}
          onSelectFloor={handleSelectFloor}
          onSelectUnit={handleSelectUnit}
          onOpenInventory={openInventory}
          onEnterActiveFloor={handleEnterActiveFloor}
          onOpenDossier={openDossier}
        />

        <main
          id="main-stage"
          tabIndex={-1}
          aria-label={t(prefs.locale, 'ariaStageRegion')}
          className="relative flex flex-1 flex-col md:min-h-0 md:overflow-hidden"
        >
          {isLoading && (
            <div className="flex flex-1 items-center justify-center p-8 text-sm text-[var(--text-secondary)]">
              {t(prefs.locale, 'loadingManifest')}
            </div>
          )}

          {error && (
            <div className="flex flex-1 items-center justify-center p-6">
              <div
                role="alert"
                className="max-w-md border border-[var(--status-reserved)] bg-[var(--bg-elevated)] p-6"
              >
                <p className="font-display text-xl text-[var(--text-primary)]">
                  {t(prefs.locale, 'manifestErrorTitle')}
                </p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{error.message}</p>
                <button
                  type="button"
                  onClick={reload}
                  className="mt-4 min-h-11 border border-[var(--accent-brass)] px-4 py-2 text-xs uppercase tracking-widest text-[var(--accent-brass)] hover:bg-[var(--accent-brass-fill)] interactive-surface cursor-pointer"
                >
                  {t(prefs.locale, 'retryButton')}
                </button>
              </div>
            </div>
          )}

          {manifest && (
            <div
              className={`relative flex w-full flex-1 flex-col bg-[var(--bg-studio)] ${
                isTowerStage
                  ? 'lg:block lg:min-h-0 lg:overflow-hidden'
                  : 'md:block md:min-h-0 md:overflow-hidden'
              }`}
            >
              {/* Interactive Stage Viewport with Centroid-Anchored Zoom Choreography */}
              <div
                className={`relative w-full overflow-hidden bg-[var(--bg-studio)] ${
                  isTowerStage
                    ? 'h-[48dvh] min-h-[400px] md:h-[58dvh] md:min-h-[540px] lg:h-full lg:min-h-0'
                    : isRoomStage
                      ? 'h-[64dvh] min-h-[400px] sm:h-[66dvh] md:h-full md:min-h-0'
                      : 'h-[48dvh] min-h-[300px] sm:h-[54dvh] md:h-full md:min-h-0 lg:pt-[56px]'
                }`}
              >
                <AnimatePresence mode="popLayout" custom={stageMotionCustom} initial={false}>
                  <motion.div
                    key={stageKey}
                    custom={stageMotionCustom}
                    variants={STAGE_VARIANTS}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    style={{
                      transformOrigin: stageTransformOrigin,
                      willChange: choreography.isTransitioning ? 'transform, opacity' : 'auto',
                    }}
                    className="h-full w-full"
                  >
                    {nav.state.step === 'TOWER' && (
                      <TowerStage
                        manifest={manifest}
                        locale={prefs.locale}
                        hoveredFloorId={nav.state.hoveredFloorId}
                        activeFloorId={resolvedActiveTowerFloorId}
                        isTransitioning={choreography.isTransitioning}
                        onHoverFloor={nav.hoverFloor}
                        onActiveFloorChange={setActiveTowerFloorId}
                        onSelectFloor={handleSelectFloor}
                        onPolygonClickCentroid={handleRecordOrigin}
                      />
                    )}

                    {nav.state.step === 'FLOOR_PLATE' && (
                      <FloorPlateStage
                        manifest={manifest}
                        floorId={nav.state.floorId}
                        locale={prefs.locale}
                        currency={prefs.currency}
                        areaUnit={prefs.areaUnit}
                        hoveredUnitId={nav.state.hoveredUnitId}
                        isTransitioning={choreography.isTransitioning}
                        onHoverUnit={nav.hoverUnit}
                        onSelectUnit={handleSelectUnit}
                        onPolygonClickCentroid={handleRecordOrigin}
                      />
                    )}

                    {nav.state.step === 'APARTMENT_3D' && (
                      <ApartmentIsoStage
                        manifest={manifest}
                        unitId={nav.state.unitId}
                        locale={prefs.locale}
                        areaUnit={prefs.areaUnit}
                        hoveredRoomId={nav.state.hoveredRoomId}
                        isTransitioning={choreography.isTransitioning}
                        onHoverRoom={nav.hoverRoom}
                        onSelectRoom={handleSelectRoom}
                        onPolygonClickCentroid={handleRecordOrigin}
                      />
                    )}

                    {nav.state.step === 'ROOM_VIEW' && (
                      <DoubleBufferedRoomViewer
                        manifest={manifest}
                        unitId={nav.state.unitId}
                        roomId={nav.state.roomId}
                        style={nav.state.style}
                        furnished={nav.state.furnished}
                        locale={prefs.locale}
                        glideDirection={roomGlideDirection}
                        isStageTransitioning={choreography.isTransitioning}
                        onNavigateRoom={handleNavigateRoomPortal}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Stage-to-stage 2700K Specular Cross-Dissolve Veil */}
                {choreography.meta.mode !== 'room-glide' && (
                  <SpecularTransitionVeil
                    triggerSeq={choreography.veilTrigger.seq}
                    origin={choreography.veilTrigger.origin}
                    peakOpacity={choreography.veilTrigger.peakOpacity}
                    durationMs={choreography.veilTrigger.durationMs}
                  />
                )}
              </div>

              {/* TOWER Stage Editorial Plaque (Left Bottom on Desktop, Compact Strip above Floor Selector on Mobile) */}
              {nav.state.step === 'TOWER' && (
                <TowerEditorialPlaque
                  manifest={manifest}
                  locale={prefs.locale}
                  isTransitioning={choreography.isTransitioning}
                  onOpenInventory={openInventory}
                  onOpenDossier={openDossier}
                />
              )}

              {/* TOWER Stage Floating Glass Floor Selector (Right Sky on lg+, Compact Strip on Mobile & Portrait Tablet) */}
              {nav.state.step === 'TOWER' && resolvedActiveTowerFloorId && (
                <TowerFloorSelectorCard
                  manifest={manifest}
                  activeFloorId={resolvedActiveTowerFloorId}
                  locale={prefs.locale}
                  currency={prefs.currency}
                  areaUnit={prefs.areaUnit}
                  isTransitioning={choreography.isTransitioning}
                  onActiveFloorChange={handleSliderFloorChange}
                  onEnterFloor={handleSelectFloor}
                />
              )}

              {/* Mobile Quick Strip for FLOOR_PLATE & APARTMENT_3D */}
              {(nav.state.step === 'FLOOR_PLATE' || nav.state.step === 'APARTMENT_3D') && (
                <MobileQuickStrip
                  manifest={manifest}
                  state={nav.state}
                  locale={prefs.locale}
                  areaUnit={prefs.areaUnit}
                  onHoverFloor={nav.hoverFloor}
                  onSelectFloor={handleSelectFloor}
                  onHoverUnit={nav.hoverUnit}
                  onSelectUnit={handleSelectUnit}
                  onHoverRoom={nav.hoverRoom}
                  onSelectRoom={handleSelectRoom}
                />
              )}

              {/* FLOOR_PLATE & APARTMENT_3D Context Card */}
              {(nav.state.step === 'FLOOR_PLATE' || nav.state.step === 'APARTMENT_3D') && (
                <div className="px-3 py-2.5 md:pointer-events-none md:absolute md:bottom-4 md:left-4 md:z-20 md:p-0">
                  <ContextInfoCard
                    manifest={manifest}
                    state={nav.state}
                    locale={prefs.locale}
                    currency={prefs.currency}
                    areaUnit={prefs.areaUnit}
                    isTransitioning={choreography.isTransitioning}
                  />
                </div>
              )}

              {/* ROOM_VIEW Unified Non-Colliding Bottom Editorial Dock (Frameless Caption + Floating Style Rail) */}
              {nav.state.step === 'ROOM_VIEW' && (
                <div className="safe-bottom-pad flex w-full flex-col gap-3 bg-[var(--bg-studio)] px-4 py-3 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:z-20 md:flex-row md:items-end md:justify-between md:gap-4 md:bg-transparent md:px-6 md:pb-5">
                  <ContextInfoCard
                    manifest={manifest}
                    state={nav.state}
                    locale={prefs.locale}
                    currency={prefs.currency}
                    areaUnit={prefs.areaUnit}
                    isTransitioning={choreography.isTransitioning}
                  />
                  <RoomStyleToolbar
                    manifest={manifest}
                    unitId={nav.state.unitId}
                    activeRoomId={nav.state.roomId}
                    activeStyle={nav.state.style}
                    furnished={nav.state.furnished}
                    locale={prefs.locale}
                    isTransitioning={choreography.isTransitioning}
                    onSelectRoom={handleSelectRoom}
                    onSetRoomStyle={nav.setRoomStyle}
                    onSetFurnished={nav.setFurnished}
                  />
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {manifest && (
        <InventoryDrawer
          isOpen={isInventoryOpen}
          manifest={manifest}
          locale={prefs.locale}
          currency={prefs.currency}
          areaUnit={prefs.areaUnit}
          inventory={inventory}
          returnFocusRef={inventoryTriggerRef}
          onClose={closeInventory}
          onDirectJumpToUnit={handleDirectJumpToUnit}
        />
      )}

      {manifest && (
        <ProjectDossierModal
          activeTab={dossierTab}
          manifest={manifest}
          locale={prefs.locale}
          onSelectTab={setDossierTab}
          onClose={closeDossier}
        />
      )}
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppShell />
    </MotionConfig>
  );
}

export default App;
