import { useMemo } from 'react';
import {
  formatArea,
  formatCurrency,
  type AreaUnit,
  type CurrencyCode,
} from '../../domain/formatting/unitCurrency';
import { getStatusLabel, t } from '../../domain/i18n/dictionary';
import { interpolate } from '../../domain/i18n/resolveText';
import type {
  LocaleCode,
  ProjectManifestV1,
  UnitStatus,
} from '../../domain/schema/manifest.schema';
import type { StageOriginPercent } from '../motion/useStageChoreography';
import { InteractivePolygon } from './InteractivePolygon';
import { getStageCropViewBox } from './stageUtils';
import { UnifiedSvgStage } from './UnifiedSvgStage';

const STATUS_COLOR_MAP: Record<UnitStatus, string> = {
  available: '#6E8F78',
  reserved: '#B58E5C',
  sold: '#6B6862',
};

const STATUS_FILL_MAP: Record<UnitStatus, string> = {
  available: 'rgba(110, 143, 120, 0.24)',
  reserved: 'rgba(181, 142, 92, 0.24)',
  sold: 'rgba(107, 104, 98, 0.24)',
};

export interface FloorPlateStageProps {
  readonly manifest: ProjectManifestV1;
  readonly floorId: string;
  readonly locale: LocaleCode;
  readonly currency: CurrencyCode;
  readonly areaUnit: AreaUnit;
  readonly hoveredUnitId: string | null;
  readonly isTransitioning?: boolean;
  readonly onHoverUnit: (unitId: string | null) => void;
  readonly onSelectUnit: (floorId: string, unitId: string) => void;
  readonly onPolygonClickCentroid?: (origin: StageOriginPercent) => void;
}

export function FloorPlateStage({
  manifest,
  floorId,
  locale,
  currency,
  areaUnit,
  hoveredUnitId,
  isTransitioning = false,
  onHoverUnit,
  onSelectUnit,
  onPolygonClickCentroid,
}: FloorPlateStageProps) {
  const floor = manifest.floors.find((f) => f.id === floorId);
  const template = floor ? manifest.floorTemplates[floor.templateId] : undefined;

  const slotUnitPairs = useMemo(() => {
    if (!template) return [];
    const floorUnits = manifest.units.filter((u) => u.floorId === floorId);
    return template.unitSlots
      .map((slot) => {
        const unit = floorUnits.find((u) => u.slotId === slot.slotId);
        return unit ? { slot, unit } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [template, manifest.units, floorId]);

  if (!floor || !template) {
    return null;
  }

  return (
    <UnifiedSvgStage
      stageKey={`floor-${floor.id}`}
      image={template.image}
      preserveAspectRatio={template.preserveAspectRatio}
      cropViewBox={getStageCropViewBox(template.id)}
      enableZoomPan
      locale={locale}
      ariaLabel={t(locale, 'stepFloorPlateTitle')}
      onPolygonClickCentroid={onPolygonClickCentroid}
    >
      {slotUnitPairs.map(({ slot, unit }) => {
        const statusText = getStatusLabel(unit.status, locale);
        const areaText = formatArea(unit.grossAreaSqm, areaUnit, locale);
        const priceText = formatCurrency(unit.priceTry, currency, manifest.fxSnapshot, locale);
        const dotColor = STATUS_COLOR_MAP[unit.status];

        return (
          <InteractivePolygon
            key={unit.id}
            points={slot.polygon}
            ariaLabel={interpolate(t(locale, 'ariaSelectUnit'), {
              code: unit.code,
              typology: unit.typology,
              status: statusText,
            })}
            isHovered={hoveredUnitId === unit.id}
            dimmed={Boolean(hoveredUnitId && hoveredUnitId !== unit.id)}
            hideBadge={isTransitioning}
            strokeColor={hoveredUnitId === unit.id ? '#C5A880' : dotColor}
            fillHoverColor={STATUS_FILL_MAP[unit.status]}
            fillRestColor="rgba(18, 18, 17, 0.04)"
            anchor={slot.labelAnchor}
            badgeTitle={`${unit.code} · ${unit.typology} · ${statusText}`}
            badgeSubtitle={`${areaText} · ${priceText}`}
            statusDotColor={dotColor}
            showBadgeAtRest
            onHoverChange={(hovered) => onHoverUnit(hovered ? unit.id : null)}
            onActivate={() => onSelectUnit(floorId, unit.id)}
            testId={`unit-hotspot-${unit.id}`}
          />
        );
      })}
    </UnifiedSvgStage>
  );
}
