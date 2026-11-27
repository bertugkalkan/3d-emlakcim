import { useMemo } from 'react';
import { formatArea, type AreaUnit } from '../../domain/formatting/unitCurrency';
import { t } from '../../domain/i18n/dictionary';
import { interpolate, resolveText } from '../../domain/i18n/resolveText';
import type {
  LocaleCode,
  ProjectManifestV1,
  RoomStyleId,
} from '../../domain/schema/manifest.schema';
import type { StageOriginPercent } from '../motion/useStageChoreography';
import { InteractivePolygon } from './InteractivePolygon';
import { getStageCropViewBox } from './stageUtils';
import { UnifiedSvgStage } from './UnifiedSvgStage';

export interface ApartmentIsoStageProps {
  readonly manifest: ProjectManifestV1;
  readonly unitId: string;
  readonly locale: LocaleCode;
  readonly areaUnit: AreaUnit;
  readonly hoveredRoomId: string | null;
  readonly isTransitioning?: boolean;
  readonly onHoverRoom: (roomId: string | null) => void;
  readonly onSelectRoom: (roomId: string, style?: RoomStyleId, furnished?: boolean) => void;
  readonly onPolygonClickCentroid?: (origin: StageOriginPercent) => void;
}

export function ApartmentIsoStage({
  manifest,
  unitId,
  locale,
  areaUnit,
  hoveredRoomId,
  isTransitioning = false,
  onHoverRoom,
  onSelectRoom,
  onPolygonClickCentroid,
}: ApartmentIsoStageProps) {
  const unit = manifest.units.find((u) => u.id === unitId);
  const template = unit ? manifest.unitTemplates[unit.templateId] : undefined;

  const visibleRooms = useMemo(() => {
    if (!unit || !template) return [];
    const allowedIds = new Set(unit.roomIds);
    return template.roomHotspots.filter((r) => allowedIds.has(r.roomId));
  }, [unit, template]);

  if (!unit || !template) {
    return null;
  }

  return (
    <UnifiedSvgStage
      stageKey={`unit-${unit.id}`}
      image={template.image}
      preserveAspectRatio={template.preserveAspectRatio}
      cropViewBox={getStageCropViewBox(template.id)}
      enableZoomPan
      locale={locale}
      ariaLabel={t(locale, 'stepApartment3dTitle')}
      onPolygonClickCentroid={onPolygonClickCentroid}
    >
      {visibleRooms.map((hotspot) => {
        const roomLabel = resolveText(hotspot.label, locale);
        const areaText = formatArea(hotspot.areaSqm, areaUnit, locale);
        const gallery = manifest.roomGalleries[hotspot.roomId];

        return (
          <InteractivePolygon
            key={hotspot.roomId}
            points={hotspot.polygon}
            ariaLabel={interpolate(t(locale, 'ariaSelectRoom'), {
              room: `${roomLabel} (${areaText})`,
            })}
            isHovered={hoveredRoomId === hotspot.roomId}
            dimmed={Boolean(hoveredRoomId && hoveredRoomId !== hotspot.roomId)}
            hideBadge={isTransitioning}
            strokeColor="#C5A880"
            fillHoverColor="rgba(197, 168, 128, 0.24)"
            fillRestColor="rgba(197, 168, 128, 0.04)"
            anchor={hotspot.pinAnchor}
            badgeTitle={roomLabel}
            badgeSubtitle={`${areaText} · ${t(locale, 'walkInside')}`}
            showBadgeAtRest
            onHoverChange={(hovered) => onHoverRoom(hovered ? hotspot.roomId : null)}
            onActivate={() =>
              onSelectRoom(hotspot.roomId, gallery?.defaultStyle ?? 'modern-luxury', true)
            }
            testId={`room-hotspot-${hotspot.roomId}`}
          />
        );
      })}
    </UnifiedSvgStage>
  );
}
