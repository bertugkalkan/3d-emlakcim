import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { t } from '../../domain/i18n/dictionary';
import { resolveText } from '../../domain/i18n/resolveText';
import {
  COORDINATE_SPACE,
  type AmbientVideoRef,
  type LocaleCode,
  type PolygonPoints,
  type ResponsiveImageRef,
} from '../../domain/schema/manifest.schema';
import type { StageOriginPercent } from '../motion/useStageChoreography';
import { AmbientHeroVideo } from './AmbientHeroVideo';
import {
  DEFAULT_VIEWBOX,
  clampPanOffset,
  computePolygonCentroid,
  computeSvgMediaRect,
  computeZoomedViewBox,
  formatViewBox,
  resolveAdaptiveTowerFraming,
  svgPointToViewportPercent,
  useViewportImageSrc,
  type SvgMediaRect,
  type SvgViewBoxTuple,
} from './stageUtils';

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.2;
const ZOOM_STEP = 0.4;
const PAN_THRESHOLD_PX = 6;

interface StageGeometryContextValue {
  readonly notifyPolygonClick: (points: PolygonPoints) => void;
}

const StageGeometryContext = createContext<StageGeometryContextValue | null>(null);

export function useStageGeometryContext(): StageGeometryContextValue | null {
  return useContext(StageGeometryContext);
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface UnifiedSvgStageProps {
  readonly stageKey: string;
  readonly image: ResponsiveImageRef;
  readonly preserveAspectRatio: 'xMidYMid slice' | 'xMidYMid meet';
  readonly locale: LocaleCode;
  readonly ariaLabel: string;
  readonly cropViewBox?: SvgViewBoxTuple;
  readonly adaptiveTowerFraming?: boolean;
  readonly enableZoomPan?: boolean;
  readonly ambientVideo?: AmbientVideoRef;
  readonly onPolygonClickCentroid?: (origin: StageOriginPercent) => void;
  readonly defs?: ReactNode;
  readonly svgOverlayExtra?: ReactNode;
  readonly children: ReactNode;
}

export function UnifiedSvgStage({
  stageKey,
  image,
  preserveAspectRatio,
  locale,
  ariaLabel,
  cropViewBox,
  adaptiveTowerFraming = false,
  enableZoomPan = false,
  ambientVideo,
  onPolygonClickCentroid,
  defs,
  svgOverlayExtra,
  children,
}: UnifiedSvgStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const [zoom, setZoom] = useState<number>(MIN_ZOOM);
  const [pan, setPan] = useState<readonly [number, number]>([0, 0]);
  const [isDragging, setIsDragging] = useState(false);
  const [posterDecoded, setPosterDecoded] = useState(false);
  const [isVideoLive, setIsVideoLive] = useState(false);

  const imageSrc = useViewportImageSrc(image, zoom);
  const altText = resolveText(image.alt, locale);

  const dragOriginRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
    hasDragged: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);

  // Reset zoom/pan when switching stages/floors/units
  useEffect(() => {
    setZoom(MIN_ZOOM);
    setPan([0, 0]);
    dragOriginRef.current = null;
    suppressNextClickRef.current = false;
  }, [stageKey]);

  // Decode-confirm poster so AmbientHeroVideo never races LCP
  useEffect(() => {
    if (!ambientVideo?.enabled || !imageSrc || typeof window === 'undefined' || typeof Image === 'undefined') {
      return;
    }
    let cancelled = false;
    const probe = new Image();
    probe.decoding = 'async';
    probe.src = imageSrc;
    const markDecoded = () => {
      if (!cancelled) setPosterDecoded(true);
    };
    if (typeof probe.decode === 'function') {
      probe.decode().then(markDecoded).catch(markDecoded);
    } else {
      probe.onload = markDecoded;
      probe.onerror = markDecoded;
    }
    return () => {
      cancelled = true;
    };
  }, [ambientVideo?.enabled, imageSrc]);

  // Measure container synchronously before first paint + track resizes
  useIsomorphicLayoutEffect(() => {
    const node = containerRef.current;
    if (!node) {
      return;
    }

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
    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, []);

  const adaptive = adaptiveTowerFraming
    ? resolveAdaptiveTowerFraming(containerSize.width, containerSize.height)
    : null;

  const baseViewBox = adaptive ? adaptive.viewBox : (cropViewBox ?? DEFAULT_VIEWBOX);
  const activeAspectRatio = adaptive ? adaptive.preserveAspectRatio : preserveAspectRatio;
  const activeViewBox = enableZoomPan
    ? computeZoomedViewBox(baseViewBox, zoom, pan[0], pan[1])
    : baseViewBox;

  const mediaRect: SvgMediaRect = useMemo(
    () =>
      computeSvgMediaRect(
        containerSize.width,
        containerSize.height,
        activeViewBox,
        activeAspectRatio,
      ),
    [containerSize.width, containerSize.height, activeViewBox, activeAspectRatio],
  );

  const notifyPolygonClick = useCallback(
    (points: PolygonPoints) => {
      if (!onPolygonClickCentroid) return;
      const centroid = computePolygonCentroid(points);
      if (containerSize.width > 0 && containerSize.height > 0 && mediaRect.width > 0) {
        const projected = svgPointToViewportPercent(
          centroid,
          containerSize.width,
          containerSize.height,
          mediaRect,
        );
        onPolygonClickCentroid({ x: projected.xPct, y: projected.yPct });
      } else {
        onPolygonClickCentroid({
          x: (centroid.x / COORDINATE_SPACE.width) * 100,
          y: (centroid.y / COORDINATE_SPACE.height) * 100,
        });
      }
    },
    [onPolygonClickCentroid, containerSize.width, containerSize.height, mediaRect],
  );

  const geometryContextValue = useMemo<StageGeometryContextValue>(
    () => ({ notifyPolygonClick }),
    [notifyPolygonClick],
  );

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => {
      const next = Math.min(MAX_ZOOM, Math.round((prev + ZOOM_STEP) * 10) / 10);
      setPan((p) => clampPanOffset(baseViewBox, next, p[0], p[1]));
      return next;
    });
  }, [baseViewBox]);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Math.round((prev - ZOOM_STEP) * 10) / 10);
      setPan((p) => (next <= MIN_ZOOM ? [0, 0] : clampPanOffset(baseViewBox, next, p[0], p[1])));
      return next;
    });
  }, [baseViewBox]);

  const handleZoomReset = useCallback(() => {
    setZoom(MIN_ZOOM);
    setPan([0, 0]);
  }, []);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!enableZoomPan || zoom <= MIN_ZOOM) return;
      if ((event.target as HTMLElement | null)?.closest('[data-zoom-controls="true"]')) {
        return;
      }
      dragOriginRef.current = {
        pointerId: event.pointerId,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startPanX: pan[0],
        startPanY: pan[1],
        hasDragged: false,
      };
      suppressNextClickRef.current = false;
    },
    [enableZoomPan, zoom, pan],
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const origin = dragOriginRef.current;
      if (!origin || origin.pointerId !== event.pointerId || zoom <= MIN_ZOOM) return;

      const dx = event.clientX - origin.startClientX;
      const dy = event.clientY - origin.startClientY;

      if (!origin.hasDragged && Math.hypot(dx, dy) > PAN_THRESHOLD_PX) {
        origin.hasDragged = true;
        suppressNextClickRef.current = true;
        setIsDragging(true);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Synthetic pointer events in tests may not support capture
        }
      }

      if (origin.hasDragged && containerSize.width > 0 && containerSize.height > 0) {
        const [, , viewW, viewH] = activeViewBox;
        const scale = Math.max(viewW / containerSize.width, viewH / containerSize.height);
        const nextPan = clampPanOffset(
          baseViewBox,
          zoom,
          origin.startPanX - dx * scale,
          origin.startPanY - dy * scale,
        );
        setPan(nextPan);
      }
    },
    [zoom, containerSize.width, containerSize.height, activeViewBox, baseViewBox],
  );

  const handlePointerEnd = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== event.pointerId) return;
    if (origin.hasDragged) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
    dragOriginRef.current = null;
    setIsDragging(false);
  }, []);

  const handleClickCapture = useCallback((event: MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      event.stopPropagation();
      event.preventDefault();
    }
  }, []);

  // D2=A Upper Facade Sharpness Mask: keeps 2560w AVIF building facade crisp (y=0..620)
  // while feathering smoothly (620..680) into the live z-0 video below.
  const facadeMaskY = ambientVideo?.upperFacadeMaskY ?? 640;
  const maskFeatherStart = Math.max(0, facadeMaskY - 20);
  const maskFeatherEnd = Math.min(COORDINATE_SPACE.height, facadeMaskY + 40);
  const safeKey = stageKey.replace(/[^a-zA-Z0-9_-]/g, '');
  const facadeMaskId = `vespera-facade-mask-${safeKey}`;
  const facadeGradId = `vespera-facade-grad-${safeKey}`;
  const applyFacadeMask = Boolean(ambientVideo?.enabled && isVideoLive);

  return (
    <StageGeometryContext.Provider value={geometryContextValue}>
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClickCapture={handleClickCapture}
        style={{ touchAction: enableZoomPan && zoom > MIN_ZOOM ? 'none' : 'auto' }}
        className={`relative h-full w-full overflow-hidden bg-[var(--bg-studio)] ${
          enableZoomPan && zoom > MIN_ZOOM
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : ''
        }`}
      >
        <AmbientHeroVideo
          video={ambientVideo}
          mediaRect={mediaRect}
          posterDecoded={posterDecoded}
          locale={locale}
          onVideoReadyChange={setIsVideoLive}
        />

        <svg
          viewBox={formatViewBox(activeViewBox)}
          preserveAspectRatio={activeAspectRatio}
          role="group"
          aria-label={ariaLabel}
          data-testid={`svg-stage-${stageKey}`}
          className="relative z-1 block h-full w-full select-none"
        >
          <title>{altText}</title>
          {(defs || ambientVideo?.enabled) && (
            <defs>
              {defs}
              {ambientVideo?.enabled && (
                <>
                  <linearGradient
                    id={facadeGradId}
                    gradientUnits="userSpaceOnUse"
                    x1="0"
                    y1={maskFeatherStart}
                    x2="0"
                    y2={maskFeatherEnd}
                  >
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>
                  <mask
                    id={facadeMaskId}
                    maskUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width={COORDINATE_SPACE.width}
                    height={COORDINATE_SPACE.height}
                  >
                    <rect
                      x="0"
                      y="0"
                      width={COORDINATE_SPACE.width}
                      height={maskFeatherStart}
                      fill="#FFFFFF"
                    />
                    <rect
                      x="0"
                      y={maskFeatherStart}
                      width={COORDINATE_SPACE.width}
                      height={Math.max(1, maskFeatherEnd - maskFeatherStart)}
                      fill={`url(#${facadeGradId})`}
                    />
                  </mask>
                </>
              )}
            </defs>
          )}
          <image
            href={imageSrc}
            x={0}
            y={0}
            width={COORDINATE_SPACE.width}
            height={COORDINATE_SPACE.height}
            preserveAspectRatio="none"
            mask={applyFacadeMask ? `url(#${facadeMaskId})` : undefined}
            onLoad={() => setPosterDecoded(true)}
          />
          <g>{children}</g>
          {svgOverlayExtra}
        </svg>

        {enableZoomPan && (
          <div
            role="group"
            aria-label={t(locale, 'zoomGroupLabel')}
            data-zoom-controls="true"
            data-testid="stage-zoom-controls"
            className="glass-panel absolute top-16 right-4 z-20 inline-flex items-center border border-[var(--border-hairline)] bg-[rgba(18,18,17,0.84)] text-xs"
          >
            <button
              type="button"
              data-testid="stage-zoom-in"
              aria-label={t(locale, 'zoomInLabel')}
              disabled={zoom >= MAX_ZOOM}
              onClick={handleZoomIn}
              className="min-h-11 min-w-11 px-3 font-medium text-[var(--text-primary)] hover:text-[var(--accent-brass)] disabled:opacity-40 interactive-surface cursor-pointer disabled:cursor-not-allowed"
            >
              +
            </button>
            <button
              type="button"
              data-testid="stage-zoom-out"
              aria-label={t(locale, 'zoomOutLabel')}
              disabled={zoom <= MIN_ZOOM}
              onClick={handleZoomOut}
              className="min-h-11 min-w-11 border-l border-[var(--border-hairline)] px-3 font-medium text-[var(--text-primary)] hover:text-[var(--accent-brass)] disabled:opacity-40 interactive-surface cursor-pointer disabled:cursor-not-allowed"
            >
              −
            </button>
            {zoom > MIN_ZOOM && (
              <button
                type="button"
                data-testid="stage-zoom-reset"
                onClick={handleZoomReset}
                className="min-h-11 border-l border-[var(--border-hairline)] px-3 text-[11px] uppercase tracking-wider text-[var(--accent-brass)] hover:bg-[var(--accent-brass-fill)] interactive-surface cursor-pointer tabular-nums"
              >
                {t(locale, 'zoomResetLabel')} ({zoom.toFixed(1)}×)
              </button>
            )}
          </div>
        )}
      </div>
    </StageGeometryContext.Provider>
  );
}
