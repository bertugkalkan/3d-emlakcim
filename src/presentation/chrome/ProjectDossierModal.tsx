import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { getTypologyLabel, t } from '../../domain/i18n/dictionary';
import { interpolate } from '../../domain/i18n/resolveText';
import type {
  LocaleCode,
  ProjectManifestV1,
  UnitTypology,
} from '../../domain/schema/manifest.schema';

export type DossierTab = 'architecture' | 'location' | 'viewing';

const DOSSIER_TABS: readonly DossierTab[] = ['architecture', 'location', 'viewing'];
const VIEWING_TYPOLOGIES: readonly UnitTypology[] = ['1+1', '2+1', '3+1', 'penthouse'];
const MODAL_EASE = [0.22, 1, 0.36, 1] as const;

export interface ProjectDossierModalProps {
  readonly activeTab: DossierTab | null;
  readonly manifest: ProjectManifestV1;
  readonly locale: LocaleCode;
  readonly onSelectTab: (tab: DossierTab) => void;
  readonly onClose: () => void;
}

interface ViewingSubmission {
  readonly name: string;
  readonly contact: string;
  readonly typology: UnitTypology;
}

export function ProjectDossierModal({
  activeTab,
  manifest,
  locale,
  onSelectTab,
  onClose,
}: ProjectDossierModalProps) {
  const isOpen = activeTab !== null;
  const titleId = useId();
  const nameId = useId();
  const contactId = useId();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [preferredTypology, setPreferredTypology] = useState<UnitTypology>('2+1');
  const [submission, setSubmission] = useState<ViewingSubmission | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const rafId = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });
    return () => cancelAnimationFrame(rafId);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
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

  const handleViewingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fullName.trim() || !contact.trim()) return;
    setSubmission({
      name: fullName.trim(),
      contact: contact.trim(),
      typology: preferredTypology,
    });
  };

  const tabLabel = (tab: DossierTab): string => {
    switch (tab) {
      case 'architecture':
        return t(locale, 'dossierTabArchitecture');
      case 'location':
        return t(locale, 'dossierTabLocation');
      case 'viewing':
        return t(locale, 'dossierTabViewing');
    }
  };

  const scaleBody = interpolate(t(locale, 'archScaleBody'), {
    floors: String(manifest.floors.length),
    units: String(manifest.units.length),
  });

  const landmarks = [
    { label: t(locale, 'locDist1Label'), value: t(locale, 'locDist1Value') },
    { label: t(locale, 'locDist2Label'), value: t(locale, 'locDist2Value') },
    { label: t(locale, 'locDist3Label'), value: t(locale, 'locDist3Value') },
    { label: t(locale, 'locDist4Label'), value: t(locale, 'locDist4Value') },
  ];

  return (
    <AnimatePresence>
      {isOpen && activeTab && (
        <div className="fixed inset-0 z-50 flex items-center justify-end sm:p-4 md:p-6">
          {/* Backdrop */}
          <motion.div
            key="dossier-backdrop"
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.22, ease: 'easeOut' }}
            className="fixed inset-0 bg-[rgba(12,12,11,0.74)] backdrop-blur-xs"
          />

          {/* Quiet Luxury Architectural Glass Modal */}
          <motion.section
            key="dossier-panel"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-testid="project-dossier-modal"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 28 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 28 }}
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.3,
              ease: MODAL_EASE,
            }}
            className="relative z-10 flex h-dvh w-full flex-col rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[rgba(18,18,17,0.95)] text-[var(--text-primary)] shadow-2xl backdrop-blur-xl sm:h-auto sm:max-h-[min(88dvh,760px)] sm:w-[min(94vw,36rem)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[rgba(245,242,235,0.14)] px-5 py-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--accent-brass)]">
                  {t(locale, 'dossierSubtitle')}
                </p>
                <h2
                  id={titleId}
                  className="font-display mt-0.5 text-2xl font-medium tracking-tight text-[var(--text-primary)]"
                >
                  {t(locale, 'dossierTitle')}
                </h2>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                data-testid="close-dossier-btn"
                aria-label={t(locale, 'dossierCloseLabel')}
                onClick={onClose}
                className="interactive-surface inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[var(--bg-elevated)] px-3 text-xs uppercase tracking-widest text-[var(--text-primary)] hover:border-[var(--accent-brass)]"
              >
                {t(locale, 'closeLabel')}
              </button>
            </div>

            {/* Tab Bar */}
            <div
              role="tablist"
              aria-label={t(locale, 'dossierTitle')}
              className="flex items-center gap-1 border-b border-[rgba(245,242,235,0.12)] bg-[rgba(28,27,25,0.6)] px-4"
            >
              {DOSSIER_TABS.map((tab) => {
                const selected = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    data-testid={`dossier-tab-${tab}`}
                    onClick={() => onSelectTab(tab)}
                    className={`interactive-surface relative inline-flex min-h-11 cursor-pointer items-center px-3 text-[11px] uppercase tracking-[0.14em] whitespace-nowrap ${
                      selected
                        ? 'font-semibold text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{tabLabel(tab)}</span>
                    {selected && (
                      <motion.span
                        layoutId="vespera-dossier-tab"
                        aria-hidden="true"
                        transition={{
                          duration: prefersReducedMotion ? 0.1 : 0.22,
                          ease: MODAL_EASE,
                        }}
                        className="pointer-events-none absolute right-2 bottom-0 left-2 h-[2px] bg-[var(--accent-brass)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="drawer-scroll-region safe-bottom-pad flex-1 overflow-y-auto px-5 py-5">
              {activeTab === 'architecture' && (
                <div role="tabpanel" data-testid="dossier-panel-architecture" className="space-y-3.5">
                  {[
                    {
                      kicker: '01',
                      title: t(locale, 'archFacadeTitle'),
                      body: t(locale, 'archFacadeBody'),
                    },
                    {
                      kicker: '02',
                      title: t(locale, 'archGlazingTitle'),
                      body: t(locale, 'archGlazingBody'),
                    },
                    {
                      kicker: '03',
                      title: t(locale, 'archInteriorTitle'),
                      body: t(locale, 'archInteriorBody'),
                    },
                    {
                      kicker: '04',
                      title: t(locale, 'archScaleTitle'),
                      body: scaleBody,
                    },
                  ].map((item) => (
                    <article
                      key={item.kicker}
                      className="rounded-[2px] border border-[rgba(245,242,235,0.12)] bg-[rgba(28,27,25,0.72)] p-4"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span className="text-[11px] font-medium tracking-[0.18em] text-[var(--accent-brass)] tabular-nums">
                          {item.kicker}
                        </span>
                        <h3 className="font-display text-lg font-medium text-[var(--text-primary)]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {item.body}
                      </p>
                    </article>
                  ))}
                </div>
              )}

              {activeTab === 'location' && (
                <div role="tabpanel" data-testid="dossier-panel-location" className="space-y-4">
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {t(locale, 'locLead')}
                  </p>

                  <dl className="grid grid-cols-2 gap-2.5 tabular-nums">
                    {landmarks.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-[2px] border border-[rgba(245,242,235,0.12)] bg-[rgba(28,27,25,0.72)] p-3.5"
                      >
                        <dt className="text-[11px] text-[var(--text-secondary)]">{item.label}</dt>
                        <dd className="font-display mt-1 text-2xl font-medium text-[var(--accent-brass)]">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="rounded-[2px] border border-[rgba(245,242,235,0.12)] bg-[rgba(28,27,25,0.72)] p-4">
                    <h3 className="font-display text-lg font-medium text-[var(--text-primary)]">
                      {t(locale, 'locOrientationTitle')}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {t(locale, 'locOrientationBody')}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'viewing' && (
                <div role="tabpanel" data-testid="dossier-panel-viewing" className="space-y-4">
                  {submission ? (
                    <div
                      data-testid="viewing-confirmation"
                      className="rounded-[2px] border border-[var(--accent-brass)] bg-[rgba(197,168,128,0.1)] p-5"
                    >
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
                        {t(locale, 'dossierTabViewing')}
                      </p>
                      <h3 className="font-display mt-1 text-xl font-medium text-[var(--text-primary)]">
                        {t(locale, 'viewingConfirmTitle')}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {t(locale, 'viewingConfirmBody')}
                      </p>

                      <dl className="mt-3.5 grid grid-cols-2 gap-2 border-t border-[rgba(245,242,235,0.14)] pt-3 text-xs">
                        <div>
                          <dt className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                            {t(locale, 'viewingNameLabel')}
                          </dt>
                          <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                            {submission.name}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                            {t(locale, 'viewingTypologyLabel')}
                          </dt>
                          <dd className="mt-0.5 font-medium text-[var(--accent-brass)]">
                            {getTypologyLabel(submission.typology, locale)}
                          </dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        onClick={() => {
                          setSubmission(null);
                          setFullName('');
                          setContact('');
                        }}
                        className="interactive-surface mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-[2px] border border-[rgba(245,242,235,0.2)] bg-[var(--bg-elevated)] px-4 text-xs uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-brass)]"
                      >
                        {t(locale, 'viewingNewRequestCta')}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleViewingSubmit} className="space-y-4">
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {t(locale, 'viewingLead')}
                      </p>

                      <div>
                        <label
                          htmlFor={nameId}
                          className="mb-1.5 block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                        >
                          {t(locale, 'viewingNameLabel')}
                        </label>
                        <input
                          id={nameId}
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={t(locale, 'viewingNamePlaceholder')}
                          data-testid="viewing-name-input"
                          className="min-h-11 w-full rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={contactId}
                          className="mb-1.5 block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
                        >
                          {t(locale, 'viewingContactLabel')}
                        </label>
                        <input
                          id={contactId}
                          type="text"
                          required
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder={t(locale, 'viewingContactPlaceholder')}
                          data-testid="viewing-contact-input"
                          className="min-h-11 w-full rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60"
                        />
                      </div>

                      <div>
                        <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                          {t(locale, 'viewingTypologyLabel')}
                        </span>
                        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                          {VIEWING_TYPOLOGIES.map((typ) => {
                            const selected = preferredTypology === typ;
                            return (
                              <button
                                key={typ}
                                type="button"
                                aria-pressed={selected}
                                data-testid={`viewing-typology-${typ}`}
                                onClick={() => setPreferredTypology(typ)}
                                className={`interactive-surface min-h-11 cursor-pointer rounded-[2px] border px-2 text-xs tracking-wide ${
                                  selected
                                    ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)] font-semibold text-[var(--bg-studio)]'
                                    : 'border-[rgba(245,242,235,0.14)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`}
                              >
                                {getTypologyLabel(typ, locale)}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="submit"
                        data-testid="viewing-submit-btn"
                        className="interactive-surface inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-[2px] border border-[var(--accent-brass)] bg-[var(--accent-brass)] px-4 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--bg-studio)] hover:bg-[#d2b892]"
                      >
                        {t(locale, 'viewingSubmitCta')}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
