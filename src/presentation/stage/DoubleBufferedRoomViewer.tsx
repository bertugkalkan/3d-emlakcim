import { motion, useReducedMotion } from 'framer-motion';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { getStyleLabel, t } from '../../domain/i18n/dictionary';
import { resolveText } from '../../domain/i18n/resolveText';
import {
  COORDINATE_SPACE,
  type LocaleCode,
  type PortalDirection,
  type ProjectManifestV1,
  type RoomStyleId,
} from '../../domain/schema/manifest.schema';
import {
  REDUCED_FADE_MS,
  ROOM_GLIDE_MS,
  ROOM_GLIDE_PRESETS,
  STAGE_EASE,
  STYLE_CROSSFADE_MS,
  msToSec,
  type RoomGlideDirection,
} from '../motion/motionTokens';
import { SpecularTransitionVeil } from '../motion/SpecularTransitionVeil';
import type { StageOriginPercent } from '../motion/useStageChoreography';
import { RoomPortalOverlay } from './RoomPortalOverlay';
import {
  DEFAULT_VIEWBOX,
  computeSvgMediaRect,
  resolveRoomVariantDisplay,
  useViewportImageSrc,
  type SvgMediaRect,
} from './stageUtils';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface DoubleBufferedRoomViewerProps {
  readonly manifest: ProjectManifestV1;
  readonly unitId?: string;
  readonly roomId: string;
  readonly style: RoomStyleId;
  readonly furnished: boolean;
  readonly locale: LocaleCode;
  readonly glideDirection?: RoomGlideDirection;
  readonly isStageTransitioning?: boolean;
  readonly onNavigateRoom?: (
    targetRoomId: string,
    direction: PortalDirection,
    origin: StageOriginPercent,
  ) => void;
}

type FrameTransitionKind = 'initial' | 'style-crossfade' | 'room-glide';

interface RoomFrame {
  readonly id: number;
  readonly roomId: string;
  readonly roomName: string;
  readonly src: string;
  readonly alt: string;
  readonly isPendingConcept: boolean;
  readonly styleLabel: string;
  readonly transitionKind: FrameTransitionKind;
  readonly glideDirection: RoomGlideDirection;
}

const FALLBACK_IMAGE_REF = {
  w1920: '',
  w960: '',
  width: COORDINATE_SPACE.width,
  height: COORDINATE_SPACE.height,
  alt: { tr: '', en: '' },
  isGenerated: true,
} as const;

/**
 * True dual-slot (`activeFrame` + `outgoingFrame`, strictly <= 2 `<img>` DOM nodes)
 * GPU-composited room viewer:
 * - Same-room style / empty-shell switches: off-screen `Image.decode()` + 320ms
 *   pure opacity crossfade (0 black frames, 0 camera jump, race-safe seq cancel).
 * - Room-to-room spatial portal glides: 110ms pre-motion declutter + 460ms
 *   directional camera push + 2700K radial veil + `aria-live="polite"` announcement.
 */
export function DoubleBufferedRoomViewer({
  manifest,
  unitId,
  roomId,
  style,
  furnished,
  locale,
  glideDirection = 'neutral',
  isStageTransitioning = false,
  onNavigateRoom,
}: DoubleBufferedRoomViewerProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const gallery = manifest.roomGalleries[roomId];
  const fallbackEmpty = gallery?.variants.empty;
  const resolved = gallery
    ? resolveRoomVariantDisplay(gallery, style, furnished)
    : undefined;

  const targetImageRef = resolved?.imageRef ?? fallbackEmpty;
  const targetSrc = useViewportImageSrc(targetImageRef ?? FALLBACK_IMAGE_REF);
  const targetAlt = targetImageRef ? resolveText(targetImageRef.alt, locale) : '';
  const targetRoomName = gallery ? resolveText(gallery.name, locale) : roomId;
  const targetStyleLabel = furnished
    ? getStyleLabel(style, locale)
    : t(locale, 'emptyShellLabel');
  const targetPending = resolved?.isPendingConcept ?? false;

  const requestSeqRef = useRef(0);
  const frameIdRef = useRef(1);
  const lastPortalOriginRef = useRef<StageOriginPercent>({ x: 50, y: 50 });
  const pendingDirectionRef = useRef<RoomGlideDirection>(glideDirection);
  pendingDirectionRef.current = glideDirection;

  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [isCoverMode, setIsCoverMode] = useState(true);

  const [activeFrame, setActiveFrame] = useState<RoomFrame>(() => ({
    id: frameIdRef.current,
    roomId,
    roomName: targetRoomName,
    src: targetSrc,
    alt: targetAlt,
    isPendingConcept: targetPending,
    styleLabel: targetStyleLabel,
    transitionKind: 'initial',
    glideDirection: 'neutral',
  }));
  const [outgoingFrame, setOutgoingFrame] = useState<RoomFrame | null>(null);
  const [isRoomDecluttering, setIsRoomDecluttering] = useState(false);
  const [roomVeil, setRoomVeil] = useState<{
    readonly seq: number;
    readonly origin: StageOriginPercent;
  }>({
    seq: 0,
    origin: { x: 50, y: 50 },
  });
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const activeFrameRef = useRef(activeFrame);
  activeFrameRef.current = activeFrame;

  // Measure container synchronously for 0.0px RoomPortalOverlay alignment
  useIsomorphicLayoutEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateSize = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setContainerSize((prev) =>
          Math.abs(prev.width - rect.width) < 1 && Math.abs(prev.height - rect.height) < 1
            ? prev
            : { width: rect.width, height: rect.height },
        );
      }
    };

    updateSize();
    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const mediaRect: SvgMediaRect = useMemo(
    () =>
      computeSvgMediaRect(
        containerSize.width,
        containerSize.height,
        DEFAULT_VIEWBOX,
        isCoverMode ? 'xMidYMid slice' : 'xMidYMid meet',
      ),
    [containerSize.width, containerSize.height, isCoverMode],
  );

  // Dual-slot decode & commit effect (race-safe under 50ms rapid clicking)
  useEffect(() => {
    if (!targetSrc) return;

    const current = activeFrameRef.current;
    if (targetSrc === current.src && roomId === current.roomId) {
      if (
        current.alt !== targetAlt ||
        current.isPendingConcept !== targetPending ||
        current.styleLabel !== targetStyleLabel ||
        current.roomName !== targetRoomName
      ) {
        setActiveFrame({
          ...current,
          roomName: targetRoomName,
          alt: targetAlt,
          isPendingConcept: targetPending,
          styleLabel: targetStyleLabel,
        });
      }
      return;
    }

    const seq = ++requestSeqRef.current;
    let cancelled = false;
    const isRoomChange = roomId !== current.roomId;
    const direction = isRoomChange ? pendingDirectionRef.current : 'neutral';

    if (isRoomChange) {
      setIsRoomDecluttering(true);
    }

    const loader = new Image();
    loader.decoding = 'async';
    loader.src = targetSrc;

    const commitFrame = () => {
      if (cancelled || seq !== requestSeqRef.current) return;
      const prevFrame = activeFrameRef.current;
      const nextId = ++frameIdRef.current;

      setOutgoingFrame(prevFrame);
      setActiveFrame({
        id: nextId,
        roomId,
        roomName: targetRoomName,
        src: targetSrc,
        alt: targetAlt,
        isPendingConcept: targetPending,
        styleLabel: targetStyleLabel,
        transitionKind: isRoomChange ? 'room-glide' : 'style-crossfade',
        glideDirection: direction,
      });

      if (isRoomChange) {
        setRoomVeil((prev) => ({
          seq: prev.seq + 1,
          origin: lastPortalOriginRef.current,
        }));
        setLiveAnnouncement(
          locale === 'tr'
            ? `${targetRoomName} odasına geçildi`
            : `Entered ${targetRoomName}`,
        );
      }
    };

    if (typeof loader.decode === 'function') {
      loader
        .decode()
        .then(commitFrame)
        .catch(() => {
          // Never drop the currently painted valid frame if decoding fails
          if (!cancelled && seq === requestSeqRef.current) {
            setIsRoomDecluttering(false);
          }
        });
    } else {
      loader.onload = commitFrame;
      loader.onerror = () => {
        if (!cancelled && seq === requestSeqRef.current) {
          setIsRoomDecluttering(false);
        }
      };
    }

    return () => {
      cancelled = true;
    };
  }, [roomId, targetSrc, targetAlt, targetPending, targetStyleLabel, targetRoomName, locale]);

  // Safety cleanup timer in case Framer Motion's onAnimationComplete is skipped
  useEffect(() => {
    if (!outgoingFrame) {
      setIsRoomDecluttering(false);
      return;
    }
    const maxDurationMs =
      activeFrame.transitionKind === 'room-glide' ? ROOM_GLIDE_MS : STYLE_CROSSFADE_MS;
    const safetyMs = (prefersReducedMotion ? REDUCED_FADE_MS : maxDurationMs) + 120;
    const timer = window.setTimeout(() => {
      setOutgoingFrame(null);
      setIsRoomDecluttering(false);
    }, safetyMs);
    return () => window.clearTimeout(timer);
  }, [outgoingFrame, activeFrame.id, activeFrame.transitionKind, prefersReducedMotion]);

  const handlePortalNavigate = useCallback(
    (targetRoomId: string, direction: PortalDirection, origin: StageOriginPercent) => {
      lastPortalOriginRef.current = origin;
      pendingDirectionRef.current = direction;
      setIsRoomDecluttering(true);
      onNavigateRoom?.(targetRoomId, direction, origin);
    },
    [onNavigateRoom],
  );

  const handleTransitionComplete = useCallback(
    (completedFrameId: number) => {
      if (completedFrameId !== activeFrameRef.current.id) return;
      setOutgoingFrame(null);
      setIsRoomDecluttering(false);
    },
    [],
  );

  if (!gallery || !activeFrame.src) {
    return null;
  }

  const fitClass = isCoverMode ? 'object-cover' : 'object-contain';
  const isAnimatingSwap = outgoingFrame !== null;
  const isRoomGlide = activeFrame.transitionKind === 'room-glide';
  const preset = ROOM_GLIDE_PRESETS[activeFrame.glideDirection];
  const transitionDurationSec = msToSec(
    prefersReducedMotion
      ? REDUCED_FADE_MS
      : isRoomGlide
        ? ROOM_GLIDE_MS
        : STYLE_CROSSFADE_MS,
  );

  const shouldUseSpatialGlide = !prefersReducedMotion && isRoomGlide && isAnimatingSwap;
  const portalsHidden = isStageTransitioning || isRoomDecluttering || isAnimatingSwap;

  return (
    <div
      ref={containerRef}
      data-testid="double-buffered-room-viewer"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--bg-studio)]"
    >
      {/* Outgoing Buffer Slot (strictly unmounted once swap completes -> max 2 <img> nodes) */}
      {outgoingFrame && (
        <motion.img
          key={`outgoing-${outgoingFrame.id}`}
          src={outgoingFrame.src}
          alt=""
          aria-hidden="true"
          width={COORDINATE_SPACE.width}
          height={COORDINATE_SPACE.height}
          decoding="async"
          initial={{ opacity: 1, x: '0%', y: '0%', scale: 1 }}
          animate={
            shouldUseSpatialGlide
              ? {
                  opacity: 0,
                  x: preset.exitX,
                  y: preset.exitY,
                  scale: preset.exitScale,
                }
              : {
                  opacity: 1,
                  x: '0%',
                  y: '0%',
                  scale: 1,
                }
          }
          transition={{
            duration: transitionDurationSec,
            ease: STAGE_EASE,
          }}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute inset-0 z-0 h-full w-full select-none ${fitClass}`}
        />
      )}

      {/* Active Buffer Slot */}
      <motion.img
        key={`active-${activeFrame.id}`}
        src={activeFrame.src}
        alt={activeFrame.alt}
        width={COORDINATE_SPACE.width}
        height={COORDINATE_SPACE.height}
        decoding="async"
        fetchPriority="high"
        data-testid="room-stage-image"
        initial={
          isAnimatingSwap
            ? shouldUseSpatialGlide
              ? {
                  opacity: 0,
                  x: preset.enterX,
                  y: preset.enterY,
                  scale: preset.enterScale,
                }
              : { opacity: 0, x: '0%', y: '0%', scale: 1 }
            : false
        }
        animate={{ opacity: 1, x: '0%', y: '0%', scale: 1 }}
        transition={{
          duration: transitionDurationSec,
          ease: STAGE_EASE,
        }}
        onAnimationComplete={() => {
          if (isAnimatingSwap) {
            handleTransitionComplete(activeFrame.id);
          }
        }}
        style={{ willChange: isAnimatingSwap ? 'transform, opacity' : 'auto' }}
        className={`relative z-1 h-full w-full select-none ${fitClass}`}
      />

      {/* Local 2700K Radial Veil on Room-to-Room Glide */}
      <SpecularTransitionVeil
        triggerSeq={roomVeil.seq}
        origin={roomVeil.origin}
        peakOpacity={0.12}
        durationMs={420}
      />

      {/* Interactive Spatial Doorway Portals */}
      {onNavigateRoom && (
        <RoomPortalOverlay
          manifest={manifest}
          unitId={unitId}
          roomId={activeFrame.roomId}
          style={style}
          furnished={furnished}
          locale={locale}
          containerWidth={containerSize.width}
          containerHeight={containerSize.height}
          mediaRect={mediaRect}
          isTransitioning={portalsHidden}
          onNavigateRoom={handlePortalNavigate}
        />
      )}

      {/* Fit / Fill Frame Toggle (offset below slim 52px floating TopEditorialBar) */}
      <button
        type="button"
        data-testid="room-fit-toggle-btn"
        aria-pressed={!isCoverMode}
        onClick={() => setIsCoverMode((prev) => !prev)}
        className="glass-panel absolute top-16 right-4 z-20 inline-flex min-h-11 items-center border border-[var(--border-hairline)] bg-[rgba(18,18,17,0.84)] px-3 text-xs tracking-wide text-[var(--text-primary)] hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)] interactive-surface cursor-pointer"
      >
        {isCoverMode ? t(locale, 'roomFitContain') : t(locale, 'roomFitFill')}
      </button>

      {activeFrame.isPendingConcept && (
        <div
          role="status"
          aria-live="polite"
          data-testid="concept-pending-banner"
          className="glass-panel absolute top-16 left-1/2 z-15 w-[min(92vw,34rem)] -translate-x-1/2 px-4 py-2.5 text-center text-xs tracking-wide text-[var(--text-primary)]"
        >
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[var(--accent-brass)]" />
          <span>{t(locale, 'conceptPendingNote')}</span>
        </div>
      )}

      {/* Screen-reader room arrival announcer */}
      <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
        {liveAnnouncement}
      </div>
    </div>
  );
}
