import { t } from '../../domain/i18n/dictionary';
import type { LocaleCode, ProjectManifestV1 } from '../../domain/schema/manifest.schema';
import type { DossierTab } from './ProjectDossierModal';

export interface TowerEditorialPlaqueProps {
  readonly manifest: ProjectManifestV1;
  readonly locale: LocaleCode;
  readonly isTransitioning?: boolean;
  readonly onOpenInventory: () => void;
  readonly onOpenDossier: (tab: DossierTab) => void;
}

export function TowerEditorialPlaque({
  manifest,
  locale,
  isTransitioning = false,
  onOpenInventory,
  onOpenDossier,
}: TowerEditorialPlaqueProps) {
  const floorCount = manifest.floors.length;
  const unitCount = manifest.units.length;
  const scaleMetric = `${floorCount} ${t(locale, 'floorsSummaryLabel')} · ${unitCount} ${t(locale, 'plaqueResidencesWord')}`;

  const declutterClass = isTransitioning
    ? 'pointer-events-none opacity-0 duration-[110ms]'
    : 'pointer-events-auto opacity-100 duration-[220ms]';

  return (
    <>
      {/* Desktop Bottom-Left Architectural Plaque (lg+ only; 0px overlap with all 7 tower polygons on 1366/1440/1920) */}
      <aside
        data-testid="tower-editorial-plaque"
        aria-label={t(locale, 'plaqueKicker')}
        className={`relative z-20 hidden rounded-[2px] border border-[rgba(245,242,235,0.14)] bg-[rgba(18,18,17,0.58)] text-[var(--text-primary)] backdrop-blur-md transition-opacity lg:absolute lg:bottom-5 lg:left-5 lg:flex lg:w-[304px] lg:flex-col lg:p-4 min-[1440px]:bottom-6 min-[1440px]:left-6 min-[1440px]:w-[380px] min-[1440px]:p-5 ${declutterClass}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-[2px]"
          style={{
            background:
              'var(--scrim-editorial-bl, linear-gradient(15deg, rgba(18,18,17,0.82) 0%, rgba(18,18,17,0.42) 45%, transparent 100%))',
          }}
        />

        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--accent-brass)]">
          {t(locale, 'plaqueKicker')}
        </p>

        <h2 className="font-display mt-1 text-[23px] leading-[1.08] font-medium tracking-tight text-[var(--text-primary)] min-[1440px]:text-[29px]">
          {t(locale, 'plaqueTitle')}
        </h2>

        <p className="mt-1.5 text-[11px] leading-snug text-[var(--text-secondary)] min-[1440px]:text-xs">
          {t(locale, 'plaqueSubtitle')}
        </p>

        {/* 3 Hairline-Divided Signature Metrics */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[rgba(245,242,235,0.12)] pt-2 text-[10px] font-medium text-[var(--text-primary)] tabular-nums min-[1440px]:mt-3 min-[1440px]:gap-x-2.5 min-[1440px]:pt-2.5 min-[1440px]:text-[11px]">
          <span>{scaleMetric}</span>
          <span aria-hidden="true" className="h-3 w-px bg-[rgba(245,242,235,0.22)]" />
          <span>1+1 – 3+1</span>
          <span aria-hidden="true" className="h-3 w-px bg-[rgba(245,242,235,0.22)]" />
          <span className="text-[var(--accent-brass)]">{t(locale, 'plaqueDeliveryMetric')}</span>
        </div>

        {/* Actions */}
        <div className="mt-2.5 flex items-center gap-1.5 min-[1440px]:mt-3 min-[1440px]:gap-2">
          <button
            type="button"
            data-testid="hero-explore-inventory-btn"
            onClick={onOpenInventory}
            className="interactive-surface inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-[2px] border border-[var(--accent-brass)] bg-[rgba(197,168,128,0.18)] px-2 text-[10px] font-medium uppercase tracking-[0.12em] whitespace-nowrap text-[var(--text-primary)] hover:bg-[var(--accent-brass)] hover:text-[var(--bg-studio)] min-[1440px]:px-3 min-[1440px]:text-[11px] min-[1440px]:tracking-[0.14em]"
          >
            {t(locale, 'plaqueExploreInventory')}
          </button>

          <button
            type="button"
            data-testid="hero-dossier-btn"
            onClick={() => onOpenDossier('architecture')}
            className="interactive-surface inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1 rounded-[2px] border border-[rgba(245,242,235,0.18)] bg-[rgba(28,27,25,0.68)] px-2 text-[10px] font-medium uppercase tracking-[0.12em] whitespace-nowrap text-[var(--text-primary)] hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)] min-[1440px]:gap-1.5 min-[1440px]:px-3 min-[1440px]:text-[11px] min-[1440px]:tracking-[0.14em]"
          >
            <span>{t(locale, 'plaqueOpenDossier')}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <p className="mt-2 text-[10px] leading-tight text-[var(--text-secondary)] min-[1440px]:mt-2.5 min-[1440px]:text-[11px]">
          {t(locale, 'plaqueHint')}
        </p>
      </aside>

      {/* Mobile & Portrait-Tablet Compact Architectural Strip (<1024px, Above TowerFloorSelectorCard, 0 Horizontal Overflow) */}
      <section
        data-testid="tower-editorial-plaque-mobile"
        aria-label={t(locale, 'plaqueKicker')}
        className={`w-full overflow-x-clip border-t border-[rgba(245,242,235,0.14)] bg-[rgba(18,18,17,0.94)] px-3.5 py-2.5 text-[var(--text-primary)] transition-opacity sm:px-5 lg:hidden ${declutterClass}`}
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--accent-brass)]">
              {t(locale, 'plaqueKicker')}
            </p>
            <p className="mt-0.5 truncate text-xs font-medium text-[var(--text-primary)] tabular-nums">
              {scaleMetric} · 1+1 – 3+1 ·{' '}
              <span className="text-[var(--accent-brass)]">
                {t(locale, 'plaqueDeliveryMetric')}
              </span>
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2 md:w-[290px]">
            <button
              type="button"
              data-testid="mobile-dossier-btn"
              onClick={() => onOpenDossier('architecture')}
              className="interactive-surface inline-flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[var(--bg-elevated)] px-2.5 text-[10px] font-medium uppercase tracking-[0.12em] whitespace-nowrap text-[var(--text-primary)] hover:border-[var(--accent-brass)] sm:text-[11px]"
            >
              <span>{t(locale, 'plaqueOpenDossier')}</span>
              <span aria-hidden="true">→</span>
            </button>

            <button
              type="button"
              data-testid="mobile-viewing-btn"
              onClick={() => onOpenDossier('viewing')}
              className="interactive-surface inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[2px] border border-[var(--accent-brass)] bg-[rgba(197,168,128,0.16)] px-2.5 text-[10px] font-medium uppercase tracking-[0.12em] whitespace-nowrap text-[var(--text-primary)] hover:bg-[var(--accent-brass)] hover:text-[var(--bg-studio)] sm:text-[11px]"
            >
              {t(locale, 'navViewingCta')}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
