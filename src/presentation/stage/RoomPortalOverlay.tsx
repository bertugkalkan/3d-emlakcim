import { motion, useReducedMotion } from 'framer-motion';
import { useCallback, useMemo } from 'react';
import { resolveText } from '../../domain/i18n/resolveText';
import type {
  LocaleCode,
  PortalDirection,
  ProjectManifestV1,
  RoomSpatialPortal,
  RoomStyleId,
} from '../../domain/schema/manifest.schema';
import { sharedImagePrefetcher } from '../../infrastructure/media/imagePrefetcher';
import {
  DECLUTTER_MS,
  PORTAL_REVEAL_DELAY_MS,
  PORTAL_STAGGER_MS,
  REDUCED_FADE_MS,
  STAGE_EASE,
  msToSec,
} from '../motion/motionTokens';
import type { StageOriginPercent } from '../motion/useStageChoreography';
import {
  resolveCurrentViewportImageSrc,
  resolveRoomVariantDisplay,
  svgPointToViewportPercent,
  type SvgMediaRect,
} from './stageUtils';

export interface RoomPortalOverlayProps {
  readonly manifest: ProjectManifestV1;
  readonly unitId?: string;
  readonly roomId: string;
  readonly style: RoomStyleId;
  readonly furnished: boolean;
  readonly locale: LocaleCode;
  readonly containerWidth: number;
  readonly containerHeight: number;
  readonly mediaRect: SvgMediaRect;
  readonly isTransitioning: boolean;
  readonly onNavigateRoom: (
    targetRoomId: string,
    direction: PortalDirection,
    origin: StageOriginPercent,
  ) => void;
}

function getDirectionGlyph(direction: PortalDirection): {
  readonly glyph: string;
  readonly isLeading: boolean;
  readonly hoverTranslateClass: string;
} {
  switch (direction) {
    case 'left':
      return { glyph: '←', isLeading: true, hoverTranslateClass: 'group-hover:-translate-x-[3px]' };
    case 'back-left':
      return { glyph: '↙', isLeading: true, hoverTranslateClass: 'group-hover:-translate-x-[3px]' };
    case 'forward':
      return { glyph: '↑', isLeading: false, hoverTranslateClass: 'group-hover:-translate-y-[3px]' };
    case 'back-right':
      return { glyph: '↘', isLeading: false, hoverTranslateClass: 'group-hover:translate-x-[3px]' };
    case 'right':
      return { glyph: '→', isLeading: false, hoverTranslateClass: 'group-hover:translate-x-[3px]' };
  }
}

/**
 * Interactive spatial doorway chips anchored inside `DoubleBufferedRoomViewer`
 * via `computeSvgMediaRect` (`0.0px` drift across `object-cover`/`object-contain`),
 * strictly filtered to the active unit's `roomIds`, and edge-clamped on narrow mobile.
 */
export function RoomPortalOverlay({
  manifest,
  unitId,
  roomId,
  style,
  furnished,
  locale,
  containerWidth,
  containerHeight,
  mediaRect,
  isTransitioning,
  onNavigateRoom,
}: RoomPortalOverlayProps) {
  const prefersReducedMotion = useReducedMotion();

  const allowedPortals = useMemo<readonly RoomSpatialPortal[]>(() => {
    const gallery = manifest.roomGalleries[roomId];
    if (!gallery || gallery.portals.length === 0) return [];

    const unit = unitId ? manifest.units.find((u) => u.id === unitId) : undefined;
    const allowedRoomIds = unit ? new Set(unit.roomIds) : null;

    return gallery.portals.filter((portal) => {
      if (!manifest.roomGalleries[portal.targetRoomId]) return false;
      if (allowedRoomIds && !allowedRoomIds.has(portal.targetRoomId)) return false;
      return true;
    });
  }, [manifest, unitId, roomId]);

  const handlePrefetchPortal = useCallback(
    (targetRoomId: string) => {
      const targetGallery = manifest.roomGalleries[targetRoomId];
      if (!targetGallery) return;
      const resolved = resolveRoomVariantDisplay(targetGallery, style, furnished);
      const url = resolveCurrentViewportImageSrc(resolved.imageRef);
      if (url) {
        void sharedImagePrefetcher.prefetch(url);
      }
    },
    [manifest.roomGalleries, style, furnished],
  );

  if (allowedPortals.length === 0) {
    return null;
  }

  const hasMeasured = containerWidth > 0 && containerHeight > 0 && mediaRect.width > 0;
  const horizontalInset = containerWidth < 768 ? 92 : 96;
  const topInset = 76;
  const bottomInset = containerWidth < 768 ? 72 : 108;

  return (
    <div
      data-testid="room-portal-overlay"
      className={`pointer-events-none absolute inset-0 z-15 ${
        isTransitioning ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        transition: `opacity ${DECLUTTER_MS}ms ease-out`,
      }}
    >
      {allowedPortals.map((portal, index) => {
        const labelText = resolveText(portal.label, locale);
        const arrow = getDirectionGlyph(portal.direction);

        let leftPx: number;
        let topPx: number;
        let originPct: StageOriginPercent;

        if (hasMeasured) {
          const projected = svgPointToViewportPercent(
            portal.anchor,
            containerWidth,
            containerHeight,
            mediaRect,
          );
          const minX = Math.min(horizontalInset, containerWidth / 2);
          const maxX = Math.max(minX, containerWidth - horizontalInset);
          const minY = Math.min(topInset, containerHeight / 2);
          const maxY = Math.max(minY, containerHeight - bottomInset);

          leftPx = Math.max(minX, Math.min(maxX, projected.leftPx));
          topPx = Math.max(minY, Math.min(maxY, projected.topPx));
          originPct = {
            x: (leftPx / containerWidth) * 100,
            y: (topPx / containerHeight) * 100,
          };
        } else {
          leftPx = (portal.anchor.x / 1600) * 100;
          topPx = (portal.anchor.y / 900) * 100;
          originPct = { x: leftPx, y: topPx };
        }

        const ariaLabel =
          locale === 'tr' ? `${labelText} odasına geç` : `Move to ${labelText}`;

        return (
          <div
            key={`${roomId}-${portal.id}`}
            style={
              hasMeasured
                ? {
                    left: `${leftPx}px`,
                    top: `${topPx}px`,
                  }
                : {
                    left: `${leftPx}%`,
                    top: `${topPx}%`,
                  }
            }
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 6 }
              }
              animate={
                isTransitioning
                  ? { opacity: 0, y: 0 }
                  : { opacity: 1, y: 0 }
              }
              transition={{
                duration: msToSec(prefersReducedMotion ? REDUCED_FADE_MS : 240),
                delay:
                  isTransitioning || prefersReducedMotion
                    ? 0
                    : msToSec(PORTAL_REVEAL_DELAY_MS + index * PORTAL_STAGGER_MS),
                ease: STAGE_EASE,
              }}
            >
              <button
                type="button"
                data-testid={`room-portal-${portal.id}`}
                aria-label={ariaLabel}
                disabled={isTransitioning}
                onPointerEnter={() => handlePrefetchPortal(portal.targetRoomId)}
                onFocus={() => handlePrefetchPortal(portal.targetRoomId)}
                onClick={() => onNavigateRoom(portal.targetRoomId, portal.direction, originPct)}
                className="group inline-flex min-h-11 min-w-11 items-center justify-center rounded-[2px] p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A880] cursor-pointer disabled:pointer-events-none"
              >
                <span className="inline-flex items-center gap-2 rounded-[2px] border border-[rgba(245,242,235,0.22)] bg-[rgba(18,18,17,0.64)] px-3 py-1.5 text-xs font-medium tracking-wide whitespace-nowrap text-[#F5F2EB] backdrop-blur-md transition-[border-color,background-color,transform] duration-200 ease-out group-hover:border-[#C5A880] group-hover:bg-[rgba(18,18,17,0.82)] group-active:scale-[0.985]">
                  {arrow.isLeading && (
                    <span
                      aria-hidden="true"
                      className={`inline-block text-[#C5A880] transition-transform duration-200 ease-out ${arrow.hoverTranslateClass}`}
                    >
                      {arrow.glyph}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A880]"
                  />
                  <span>{labelText}</span>
                  {!arrow.isLeading && (
                    <span
                      aria-hidden="true"
                      className={`inline-block text-[#C5A880] transition-transform duration-200 ease-out ${arrow.hoverTranslateClass}`}
                    >
                      {arrow.glyph}
                    </span>
                  )}
                </span>
              </button>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
