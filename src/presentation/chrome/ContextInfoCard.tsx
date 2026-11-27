import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import {
  formatArea,
  formatCurrency,
  type AreaUnit,
  type CurrencyCode,
} from '../../domain/formatting/unitCurrency';
import {
  getStatusLabel,
  getStepSubtitle,
  getStepTitle,
  getStyleLabel,
  t,
} from '../../domain/i18n/dictionary';
import { resolveText } from '../../domain/i18n/resolveText';
import type { LocaleCode, ProjectManifestV1 } from '../../domain/schema/manifest.schema';
import { getStepIndex, type SpatialState } from '../../domain/state/spatialFsm';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export interface ContextInfoCardProps {
  readonly manifest: ProjectManifestV1;
  readonly state: SpatialState;
  readonly locale: LocaleCode;
  readonly currency: CurrencyCode;
  readonly areaUnit: AreaUnit;
  readonly isTransitioning?: boolean;
}

export function ContextInfoCard({
  manifest,
  state,
  locale,
  currency,
  areaUnit,
  isTransitioning = false,
}: ContextInfoCardProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isTelemetryOpen, setIsTelemetryOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // D4=A: Tower stage ownership belongs to TowerFloorSelectorCard on desktop & mobile.
  if (state.step === 'TOWER') {
    return null;
  }

  const stepIndex = getStepIndex(state.step);
  const activeFloor = manifest.floors.find((f) => f.id === state.floorId);
  const activeUnit =
    state.step === 'APARTMENT_3D' || state.step === 'ROOM_VIEW'
      ? manifest.units.find((u) => u.id === state.unitId)
      : undefined;
  const hoveredUnit =
    state.step === 'FLOOR_PLATE' && state.hoveredUnitId
      ? manifest.units.find((u) => u.id === state.hoveredUnitId)
      : undefined;
  const activeRoom =
    state.step === 'ROOM_VIEW' ? manifest.roomGalleries[state.roomId] : undefined;

  const displayUnit = activeUnit ?? hoveredUnit;
  const fxDate = manifest.fxSnapshot.asOfIso.slice(0, 10);

  // D5=A: Frameless Editorial Room Subtitle + On-Demand Residence Specs Strip
  if (state.step === 'ROOM_VIEW' && activeRoom) {
    const roomKey = `${state.unitId}-${state.roomId}`;

    return (
      <aside
        data-testid="context-info-card"
        aria-label={resolveText(activeRoom.name, locale)}
        className={`relative w-full max-w-[460px] text-[var(--text-primary)] transition-opacity ${
          isTransitioning
            ? 'pointer-events-none opacity-0 duration-[110ms]'
            : 'pointer-events-auto opacity-100 duration-[220ms]'
        }`}
      >
        {/* Bottom-left readability scrim (frameless, zero box border) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-4 -inset-y-3 -z-10"
          style={{
            background:
              'var(--scrim-editorial-bl, linear-gradient(15deg, rgba(18,18,17,0.82) 0%, rgba(18,18,17,0.42) 45%, transparent 100%))',
          }}
        />

        {/* Beat 1: Editorial Room Title (y: 8 -> 0, 220ms) */}
        <motion.div
          key={`title-${roomKey}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={
            isTransitioning
              ? { opacity: 0, y: 0 }
              : { opacity: 1, y: 0 }
          }
          transition={{
            duration: isTransitioning ? 0.11 : prefersReducedMotion ? 0.14 : 0.24,
            ease: EDITORIAL_EASE,
          }}
        >
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--accent-brass)] tabular-nums drop-shadow-[0_1px_2px_rgba(18,18,17,0.9)]">
            {activeUnit
              ? `${t(locale, 'unitLabel')} ${activeUnit.code} · ${activeUnit.typology}`
              : `${t(locale, 'stepLabel')} ${stepIndex} / 4`}
          </p>
          <h1 className="font-display mt-0.5 text-2xl leading-tight font-medium tracking-tight text-[var(--text-primary)] drop-shadow-[0_2px_6px_rgba(18,18,17,0.85)] md:text-3xl">
            {resolveText(activeRoom.name, locale)}
          </h1>
        </motion.div>

        {/* Beat 2: 2-line architectural material/view copy + collapsible Residence Specs pill (200-420ms) */}
        <motion.div
          key={`copy-${roomKey}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={
            isTransitioning
              ? { opacity: 0, y: 0 }
              : { opacity: 1, y: 0 }
          }
          transition={{
            delay: isTransitioning || prefersReducedMotion ? 0 : 0.12,
            duration: isTransitioning ? 0.11 : prefersReducedMotion ? 0.14 : 0.28,
            ease: EDITORIAL_EASE,
          }}
        >
          <p className="mt-1 line-clamp-2 max-w-[42ch] text-xs leading-relaxed text-[var(--text-primary)]/90 drop-shadow-[0_1px_3px_rgba(18,18,17,0.9)] md:text-[13px]">
            {resolveText(activeRoom.description, locale)}
          </p>

          {activeUnit && (
            <div className="mt-2.5 flex flex-col items-start gap-2">
              <button
                type="button"
                data-testid="room-unit-telemetry-toggle"
                aria-expanded={isTelemetryOpen}
                onClick={() => setIsTelemetryOpen((prev) => !prev)}
                className="interactive-surface inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[2px] border border-[rgba(245,242,235,0.2)] bg-[var(--bg-glass-editorial,rgba(18,18,17,0.66))] px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-primary)] backdrop-blur-md hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)]"
              >
                <span>
                  {isTelemetryOpen
                    ? t(locale, 'roomUnitTelemetryHideLabel')
                    : t(locale, 'roomUnitTelemetryLabel')}
                </span>
                <span aria-hidden="true" className="text-[var(--accent-brass)]">
                  {isTelemetryOpen ? '−' : '+'}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isTelemetryOpen && (
                  <motion.div
                    data-testid="room-unit-telemetry-panel"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.2,
                      ease: EDITORIAL_EASE,
                    }}
                    className="w-full max-w-[380px] rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[rgba(18,18,17,0.82)] px-3.5 py-3 text-xs backdrop-blur-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--text-primary)] tabular-nums">
                        {t(locale, 'unitLabel')} {activeUnit.code} · {activeUnit.typology}
                      </span>
                      <span
                        className="rounded-[2px] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--bg-studio)]"
                        style={{
                          backgroundColor:
                            activeUnit.status === 'available'
                              ? 'var(--status-available)'
                              : activeUnit.status === 'reserved'
                                ? 'var(--status-reserved)'
                                : 'var(--status-sold)',
                        }}
                      >
                        {getStatusLabel(activeUnit.status, locale)}
                      </span>
                    </div>

                    <dl className="mt-2 grid grid-cols-3 gap-2 border-t border-[rgba(245,242,235,0.12)] pt-2 tabular-nums">
                      <div>
                        <dt className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          {t(locale, 'netAreaLabel')}
                        </dt>
                        <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                          {formatArea(activeUnit.netAreaSqm, areaUnit, locale)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          {t(locale, 'grossAreaLabel')}
                        </dt>
                        <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                          {formatArea(activeUnit.grossAreaSqm, areaUnit, locale)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          {t(locale, 'terraceAreaLabel')}
                        </dt>
                        <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                          {formatArea(activeUnit.terraceAreaSqm, areaUnit, locale)}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-2 flex items-baseline justify-between gap-2 border-t border-[rgba(245,242,235,0.12)] pt-2">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                        {t(locale, 'priceLabel')}
                      </span>
                      <span
                        data-testid="context-unit-price"
                        className="text-sm font-semibold text-[var(--accent-brass)] tabular-nums"
                      >
                        {formatCurrency(activeUnit.priceTry, currency, manifest.fxSnapshot, locale)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
                      {t(locale, 'interiorConceptLabel')}:{' '}
                      <strong className="font-medium text-[var(--text-primary)]">
                        {state.furnished
                          ? getStyleLabel(state.style, locale)
                          : t(locale, 'emptyShellLabel')}
                      </strong>
                    </p>

                    {currency !== 'TRY' && manifest.fxSnapshot.isIndicative && (
                      <p className="mt-1 text-[10px] leading-snug text-[var(--text-secondary)] tabular-nums">
                        {t(locale, 'fxDateLabel')}: {fxDate} · {t(locale, 'fxDisclaimer')}
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </aside>
    );
  }

  // Stages 2 & 3 (FLOOR_PLATE, APARTMENT_3D): Clean Collapsible Smoked-Glass Architectural Card
  return (
    <aside
      data-testid="context-info-card"
      aria-label={getStepTitle(state.step, locale)}
      className={`w-full rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[var(--bg-glass-editorial,rgba(18,18,17,0.68))] p-3.5 text-[var(--text-primary)] backdrop-blur-md transition-opacity md:max-w-[300px] ${
        isTransitioning
          ? 'pointer-events-none opacity-0 duration-[110ms]'
          : 'pointer-events-auto opacity-100 duration-[220ms]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[var(--accent-brass)] tabular-nums">
            <span>
              {t(locale, 'stepLabel')} {stepIndex} / 4
            </span>
            {activeFloor && (
              <span className="text-[var(--text-secondary)]">
                {resolveText(activeFloor.collection, locale)}
              </span>
            )}
          </div>

          <h1 className="font-display mt-0.5 text-xl font-medium tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {activeUnit
              ? `${t(locale, 'unitLabel')} ${activeUnit.code} · ${activeUnit.typology}`
              : activeFloor
                ? resolveText(activeFloor.label, locale)
                : resolveText(manifest.title, locale)}
          </h1>
        </div>

        <button
          type="button"
          data-testid="context-card-toggle"
          aria-expanded={!isCollapsed}
          aria-label={
            isCollapsed ? t(locale, 'cardExpandLabel') : t(locale, 'cardCollapseLabel')
          }
          onClick={() => setIsCollapsed((prev) => !prev)}
          className="interactive-surface inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[rgba(28,27,25,0.75)] text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--accent-brass)] hover:text-[var(--text-primary)]"
        >
          {isCollapsed ? '+' : '−'}
        </button>
      </div>

      {!isCollapsed && (
        <>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {getStepSubtitle(state.step, locale)}
          </p>

          {displayUnit && (
            <div className="mt-2.5 border-t border-[rgba(245,242,235,0.14)] pt-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--text-primary)] tabular-nums">
                  {t(locale, 'unitLabel')} {displayUnit.code} · {displayUnit.typology}
                </span>
                <span
                  className="rounded-[2px] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--bg-studio)]"
                  style={{
                    backgroundColor:
                      displayUnit.status === 'available'
                        ? 'var(--status-available)'
                        : displayUnit.status === 'reserved'
                          ? 'var(--status-reserved)'
                          : 'var(--status-sold)',
                  }}
                >
                  {getStatusLabel(displayUnit.status, locale)}
                </span>
              </div>

              <dl className="mt-2 grid grid-cols-3 gap-2 text-xs tabular-nums">
                <div>
                  <dt className="text-[11px] text-[var(--text-secondary)]">
                    {t(locale, 'grossAreaLabel')}
                  </dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {formatArea(displayUnit.grossAreaSqm, areaUnit, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[var(--text-secondary)]">
                    {t(locale, 'netAreaLabel')}
                  </dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {formatArea(displayUnit.netAreaSqm, areaUnit, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[var(--text-secondary)]">
                    {t(locale, 'terraceAreaLabel')}
                  </dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {formatArea(displayUnit.terraceAreaSqm, areaUnit, locale)}
                  </dd>
                </div>
              </dl>

              <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t border-[rgba(245,242,235,0.14)] pt-2">
                <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  {t(locale, 'priceLabel')}
                </span>
                <span
                  data-testid="context-unit-price"
                  className="text-base font-semibold text-[var(--accent-brass)] tabular-nums"
                >
                  {formatCurrency(displayUnit.priceTry, currency, manifest.fxSnapshot, locale)}
                </span>
              </div>

              {currency !== 'TRY' && manifest.fxSnapshot.isIndicative && (
                <p className="mt-1.5 text-[11px] leading-snug text-[var(--text-secondary)] tabular-nums">
                  {t(locale, 'fxDateLabel')}: {fxDate} · {t(locale, 'fxDisclaimer')}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </aside>
  );
}
