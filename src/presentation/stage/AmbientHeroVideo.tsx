import { useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AmbientVideoRef, LocaleCode } from '../../domain/schema/manifest.schema';
import {
  isConstrainedMemoryDevice,
  isSaveDataActive,
  withBaseUrl,
  type SvgMediaRect,
} from './stageUtils';

interface NetworkInformationExtended {
  readonly saveData?: boolean;
  readonly effectiveType?: string;
}

function isSlowConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformationExtended }).connection;
  if (conn?.saveData === true) return true;
  return conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g';
}

export interface AmbientHeroVideoProps {
  readonly video: AmbientVideoRef | undefined;
  readonly mediaRect: SvgMediaRect;
  readonly posterDecoded: boolean;
  readonly locale: LocaleCode;
  readonly onVideoReadyChange: (isLive: boolean) => void;
}

/**
 * Sibling DOM `<video>` synced to `UnifiedSvgStage`'s `computeSvgMediaRect`
 * (`<= 0.5px` alignment, zero `<foreignObject>`).
 *
 * Hard skip gates:
 * - `video?.enabled !== true` -> renders nothing (0 bytes, 0 DOM nodes)
 * - `prefers-reduced-motion: reduce`, `Save-Data`, or `2g/slow-2g` -> renders nothing
 * - Error -> silent fallback to static WebP/AVIF poster (`0 console.error`)
 * - Unmount -> explicitly clears `src` and invokes `load()` to free WebKit RAM
 */
export function AmbientHeroVideo({
  video,
  mediaRect,
  posterDecoded,
  locale,
  onVideoReadyChange,
}: AmbientHeroVideoProps) {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const isPausedByUserRef = useRef(false);
  isPausedByUserRef.current = isPausedByUser;
  const [hasError, setHasError] = useState(false);
  const [useMobileTier, setUseMobileTier] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 960 || isConstrainedMemoryDevice();
  });

  const shouldSkip =
    !video ||
    video.enabled !== true ||
    prefersReducedMotion === true ||
    hasError ||
    isSaveDataActive() ||
    isSlowConnection();

  const shouldMountVideo =
    !shouldSkip && posterDecoded && mediaRect.width > 0 && mediaRect.height > 0;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      setUseMobileTier(window.innerWidth < 960 || isConstrainedMemoryDevice());
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Notify parent whenever readiness changes or video is skipped
  useEffect(() => {
    onVideoReadyChange(shouldMountVideo && isLive);
  }, [shouldMountVideo, isLive, onVideoReadyChange]);

  // Reset live flag if disabled or unmounted
  useEffect(() => {
    if (!shouldMountVideo) {
      setIsLive(false);
    }
  }, [shouldMountVideo]);

  // Auto-pause in background tabs & release decoder buffers on unmount
  useEffect(() => {
    if (!shouldMountVideo) return;
    const el = videoRef.current;
    if (!el) return;

    let frameHandle: number | null = null;
    let cancelled = false;

    const markReady = () => {
      if (!cancelled) {
        setIsLive(true);
      }
    };

    if (typeof el.requestVideoFrameCallback === 'function') {
      frameHandle = el.requestVideoFrameCallback(markReady);
    }

    const handleVisibility = () => {
      const node = videoRef.current;
      if (!node) return;
      if (document.hidden) {
        node.pause();
      } else if (!isPausedByUserRef.current) {
        void node.play().catch(() => {
          // Ignore autoplay restriction silently
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (frameHandle !== null && typeof el.cancelVideoFrameCallback === 'function') {
        try {
          el.cancelVideoFrameCallback(frameHandle);
        } catch {
          // Ignore cancellation errors on torn-down elements
        }
      }
      try {
        el.pause();
        el.removeAttribute('src');
        const sources = el.querySelectorAll('source');
        sources.forEach((srcEl) => srcEl.remove());
        el.load();
      } catch {
        // Ignore cleanup errors in synthetic DOM environments
      }
      onVideoReadyChange(false);
    };
  }, [shouldMountVideo, onVideoReadyChange]);

  const handleTogglePlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isPausedByUser || el.paused) {
      setIsPausedByUser(false);
      void el.play().catch(() => {
        setHasError(true);
      });
    } else {
      setIsPausedByUser(true);
      el.pause();
    }
  }, [isPausedByUser]);

  if (!shouldMountVideo || !video) {
    return null;
  }

  const tierSources = useMobileTier ? video.mobile : video.desktop;
  const posterUrl = withBaseUrl(useMobileTier ? video.posterW960 : video.posterW1920);
  const webmSrc = withBaseUrl(tierSources.webm);
  const mp4Src = withBaseUrl(tierSources.mp4);

  const pauseLabel =
    locale === 'tr' ? 'Arka plan videosunu duraklat' : 'Pause ambient background video';
  const playLabel =
    locale === 'tr' ? 'Arka plan videosunu oynat' : 'Play ambient background video';

  return (
    <>
      <video
        ref={videoRef}
        muted
        autoPlay
        loop
        playsInline
        preload="metadata"
        disablePictureInPicture
        poster={posterUrl}
        aria-hidden="true"
        data-testid="ambient-hero-video"
        onCanPlay={() => {
          const el = videoRef.current;
          if (el && typeof el.requestVideoFrameCallback !== 'function') {
            setIsLive(true);
          }
        }}
        onPlaying={() => {
          const el = videoRef.current;
          if (el && typeof el.requestVideoFrameCallback !== 'function') {
            setIsLive(true);
          }
        }}
        onError={() => {
          setIsLive(false);
          setHasError(true);
        }}
        style={{
          width: `${mediaRect.width}px`,
          height: `${mediaRect.height}px`,
          maxWidth: 'none',
          maxHeight: 'none',
          transform: `translate3d(${mediaRect.left}px, ${mediaRect.top}px, 0)`,
          opacity: isLive ? 1 : 0,
        }}
        className="pointer-events-none absolute top-0 left-0 z-0 max-w-none object-fill transition-opacity duration-500 ease-out"
      >
        <source src={webmSrc} type="video/webm" />
        <source src={mp4Src} type="video/mp4" />
      </video>

      {isLive && (
        <button
          type="button"
          data-testid="hero-video-toggle"
          aria-pressed={isPausedByUser}
          aria-label={isPausedByUser ? playLabel : pauseLabel}
          onClick={handleTogglePlay}
          className="glass-panel absolute right-4 bottom-4 z-20 inline-flex min-h-11 min-w-11 items-center justify-center border border-[var(--border-hairline)] bg-[rgba(18,18,17,0.78)] px-3 text-xs tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-brass)] hover:text-[var(--accent-brass)] interactive-surface cursor-pointer"
        >
          <span aria-hidden="true">{isPausedByUser ? '▶' : '❚❚'}</span>
        </button>
      )}
    </>
  );
}
