import { useMemo } from 'react';
import { t } from '../../domain/i18n/dictionary';
import { interpolate, resolveText } from '../../domain/i18n/resolveText';
import type { LocaleCode, ProjectManifestV1 } from '../../domain/schema/manifest.schema';
import type { StageOriginPercent } from '../motion/useStageChoreography';
import { InteractivePolygon } from './InteractivePolygon';
import { UnifiedSvgStage } from './UnifiedSvgStage';

export interface TowerStageProps {
  readonly manifest: ProjectManifestV1;
  readonly locale: LocaleCode;
  readonly hoveredFloorId: string | null;
  readonly activeFloorId?: string | null;
  readonly isTransitioning?: boolean;
  readonly onHoverFloor: (floorId: string | null) => void;
  readonly onActiveFloorChange?: (floorId: string) => void;
  readonly onSelectFloor: (floorId: string) => void;
  readonly onPolygonClickCentroid?: (origin: StageOriginPercent) => void;
}

export function TowerStage({
  manifest,
  locale,
  hoveredFloorId,
  activeFloorId = null,
  isTransitioning = false,
  onHoverFloor,
  onActiveFloorChange,
  onSelectFloor,
  onPolygonClickCentroid,
}: TowerStageProps) {
  const floorUnitCounts = useMemo(() => {
    const counts = new Map<string, { total: number; available: number }>();
    for (const unit of manifest.units) {
      const current = counts.get(unit.floorId) ?? { total: 0, available: 0 };
      counts.set(unit.floorId, {
        total: current.total + 1,
        available: current.available + (unit.status === 'available' ? 1 : 0),
      });
    }
    return counts;
  }, [manifest.units]);

  const focusedFloorId = hoveredFloorId ?? activeFloorId;
  const focusedHotspot = useMemo(
    () =>
      focusedFloorId
        ? manifest.exteriorStage.floorHotspots.find((h) => h.floorId === focusedFloorId)
        : undefined,
    [manifest.exteriorStage.floorHotspots, focusedFloorId],
  );

  // Subtle Champagne Brass elevation hairline leader (`— N`) anchored to right facade edge
  const elevationLeader = focusedHotspot ? (
    <g
      aria-hidden="true"
      pointerEvents="none"
      data-testid="tower-elevation-leader"
      style={{
        opacity: isTransitioning ? 0 : 1,
        transition: 'opacity 110ms ease-out',
      }}
    >
      <circle
        cx={1178}
        cy={focusedHotspot.safeZoneBadgeAnchor[1]}
        r={3.5}
        fill="#C5A880"
      />
      <line
        x1={1182}
        y1={focusedHotspot.safeZoneBadgeAnchor[1]}
        x2={1232}
        y2={focusedHotspot.safeZoneBadgeAnchor[1]}
        stroke="#C5A880"
        strokeWidth={1.25}
        strokeOpacity={0.85}
        vectorEffect="non-scaling-stroke"
      />
      <rect
        x={1232}
        y={focusedHotspot.safeZoneBadgeAnchor[1] - 14}
        width={42}
        height={28}
        rx={2}
        fill="rgba(18, 18, 17, 0.78)"
        stroke="rgba(197, 168, 128, 0.48)"
        strokeWidth={1}
      />
      <text
        x={1253}
        y={focusedHotspot.safeZoneBadgeAnchor[1] + 5}
        textAnchor="middle"
        fill="#F5F2EB"
        fontFamily="var(--font-display)"
        fontSize="16"
        fontWeight="600"
        letterSpacing="0.04em"
      >
        {String(focusedHotspot.floorNumber).padStart(2, '0')}
      </text>
    </g>
  ) : null;

  return (
    <UnifiedSvgStage
      stageKey="tower"
      image={manifest.exteriorStage.image}
      ambientVideo={manifest.exteriorStage.ambientVideo}
      preserveAspectRatio={manifest.exteriorStage.preserveAspectRatio}
      adaptiveTowerFraming
      locale={locale}
      ariaLabel={t(locale, 'stepTowerTitle')}
      onPolygonClickCentroid={onPolygonClickCentroid}
      svgOverlayExtra={elevationLeader}
      defs={
        <linearGradient id="vespera-2700k-band" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#C5A880" stopOpacity="0.16" />
          <stop offset="50%" stopColor="#E6CFA8" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#C5A880" stopOpacity="0.14" />
        </linearGradient>
      }
    >
      {manifest.exteriorStage.floorHotspots.map((hotspot) => {
        const floor = manifest.floors.find((f) => f.id === hotspot.floorId);
        const counts = floorUnitCounts.get(hotspot.floorId) ?? { total: 0, available: 0 };
        const floorLabel = floor ? resolveText(floor.label, locale) : hotspot.floorId;
        const collectionLabel = floor ? resolveText(floor.collection, locale) : '';
        const unitCountText = `${counts.total} ${t(locale, 'inventoryCountSuffix')}`;
        const isHovered = hoveredFloorId === hotspot.floorId;
        const isSelected = activeFloorId === hotspot.floorId;

        return (
          <InteractivePolygon
            key={hotspot.floorId}
            points={hotspot.polygon}
            ariaLabel={interpolate(t(locale, 'ariaSelectFloor'), {
              floor: resolveText(hotspot.label, locale),
            })}
            isHovered={isHovered}
            isSelected={isSelected}
            dimmed={Boolean(focusedFloorId && focusedFloorId !== hotspot.floorId)}
            hideBadge={isTransitioning}
            fillHoverColor="url(#vespera-2700k-band)"
            fillRestColor="rgba(197, 168, 128, 0.01)"
            strokeColor="#C5A880"
            strokeRestColor="rgba(245, 242, 235, 0.06)"
            anchor={hotspot.safeZoneBadgeAnchor}
            badgeTitle={`${floorLabel} · ${collectionLabel}`}
            badgeSubtitle={`${unitCountText} · ${counts.available} ${t(locale, 'availableCountLabel')}`}
            onHoverChange={(hovered) => {
              onHoverFloor(hovered ? hotspot.floorId : null);
              if (hovered) {
                onActiveFloorChange?.(hotspot.floorId);
              }
            }}
            onActivate={() => onSelectFloor(hotspot.floorId)}
            testId={`floor-hotspot-${hotspot.floorId}`}
          />
        );
      })}
    </UnifiedSvgStage>
  );
}
