import { motion, useReducedMotion } from 'framer-motion';
import { getStyleLabel, t } from '../../domain/i18n/dictionary';
import type {
  LocaleCode,
  ProjectManifestV1,
  RoomStyleId,
} from '../../domain/schema/manifest.schema';

const STYLES: readonly RoomStyleId[] = ['modern-luxury', 'minimalist', 'japandi'];
const STYLE_INDICATOR_EASE = [0.22, 1, 0.36, 1] as const;

export interface RoomStyleToolbarProps {
  readonly manifest: ProjectManifestV1;
  readonly unitId: string;
  readonly activeRoomId: string;
  readonly activeStyle: RoomStyleId;
  readonly furnished: boolean;
  readonly locale: LocaleCode;
  readonly isTransitioning?: boolean;
  readonly onSelectRoom?: (roomId: string, style?: RoomStyleId, furnished?: boolean) => void;
  readonly onSetRoomStyle: (style: RoomStyleId) => void;
  readonly onSetFurnished: (furnished: boolean) => void;
}

export function RoomStyleToolbar({
  manifest,
  activeRoomId,
  activeStyle,
  furnished,
  locale,
  isTransitioning = false,
  onSetRoomStyle,
  onSetFurnished,
}: RoomStyleToolbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const activeRoom = manifest.roomGalleries[activeRoomId];
  const activeVariant = activeRoom?.variants[activeStyle];
  const isActiveStylePending = Boolean(furnished && activeVariant && !activeVariant.isGenerated);

  return (
    <div
      data-testid="room-style-toolbar"
      className={`w-full transition-opacity md:w-auto ${
        isTransitioning
          ? 'pointer-events-none opacity-0 duration-[110ms]'
          : 'pointer-events-auto opacity-100 duration-[220ms]'
      }`}
    >
      {/* Subtle pending concept caption when selected Faz B style falls back to empty shell */}
      {isActiveStylePending && (
        <p
          data-testid="room-style-pending-label"
          className="mb-1.5 text-left text-[11px] tracking-wide text-[var(--accent-brass)] drop-shadow-[0_1px_2px_rgba(18,18,17,0.9)] md:text-right"
        >
          {getStyleLabel(activeStyle, locale)} · {t(locale, 'stylePendingTag')}
        </p>
      )}

      {/* Floating Smoked-Glass Style Rail */}
      <div className="flex w-full items-center justify-between gap-1 overflow-x-auto rounded-[2px] border border-[rgba(245,242,235,0.16)] bg-[rgba(18,18,17,0.68)] px-1.5 py-1 backdrop-blur-md md:inline-flex md:w-auto md:justify-start">
        <div
          role="group"
          aria-label={t(locale, 'ariaStyleGroup')}
          className="flex shrink-0 items-center gap-0.5"
        >
          {STYLES.map((styleId) => {
            const active = furnished && activeStyle === styleId;
            const variant = activeRoom?.variants[styleId];
            const isPending = Boolean(variant && !variant.isGenerated);

            return (
              <button
                key={styleId}
                type="button"
                data-testid={`style-btn-${styleId}`}
                aria-pressed={active}
                title={isPending ? t(locale, 'stylePendingTag') : undefined}
                onClick={() => {
                  if (!furnished) onSetFurnished(true);
                  onSetRoomStyle(styleId);
                }}
                className={`interactive-surface relative inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 px-3 text-xs tracking-wide whitespace-nowrap ${
                  active
                    ? 'font-semibold text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{getStyleLabel(styleId, locale)}</span>
                {isPending && (
                  <span
                    data-testid={`style-pending-dot-${styleId}`}
                    aria-label={t(locale, 'stylePendingTag')}
                    className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--text-secondary)]/65"
                  />
                )}
                {active && (
                  <motion.span
                    layoutId="vespera-active-style"
                    aria-hidden="true"
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : 0.24,
                      ease: STYLE_INDICATOR_EASE,
                    }}
                    className="pointer-events-none absolute right-2 bottom-0.5 left-2 h-[2px] bg-[var(--accent-brass)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Hairline vertical divider */}
        <span
          aria-hidden="true"
          className="mx-1 h-5 w-px shrink-0 bg-[rgba(245,242,235,0.16)]"
        />

        {/* Empty Shell Toggle */}
        <button
          type="button"
          data-testid="empty-shell-toggle"
          aria-pressed={!furnished}
          aria-label={t(locale, 'ariaFurnishedToggle')}
          onClick={() => onSetFurnished(!furnished)}
          className={`interactive-surface relative inline-flex min-h-11 shrink-0 cursor-pointer items-center px-3 text-xs tracking-wide whitespace-nowrap ${
            !furnished
              ? 'font-semibold text-[var(--text-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <span>{t(locale, 'emptyShellLabel')}</span>
          {!furnished && (
            <motion.span
              layoutId="vespera-active-style"
              aria-hidden="true"
              transition={{
                duration: prefersReducedMotion ? 0.1 : 0.24,
                ease: STYLE_INDICATOR_EASE,
              }}
              className="pointer-events-none absolute right-2 bottom-0.5 left-2 h-[2px] bg-[var(--accent-brass)]"
            />
          )}
        </button>
      </div>
    </div>
  );
}
