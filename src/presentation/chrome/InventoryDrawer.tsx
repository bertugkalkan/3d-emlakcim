import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useId, useRef, type RefObject } from 'react';
import type { InventoryFilterApi, InventorySortOption } from '../../application/useInventoryFilter';
import {
  formatArea,
  formatCurrency,
  type AreaUnit,
  type CurrencyCode,
} from '../../domain/formatting/unitCurrency';
import { getStatusLabel, getTypologyLabel, t } from '../../domain/i18n/dictionary';
import { resolveText } from '../../domain/i18n/resolveText';
import type {
  LocaleCode,
  ProjectManifestV1,
  UnitStatus,
  UnitTypology,
} from '../../domain/schema/manifest.schema';

const TYPOLOGIES: readonly ('all' | UnitTypology)[] = ['all', '1+1', '2+1', '3+1', 'penthouse'];
const STATUSES: readonly ('all' | UnitStatus)[] = ['all', 'available', 'reserved', 'sold'];
const DRAWER_EASE = [0.22, 1, 0.36, 1] as const;

export interface InventoryDrawerProps {
  readonly isOpen: boolean;
  readonly manifest: ProjectManifestV1;
  readonly locale: LocaleCode;
  readonly currency: CurrencyCode;
  readonly areaUnit: AreaUnit;
  readonly inventory: InventoryFilterApi;
  readonly returnFocusRef: RefObject<HTMLButtonElement | null>;
  readonly onClose: () => void;
  readonly onDirectJumpToUnit: (floorId: string, unitId: string) => void;
}

export function InventoryDrawer({
  isOpen,
  manifest,
  locale,
  currency,
  areaUnit,
  inventory,
  returnFocusRef,
  onClose,
  onDirectJumpToUnit,
}: InventoryDrawerProps) {
  const titleId = useId();
  const floorSelectId = useId();
  const sortSelectId = useId();
  const minAreaId = useId();
  const maxAreaId = useId();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const wasOpenRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef.current?.focus();
    }
  }, [isOpen, returnFocusRef]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      // Focus trap within the open dialog
      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), select:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Animated Backdrop */}
          <motion.div
            key="inventory-backdrop"
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.24, ease: 'easeOut' }}
            className="fixed inset-0 bg-[rgba(12,12,11,0.72)] backdrop-blur-xs"
          />

          {/* Sliding Architectural Drawer */}
          <motion.aside
            key="inventory-panel"
            ref={drawerRef}
            id="inventory-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-testid="inventory-drawer"
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.32,
              ease: DRAWER_EASE,
            }}
            className="relative z-10 flex h-dvh w-[min(100vw,30rem)] flex-col border-l border-[rgba(245,242,235,0.16)] bg-[rgba(18,18,17,0.96)] text-[var(--text-primary)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[rgba(245,242,235,0.14)] px-5 py-4">
              <div>
                <h2
                  id={titleId}
                  className="font-display text-2xl font-medium text-[var(--text-primary)]"
                >
                  {t(locale, 'inventoryTitle')}
                </h2>
                <p
                  data-testid="inventory-result-count"
                  className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums"
                >
                  {inventory.filteredUnits.length} / {inventory.totalCount}{' '}
                  {t(locale, 'inventoryCountSuffix')}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                data-testid="close-inventory-btn"
                aria-label={t(locale, 'inventoryCloseLabel')}
                onClick={onClose}
                className="interactive-surface inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[var(--bg-elevated)] px-3 text-xs uppercase tracking-widest text-[var(--text-primary)] hover:border-[var(--accent-brass)]"
              >
                {t(locale, 'closeLabel')}
              </button>
            </div>

            {/* Filter Controls */}
            <div className="flex flex-col gap-3 border-b border-[rgba(245,242,235,0.14)] bg-[var(--bg-elevated)] px-5 py-4 text-xs">
              <div>
                <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  {t(locale, 'filterTypologyLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TYPOLOGIES.map((typology) => {
                    const active = inventory.filters.typology === typology;
                    return (
                      <button
                        key={typology}
                        type="button"
                        data-testid={`filter-typology-${typology}`}
                        aria-pressed={active}
                        onClick={() => inventory.setTypology(typology)}
                        className={`interactive-surface min-h-11 cursor-pointer rounded-[2px] border px-3 tracking-wide ${
                          active
                            ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)] font-semibold text-[var(--bg-studio)]'
                            : 'border-[rgba(245,242,235,0.14)] bg-[var(--bg-studio)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {typology === 'all'
                          ? t(locale, 'typologyAll')
                          : getTypologyLabel(typology, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  {t(locale, 'filterStatusLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {STATUSES.map((status) => {
                    const active = inventory.filters.status === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        data-testid={`filter-status-${status}`}
                        aria-pressed={active}
                        onClick={() => inventory.setStatus(status)}
                        className={`interactive-surface min-h-11 cursor-pointer rounded-[2px] border px-3 tracking-wide ${
                          active
                            ? 'border-[var(--accent-brass)] bg-[var(--accent-brass-fill)] font-semibold text-[var(--text-primary)]'
                            : 'border-[rgba(245,242,235,0.14)] bg-[var(--bg-studio)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {status === 'all'
                          ? t(locale, 'statusAll')
                          : getStatusLabel(status, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor={floorSelectId}
                    className="mb-1 block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                  >
                    {t(locale, 'filterFloorLabel')}
                  </label>
                  <select
                    id={floorSelectId}
                    data-testid="filter-floor-select"
                    value={inventory.filters.floorId}
                    onChange={(e) => inventory.setFloorId(e.target.value)}
                    className="min-h-11 w-full rounded-[2px] border border-[rgba(245,242,235,0.14)] bg-[var(--bg-studio)] px-2.5 text-xs text-[var(--text-primary)]"
                  >
                    <option value="all">{t(locale, 'floorAll')}</option>
                    {manifest.floors.map((floor) => (
                      <option key={floor.id} value={floor.id}>
                        {resolveText(floor.label, locale)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={sortSelectId}
                    className="mb-1 block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                  >
                    {t(locale, 'sortByLabel')}
                  </label>
                  <select
                    id={sortSelectId}
                    data-testid="filter-sort-select"
                    value={inventory.filters.sortBy}
                    onChange={(e) => inventory.setSortBy(e.target.value as InventorySortOption)}
                    className="min-h-11 w-full rounded-[2px] border border-[rgba(245,242,235,0.14)] bg-[var(--bg-studio)] px-2.5 text-xs text-[var(--text-primary)]"
                  >
                    <option value="floor-asc">{t(locale, 'sortFloorAsc')}</option>
                    <option value="price-asc">{t(locale, 'sortPriceAsc')}</option>
                    <option value="price-desc">{t(locale, 'sortPriceDesc')}</option>
                    <option value="area-desc">{t(locale, 'sortAreaDesc')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor={minAreaId}
                    className="mb-1 block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                  >
                    {t(locale, 'areaMinLabel')} <span className="normal-case">(m²)</span>
                  </label>
                  <input
                    id={minAreaId}
                    type="number"
                    min={0}
                    step={10}
                    value={inventory.filters.minAreaSqm ?? ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      inventory.setAreaRange(val, inventory.filters.maxAreaSqm);
                    }}
                    className="min-h-11 w-full rounded-[2px] border border-[rgba(245,242,235,0.14)] bg-[var(--bg-studio)] px-2.5 text-xs text-[var(--text-primary)] tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor={maxAreaId}
                    className="mb-1 block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                  >
                    {t(locale, 'areaMaxLabel')} <span className="normal-case">(m²)</span>
                  </label>
                  <input
                    id={maxAreaId}
                    type="number"
                    min={0}
                    step={10}
                    value={inventory.filters.maxAreaSqm ?? ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      inventory.setAreaRange(inventory.filters.minAreaSqm, val);
                    }}
                    className="min-h-11 w-full rounded-[2px] border border-[rgba(245,242,235,0.14)] bg-[var(--bg-studio)] px-2.5 text-xs text-[var(--text-primary)] tabular-nums"
                  />
                </div>
              </div>
            </div>

            {/* Unit List */}
            <div className="drawer-scroll-region safe-bottom-pad flex-1 overflow-y-auto px-5 py-4">
              {inventory.filteredUnits.length === 0 ? (
                <div className="rounded-[2px] border border-[rgba(245,242,235,0.14)] bg-[var(--bg-elevated)] p-6 text-center">
                  <p className="text-sm text-[var(--text-secondary)]">
                    {t(locale, 'noMatchingUnits')}
                  </p>
                  <button
                    type="button"
                    onClick={inventory.resetFilters}
                    className="interactive-surface mt-4 min-h-11 cursor-pointer rounded-[2px] border border-[var(--accent-brass)] px-4 text-xs uppercase tracking-wider text-[var(--accent-brass)] hover:bg-[var(--accent-brass-fill)]"
                  >
                    {t(locale, 'resetFilters')}
                  </button>
                </div>
              ) : (
                <ul className="flex flex-col gap-3">
                  {inventory.filteredUnits.map((unit) => {
                    const floor = manifest.floors.find((f) => f.id === unit.floorId);
                    return (
                      <li key={unit.id}>
                        <button
                          type="button"
                          data-testid={`inventory-unit-${unit.id}`}
                          onClick={() => {
                            onDirectJumpToUnit(unit.floorId, unit.id);
                            onClose();
                          }}
                          className="interactive-surface w-full cursor-pointer rounded-[2px] border border-[rgba(245,242,235,0.14)] bg-[var(--bg-elevated)] p-4 text-left hover:border-[var(--accent-brass)]"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="uppercase tracking-wider text-[var(--text-secondary)]">
                              {floor ? resolveText(floor.label, locale) : unit.floorId} ·{' '}
                              {unit.typology}
                            </span>
                            <span
                              className="rounded-[2px] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--bg-studio)]"
                              style={{
                                backgroundColor:
                                  unit.status === 'available'
                                    ? 'var(--status-available)'
                                    : unit.status === 'reserved'
                                      ? 'var(--status-reserved)'
                                      : 'var(--status-sold)',
                              }}
                            >
                              {getStatusLabel(unit.status, locale)}
                            </span>
                          </div>

                          <div className="mt-2 flex items-baseline justify-between gap-2">
                            <span className="font-display text-xl text-[var(--text-primary)] tabular-nums">
                              {t(locale, 'unitLabel')} {unit.code}
                            </span>
                            <span className="text-sm font-semibold text-[var(--accent-brass)] tabular-nums">
                              {formatCurrency(
                                unit.priceTry,
                                currency,
                                manifest.fxSnapshot,
                                locale,
                              )}
                            </span>
                          </div>

                          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)] tabular-nums">
                            <span>{resolveText(unit.aspect, locale)}</span>
                            <span>
                              {t(locale, 'grossAreaLabel')}:{' '}
                              {formatArea(unit.grossAreaSqm, areaUnit, locale)}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
