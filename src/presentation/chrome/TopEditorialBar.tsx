import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import type { AreaUnit, CurrencyCode } from '../../domain/formatting/unitCurrency';
import { t } from '../../domain/i18n/dictionary';
import { resolveText } from '../../domain/i18n/resolveText';
import type { LocaleCode, ProjectManifestV1 } from '../../domain/schema/manifest.schema';
import type { SpatialState } from '../../domain/state/spatialFsm';
import type { DossierTab } from './ProjectDossierModal';

const CURRENCIES: readonly CurrencyCode[] = ['TRY', 'USD', 'EUR'];
const AREA_UNITS: readonly AreaUnit[] = ['sqm', 'sqft'];

const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  TRY: '₺',
  USD: '$',
  EUR: '€',
};

const POPOVER_EASE = [0.22, 1, 0.36, 1] as const;

export interface TopEditorialBarProps {
  readonly manifest: ProjectManifestV1 | null;
  readonly state: SpatialState;
  readonly locale: LocaleCode;
  readonly currency: CurrencyCode;
  readonly areaUnit: AreaUnit;
  readonly isInventoryOpen: boolean;
  readonly inventoryTriggerRef: RefObject<HTMLButtonElement | null>;
  readonly isTransitioning?: boolean;
  readonly activeTowerFloorId?: string;
  readonly activeDossierTab?: DossierTab | null;
  readonly onSetLocale: (locale: LocaleCode) => void;
  readonly onSetCurrency: (currency: CurrencyCode) => void;
  readonly onSetAreaUnit: (areaUnit: AreaUnit) => void;
  readonly onResetToTower: () => void;
  readonly onGoBack: () => void;
  readonly onSelectFloor: (floorId: string) => void;
  readonly onSelectUnit: (floorId: string, unitId: string) => void;
  readonly onOpenInventory: () => void;
  readonly onEnterActiveFloor?: () => void;
  readonly onOpenDossier?: (tab: DossierTab) => void;
}

export function TopEditorialBar({
  manifest,
  state,
  locale,
  currency,
  areaUnit,
  isInventoryOpen,
  inventoryTriggerRef,
  activeTowerFloorId,
  activeDossierTab = null,
  onSetLocale,
  onSetCurrency,
  onSetAreaUnit,
  onResetToTower,
  onGoBack,
  onSelectFloor,
  onSelectUnit,
  onOpenInventory,
  onEnterActiveFloor,
  onOpenDossier,
}: TopEditorialBarProps) {
  const [isUtilityOpen, setIsUtilityOpen] = useState(false);
  const utilityContainerRef = useRef<HTMLDivElement>(null);
  const utilityTriggerRef = useRef<HTMLButtonElement>(null);
  const utilityPopoverId = useId();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isUtilityOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        utilityContainerRef.current &&
        !utilityContainerRef.current.contains(event.target as Node)
      ) {
        setIsUtilityOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsUtilityOpen(false);
        utilityTriggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isUtilityOpen]);

  const activeFloor =
    manifest && state.step !== 'TOWER'
      ? manifest.floors.find((f) => f.id === state.floorId)
      : undefined;

  const activeUnit =
    manifest && (state.step === 'APARTMENT_3D' || state.step === 'ROOM_VIEW')
      ? manifest.units.find((u) => u.id === state.unitId)
      : undefined;

  const activeRoom =
    manifest && state.step === 'ROOM_VIEW' ? manifest.roomGalleries[state.roomId] : undefined;

  const availableUnitsCount = manifest
    ? manifest.units.filter((u) => u.status === 'available').length
    : null;

  const contextualBackLabel =
    state.step === 'FLOOR_PLATE'
      ? t(locale, 'backToTower')
      : state.step === 'APARTMENT_3D'
        ? t(locale, 'backToFloorPlan')
        : state.step === 'ROOM_VIEW'
          ? t(locale, 'backToApartment')
          : '';

  const areaPillLabel = areaUnit === 'sqm' ? t(locale, 'areaSqm') : 'ft²';
  const utilitySummary = `${locale.toUpperCase()} · ${CURRENCY_SYMBOL[currency]} · ${areaPillLabel}`;

  const handleEnterFloorNav = () => {
    if (onEnterActiveFloor) {
      onEnterActiveFloor();
      return;
    }
    const targetFloorId =
      activeTowerFloorId || manifest?.floors[manifest.floors.length - 1]?.id;
    if (targetFloorId) {
      onSelectFloor(targetFloorId);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-[56px] w-full border-b border-[rgba(245,242,235,0.12)] bg-[rgba(18,18,17,0.82)] backdrop-blur-md lg:absolute lg:inset-x-0 lg:top-0 lg:bg-[rgba(18,18,17,0.62)]">
      <div className="mx-auto flex h-full w-full max-w-[1600px] items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-4 md:px-5">
        {/* Left Group: Vespera Monogram + Brand Wordmark + Location Badge / Contextual Back */}
        <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            data-testid="brand-reset-btn"
            onClick={onResetToTower}
            className="interactive-surface inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 px-0.5 text-left text-[var(--text-primary)] hover:text-[var(--accent-brass)] sm:gap-2 sm:px-1"
          >
            {/* Architectural Vespera Monogram */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={`h-5 w-5 shrink-0 text-[var(--accent-brass)] ${
                state.step !== 'TOWER' ? 'hidden sm:block' : 'block'
              }`}
              fill="none"
            >
              <rect
                x="1"
                y="1"
                width="22"
                height="22"
                rx="1"
                stroke="currentColor"
                strokeOpacity="0.55"
                strokeWidth="1"
              />
              <path
                d="M6.5 6.5L12 17.5L17.5 6.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="square"
              />
            </svg>
            <span className="font-display text-[15px] tracking-[0.07em] uppercase sm:text-lg sm:tracking-[0.08em]">
              <span className="sm:hidden">Vespera</span>
              <span className="hidden sm:inline">
                {manifest ? resolveText(manifest.title, locale) : 'Vespera Bosphorus'}
              </span>
            </span>
          </button>

          {state.step === 'TOWER' && (
            <span
              data-testid="nav-location-badge"
              className="hidden items-center border-l border-[rgba(245,242,235,0.16)] pl-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)] tabular-nums sm:inline-flex"
            >
              {t(locale, 'navLocationBadge')}
            </span>
          )}

          {state.step !== 'TOWER' && (
            <button
              type="button"
              data-testid="nav-back-btn"
              onClick={onGoBack}
              className="interactive-surface inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[var(--bg-glass-editorial,rgba(18,18,17,0.66))] px-2 text-[10px] font-medium tracking-wider whitespace-nowrap text-[var(--text-primary)] backdrop-blur-md hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)] sm:gap-1.5 sm:px-2.5 sm:text-[11px]"
            >
              <span aria-hidden="true">←</span>
              <span className="sm:hidden">{t(locale, 'backButton')}</span>
              <span className="hidden sm:inline">{contextualBackLabel}</span>
            </button>
          )}
        </div>

        {/* Center Group: TOWER Architectural Tabs OR Deeper-Stage Editorial Breadcrumb */}
        {state.step === 'TOWER' ? (
          <nav
            aria-label={t(locale, 'navMainAriaLabel')}
            className="hidden items-center gap-1 lg:flex"
          >
            <button
              type="button"
              data-testid="nav-link-tower"
              aria-current={activeDossierTab === null ? 'page' : undefined}
              onClick={onResetToTower}
              className={`group interactive-surface relative inline-flex min-h-11 cursor-pointer items-center px-3 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap ${
                activeDossierTab === null
                  ? 'font-semibold text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>{t(locale, 'navLinkTower')}</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-3 bottom-1.5 left-3 h-[1.5px] bg-[var(--accent-brass)] transition-opacity duration-200 ${
                  activeDossierTab === null ? 'opacity-100' : 'opacity-0 group-hover:opacity-75'
                }`}
              />
            </button>

            <button
              type="button"
              data-testid="nav-link-floors"
              onClick={handleEnterFloorNav}
              className="group interactive-surface relative inline-flex min-h-11 cursor-pointer items-center px-3 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <span>{t(locale, 'navLinkFloors')}</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-1.5 left-3 h-[1.5px] bg-[var(--accent-brass)] opacity-0 transition-opacity duration-200 group-hover:opacity-75"
              />
            </button>

            <button
              type="button"
              data-testid="nav-link-architecture"
              aria-current={activeDossierTab === 'architecture' ? 'page' : undefined}
              onClick={() => onOpenDossier?.('architecture')}
              className={`group interactive-surface relative inline-flex min-h-11 cursor-pointer items-center px-3 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap ${
                activeDossierTab === 'architecture'
                  ? 'font-semibold text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>{t(locale, 'navLinkArchitecture')}</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-3 bottom-1.5 left-3 h-[1.5px] bg-[var(--accent-brass)] transition-opacity duration-200 ${
                  activeDossierTab === 'architecture'
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-75'
                }`}
              />
            </button>

            <button
              type="button"
              data-testid="nav-link-location"
              aria-current={activeDossierTab === 'location' ? 'page' : undefined}
              onClick={() => onOpenDossier?.('location')}
              className={`group interactive-surface relative inline-flex min-h-11 cursor-pointer items-center px-3 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap ${
                activeDossierTab === 'location'
                  ? 'font-semibold text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>{t(locale, 'navLinkLocation')}</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-3 bottom-1.5 left-3 h-[1.5px] bg-[var(--accent-brass)] transition-opacity duration-200 ${
                  activeDossierTab === 'location'
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-75'
                }`}
              />
            </button>
          </nav>
        ) : (
          manifest && (
            <nav
              aria-label={t(locale, 'breadcrumbNavLabel')}
              className="hidden min-w-0 flex-1 items-center justify-center overflow-hidden px-2 md:flex"
            >
              <ol className="flex min-w-0 items-center gap-x-1.5 overflow-hidden text-xs text-[var(--text-secondary)]">
                <li className="shrink-0">
                  <button
                    type="button"
                    onClick={onResetToTower}
                    className="interactive-surface min-h-11 cursor-pointer px-1 whitespace-nowrap text-[var(--text-primary)]/80 hover:text-[var(--text-primary)]"
                  >
                    {t(locale, 'towerWordmarkShort')}
                  </button>
                </li>

                {activeFloor && (
                  <li className="inline-flex shrink-0 items-center gap-1.5">
                    <span aria-hidden="true" className="text-[rgba(245,242,235,0.26)]">
                      /
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectFloor(activeFloor.id)}
                      aria-current={state.step === 'FLOOR_PLATE' ? 'step' : undefined}
                      className={`interactive-surface min-h-11 cursor-pointer px-1 whitespace-nowrap ${
                        state.step === 'FLOOR_PLATE'
                          ? 'font-semibold text-[var(--accent-brass)]'
                          : 'text-[var(--text-primary)]/80 hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {resolveText(activeFloor.label, locale)}
                    </button>
                  </li>
                )}

                {activeUnit && (
                  <li className="inline-flex shrink-0 items-center gap-1.5">
                    <span aria-hidden="true" className="text-[rgba(245,242,235,0.26)]">
                      /
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectUnit(activeUnit.floorId, activeUnit.id)}
                      aria-current={state.step === 'APARTMENT_3D' ? 'step' : undefined}
                      className={`interactive-surface min-h-11 cursor-pointer px-1 whitespace-nowrap tabular-nums ${
                        state.step === 'APARTMENT_3D'
                          ? 'font-semibold text-[var(--accent-brass)]'
                          : 'text-[var(--text-primary)]/80 hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {activeUnit.code} ({activeUnit.typology})
                    </button>
                  </li>
                )}

                {activeRoom && (
                  <li className="inline-flex min-w-0 items-center gap-1.5">
                    <span aria-hidden="true" className="text-[rgba(245,242,235,0.26)]">
                      /
                    </span>
                    <span
                      aria-current="step"
                      className="truncate px-1 font-semibold text-[var(--accent-brass)]"
                    >
                      {resolveText(activeRoom.name, locale)}
                    </span>
                  </li>
                )}
              </ol>
            </nav>
          )
        )}

        {/* Right Group: Collapsed Utility Popover + Live Count Inventory Button + TOWER Viewing CTA */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div ref={utilityContainerRef} className="relative">
            <button
              ref={utilityTriggerRef}
              type="button"
              data-testid="utility-popover-trigger"
              aria-expanded={isUtilityOpen}
              aria-haspopup="dialog"
              aria-controls={utilityPopoverId}
              aria-label={`${t(locale, 'utilitySettingsLabel')}: ${utilitySummary}`}
              onClick={() => setIsUtilityOpen((prev) => !prev)}
              className="interactive-surface inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[var(--bg-glass-editorial,rgba(18,18,17,0.66))] px-2 text-[10px] font-medium tracking-[0.08em] whitespace-nowrap text-[var(--text-primary)] tabular-nums backdrop-blur-md hover:border-[var(--accent-brass)] sm:gap-1.5 sm:px-2.5 sm:text-[11px] sm:tracking-[0.12em]"
            >
              <span>{utilitySummary}</span>
            </button>

            <AnimatePresence>
              {isUtilityOpen && (
                <motion.div
                  id={utilityPopoverId}
                  role="dialog"
                  aria-label={t(locale, 'utilitySettingsLabel')}
                  data-testid="utility-popover"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.18,
                    ease: POPOVER_EASE,
                  }}
                  className="absolute top-[calc(100%+6px)] right-0 z-40 w-[264px] rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[rgba(18,18,17,0.94)] p-3.5 text-xs text-[var(--text-primary)] shadow-2xl backdrop-blur-md"
                >
                  <div className="flex flex-col gap-3">
                    {/* Language */}
                    <div>
                      <span className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                        {t(locale, 'languageLabel')}
                      </span>
                      <div
                        role="group"
                        aria-label={t(locale, 'languageLabel')}
                        className="grid grid-cols-2 gap-1"
                      >
                        {(['tr', 'en'] as const).map((code) => (
                          <button
                            key={code}
                            type="button"
                            data-testid={`lang-btn-${code}`}
                            aria-pressed={locale === code}
                            onClick={() => onSetLocale(code)}
                            className={`interactive-surface min-h-11 min-w-11 cursor-pointer rounded-[2px] border px-2 text-xs uppercase tracking-wider ${
                              locale === code
                                ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)] font-semibold text-[var(--bg-studio)]'
                                : 'border-[rgba(245,242,235,0.14)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Currency */}
                    <div>
                      <span className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                        {t(locale, 'currencyLabel')}
                      </span>
                      <div
                        role="group"
                        aria-label={t(locale, 'currencyLabel')}
                        className="grid grid-cols-3 gap-1"
                      >
                        {CURRENCIES.map((code) => (
                          <button
                            key={code}
                            type="button"
                            data-testid={`currency-btn-${code}`}
                            aria-pressed={currency === code}
                            onClick={() => onSetCurrency(code)}
                            className={`interactive-surface min-h-11 min-w-11 cursor-pointer rounded-[2px] border px-2 text-xs tracking-wider ${
                              currency === code
                                ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)] font-semibold text-[var(--bg-studio)]'
                                : 'border-[rgba(245,242,235,0.14)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Area Unit */}
                    <div>
                      <span className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                        {t(locale, 'areaUnitLabel')}
                      </span>
                      <div
                        role="group"
                        aria-label={t(locale, 'areaUnitLabel')}
                        className="grid grid-cols-2 gap-1"
                      >
                        {AREA_UNITS.map((unit) => (
                          <button
                            key={unit}
                            type="button"
                            data-testid={`area-btn-${unit}`}
                            aria-pressed={areaUnit === unit}
                            onClick={() => onSetAreaUnit(unit)}
                            className={`interactive-surface min-h-11 min-w-11 cursor-pointer rounded-[2px] border px-2 text-xs ${
                              areaUnit === unit
                                ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)] font-semibold text-[var(--bg-studio)]'
                                : 'border-[rgba(245,242,235,0.14)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {unit === 'sqm' ? t(locale, 'areaSqm') : t(locale, 'areaSqft')}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Inventory Drawer Trigger with Live Available Unit Count */}
          <button
            ref={inventoryTriggerRef}
            type="button"
            data-testid="inventory-open-btn"
            aria-expanded={isInventoryOpen}
            aria-controls="inventory-drawer"
            onClick={onOpenInventory}
            className="interactive-surface inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-[2px] border border-[var(--accent-brass)] bg-[rgba(197,168,128,0.18)] px-2 text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)] tabular-nums backdrop-blur-md hover:bg-[var(--accent-brass)] hover:text-[var(--bg-studio)] sm:gap-1.5 sm:px-3 sm:text-[11px] sm:tracking-[0.16em]"
          >
            <span>{t(locale, 'inventoryShortLabel')}</span>
            {availableUnitsCount !== null && (
              <>
                <span aria-hidden="true" className="opacity-60">
                  ·
                </span>
                <span>{availableUnitsCount}</span>
              </>
            )}
          </button>

          {/* Private Viewing CTA (TOWER xl+ only) */}
          {state.step === 'TOWER' && (
            <button
              type="button"
              data-testid="nav-viewing-btn"
              onClick={() => onOpenDossier?.('viewing')}
              className="interactive-surface hidden min-h-11 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-[2px] border border-[rgba(245,242,235,0.2)] bg-[var(--bg-glass-editorial,rgba(18,18,17,0.66))] px-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)] backdrop-blur-md hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)] xl:inline-flex"
            >
              {t(locale, 'navViewingCta')}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
