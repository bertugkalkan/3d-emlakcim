import { useId, useMemo } from 'react';
import {
  formatArea,
  formatCurrency,
  type AreaUnit,
  type CurrencyCode,
} from '../../domain/formatting/unitCurrency';
import { getTypologyLabel, t } from '../../domain/i18n/dictionary';
import { resolveText } from '../../domain/i18n/resolveText';
import type {
  FloorRecord,
  LocaleCode,
  ProjectManifestV1,
  UnitTypology,
} from '../../domain/schema/manifest.schema';

export interface TowerFloorSelectorCardProps {
  readonly manifest: ProjectManifestV1;
  readonly activeFloorId: string;
  readonly locale: LocaleCode;
  readonly currency: CurrencyCode;
  readonly areaUnit: AreaUnit;
  readonly isTransitioning?: boolean;
  readonly onActiveFloorChange: (floorId: string) => void;
  readonly onEnterFloor: (floorId: string) => void;
}

const TYPOLOGY_ORDER: readonly UnitTypology[] = ['1+1', '2+1', '3+1', 'penthouse'];

export function TowerFloorSelectorCard({
  manifest,
  activeFloorId,
  locale,
  currency,
  areaUnit,
  isTransitioning = false,
  onActiveFloorChange,
  onEnterFloor,
}: TowerFloorSelectorCardProps) {
  const sliderId = useId();

  const sortedFloors = useMemo<readonly FloorRecord[]>(
    () => [...manifest.floors].sort((a, b) => a.number - b.number),
    [manifest.floors],
  );

  const activeIndex = useMemo(() => {
    const idx = sortedFloors.findIndex((f) => f.id === activeFloorId);
    if (idx >= 0) return idx;
    return Math.max(0, sortedFloors.length - 1);
  }, [sortedFloors, activeFloorId]);

  const activeFloor = sortedFloors[activeIndex];

  const floorSummary = useMemo(() => {
    if (!activeFloor) {
      return null;
    }
    const floorUnits = manifest.units.filter((u) => u.floorId === activeFloor.id);
    const availableUnits = floorUnits.filter((u) => u.status === 'available');
    const pricingPool = availableUnits.length > 0 ? availableUnits : floorUnits;

    const minPriceTry =
      pricingPool.length > 0 ? Math.min(...pricingPool.map((u) => u.priceTry)) : null;
    const minGrossSqm =
      floorUnits.length > 0 ? Math.min(...floorUnits.map((u) => u.grossAreaSqm)) : null;
    const maxGrossSqm =
      floorUnits.length > 0 ? Math.max(...floorUnits.map((u) => u.grossAreaSqm)) : null;

    const typologySet = new Set(floorUnits.map((u) => u.typology));
    const typologies = TYPOLOGY_ORDER.filter((typ) => typologySet.has(typ));

    return {
      totalCount: floorUnits.length,
      availableCount: availableUnits.length,
      minPriceTry,
      minGrossSqm,
      maxGrossSqm,
      typologies,
    };
  }, [activeFloor, manifest.units]);

  if (!activeFloor || !floorSummary) {
    return null;
  }

  const lowestFloor = sortedFloors[0]!;
  const highestFloor = sortedFloors[sortedFloors.length - 1]!;
  const maxIndex = Math.max(0, sortedFloors.length - 1);
  const progressPct = maxIndex > 0 ? (activeIndex / maxIndex) * 100 : 100;

  const levelPrefix = t(locale, 'towerFloorLevelPrefix');
  const floorHeading = `${levelPrefix} ${activeFloor.number}`;
  const collectionText = resolveText(activeFloor.collection, locale);
  const typologySummary = floorSummary.typologies
    .map((typ) => getTypologyLabel(typ, locale))
    .join(' · ');

  const areaRangeText =
    floorSummary.minGrossSqm !== null && floorSummary.maxGrossSqm !== null
      ? floorSummary.minGrossSqm === floorSummary.maxGrossSqm
        ? formatArea(floorSummary.minGrossSqm, areaUnit, locale)
        : `${formatArea(floorSummary.minGrossSqm, areaUnit, locale)} – ${formatArea(floorSummary.maxGrossSqm, areaUnit, locale)}`
      : null;

  return (
    <section
      data-testid="tower-floor-selector-card"
      aria-label={t(locale, 'towerFloorSelectHeading')}
      className={`safe-bottom-pad relative z-20 flex w-full flex-col gap-2.5 overflow-x-clip border-t border-[rgba(245,242,235,0.16)] bg-[rgba(18,18,17,0.92)] px-3.5 pt-3 text-[var(--text-primary)] backdrop-blur-md transition-opacity sm:px-5 lg:absolute lg:top-1/2 lg:right-6 lg:block lg:w-[272px] lg:-translate-y-1/2 lg:rounded-[2px] lg:border lg:bg-[var(--bg-glass-editorial,rgba(18,18,17,0.66))] lg:p-5 lg:pb-5 xl:w-[292px] ${
        isTransitioning
          ? 'pointer-events-none opacity-0 duration-[110ms]'
          : 'pointer-events-auto opacity-100 duration-[220ms]'
      }`}
    >
      {/* Header Row: Editorial Kicker + Floor Number + Mobile/Tablet Compact Summary */}
      <div className="flex items-end justify-between gap-3 lg:block">
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--text-secondary)]">
            {t(locale, 'towerFloorSelectHeading')}
          </p>
          <div className="mt-1 flex items-baseline gap-2.5 lg:mt-1.5 lg:block">
            <h1 className="font-display text-3xl leading-none font-medium tracking-tight text-[var(--accent-brass)] tabular-nums lg:text-[40px]">
              {floorHeading}
            </h1>
            <p className="truncate text-xs tracking-wide text-[var(--text-primary)] lg:mt-1.5">
              {collectionText}
            </p>
          </div>
        </div>

        {/* Compact right-side price/availability on <1024px */}
        <div className="shrink-0 text-right lg:hidden">
          <p className="text-[11px] font-medium text-[var(--status-available)] tabular-nums">
            {floorSummary.availableCount}/{floorSummary.totalCount}{' '}
            {t(locale, 'towerFloorAvailableSummary')}
          </p>
          {floorSummary.minPriceTry !== null && (
            <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
              {formatCurrency(floorSummary.minPriceTry, currency, manifest.fxSnapshot, locale)}
            </p>
          )}
        </div>
      </div>

      {/* Architectural Floor Summary (Desktop lg+ detail block) */}
      <div className="mt-3.5 hidden border-t border-[rgba(245,242,235,0.12)] pt-3 text-xs lg:block">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[var(--text-secondary)]">{typologySummary}</span>
          <span className="shrink-0 font-medium text-[var(--status-available)] tabular-nums">
            {floorSummary.availableCount} / {floorSummary.totalCount}{' '}
            {t(locale, 'towerFloorAvailableSummary')}
          </span>
        </div>

        {areaRangeText && (
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)] tabular-nums">
            <span>{t(locale, 'grossAreaLabel')}</span>
            <span className="text-[var(--text-primary)]">{areaRangeText}</span>
          </div>
        )}

        {floorSummary.minPriceTry !== null && (
          <div className="mt-2 flex items-baseline justify-between gap-2 border-t border-[rgba(245,242,235,0.1)] pt-2">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              {t(locale, 'towerFloorStartingFrom')}
            </span>
            <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
              {formatCurrency(floorSummary.minPriceTry, currency, manifest.fxSnapshot, locale)}
            </span>
          </div>
        )}
      </div>

      {/* Accessible Horizontal Floor Slider (44px vertical touch target) */}
      <div className="lg:mt-4">
        <label htmlFor={sliderId} className="visually-hidden">
          {t(locale, 'towerFloorSliderAria')}
        </label>
        <div className="relative flex min-h-11 w-full items-center">
          {/* Hairline Track + Champagne Brass Progress Fill */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-[rgba(245,242,235,0.18)]"
          >
            <div
              className="h-full bg-[var(--accent-brass)] transition-[width] duration-150 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <input
            id={sliderId}
            type="range"
            min={0}
            max={maxIndex}
            step={1}
            value={activeIndex}
            data-testid="tower-floor-slider"
            aria-label={t(locale, 'towerFloorSliderAria')}
            aria-valuemin={lowestFloor.number}
            aria-valuemax={highestFloor.number}
            aria-valuenow={activeFloor.number}
            aria-valuetext={`${floorHeading} · ${collectionText}`}
            onChange={(event) => {
              const nextIdx = Number(event.target.value);
              const nextFloor = sortedFloors[nextIdx];
              if (nextFloor) {
                onActiveFloorChange(nextFloor.id);
              }
            }}
            className="relative z-10 h-11 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brass)] [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-[#121211] [&::-moz-range-thumb]:bg-[#c5a880] [&::-moz-range-track]:h-1 [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-[#121211] [&::-webkit-slider-thumb]:bg-[#c5a880] [&::-webkit-slider-thumb]:shadow-[0_0_0_2px_rgba(197,168,128,0.28)]"
          />
        </div>

        {/* Scale Endpoint Labels */}
        <div
          aria-hidden="true"
          className="flex items-center justify-between text-[11px] tracking-wide text-[var(--text-secondary)] tabular-nums"
        >
          <span>
            {levelPrefix} {lowestFloor.number}
          </span>
          <span className="text-[10px] tracking-[0.14em] text-[var(--accent-brass)] uppercase lg:hidden">
            {typologySummary}
          </span>
          <span>
            {levelPrefix} {highestFloor.number}
          </span>
        </div>
      </div>

      {/* Primary Matte Champagne Brass CTA (isolated with clear spacing from slider) */}
      <button
        type="button"
        data-testid="tower-floor-enter-btn"
        onClick={() => onEnterFloor(activeFloor.id)}
        className="interactive-surface relative z-20 mt-0.5 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[var(--accent-brass)] bg-[var(--accent-brass)] px-4 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--bg-studio)] hover:bg-[#d2b892] lg:mt-4"
      >
        <span>{t(locale, 'towerFloorExploreCta')}</span>
        <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}
