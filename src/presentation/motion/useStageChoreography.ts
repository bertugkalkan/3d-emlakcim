import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { PortalDirection } from '../../domain/schema/manifest.schema';
import {
  DECLUTTER_MS,
  DRILL_IN_MS,
  PULL_OUT_MS,
  REDUCED_FADE_MS,
  ROOM_GLIDE_MS,
  type RoomGlideDirection,
} from './motionTokens';

export type StageTransitionMode = 'drill-in' | 'pull-out' | 'room-glide' | 'instant';

export interface StageOriginPercent {
  readonly x: number;
  readonly y: number;
}

export interface StageTransitionMeta {
  readonly mode: StageTransitionMode;
  readonly origin: StageOriginPercent;
  readonly seq: number;
  readonly roomGlideDirection?: RoomGlideDirection;
}

export interface SpecularVeilTrigger {
  readonly seq: number;
  readonly origin: StageOriginPercent;
  readonly peakOpacity: number;
  readonly durationMs: number;
}

export interface StageChoreographyApi {
  readonly meta: StageTransitionMeta;
  readonly isTransitioning: boolean;
  readonly veilTrigger: SpecularVeilTrigger;
  readonly beginDrillIn: (origin?: StageOriginPercent) => void;
  readonly beginPullOut: () => void;
  readonly beginResetToTower: () => void;
  readonly beginRoomGlide: (direction?: PortalDirection, origin?: StageOriginPercent) => void;
  readonly resetOriginStack: () => void;
}

const CENTER_ORIGIN: StageOriginPercent = { x: 50, y: 50 };

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(8, Math.min(92, Math.round(value * 10) / 10));
}

function normalizeOrigin(origin?: StageOriginPercent): StageOriginPercent {
  if (!origin) return CENTER_ORIGIN;
  return {
    x: clampPercent(origin.x),
    y: clampPercent(origin.y),
  };
}

/**
 * Presentation-layer motion state tracking polygon-centroid origins across the
 * 4-stage spine (`TOWER -> FLOOR_PLATE -> APARTMENT_3D -> ROOM_VIEW`), pre-motion
 * declutter timing (`DECLUTTER_MS`), and the 2700K specular cross-dissolve veil.
 */
export function useStageChoreography(): StageChoreographyApi {
  const prefersReducedMotion = useReducedMotion();
  const originStackRef = useRef<StageOriginPercent[]>([]);
  const seqRef = useRef(0);
  const settleTimerRef = useRef<number | null>(null);

  const [meta, setMeta] = useState<StageTransitionMeta>({
    mode: 'instant',
    origin: CENTER_ORIGIN,
    seq: 0,
  });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [veilTrigger, setVeilTrigger] = useState<SpecularVeilTrigger>({
    seq: 0,
    origin: CENTER_ORIGIN,
    peakOpacity: 0.16,
    durationMs: DRILL_IN_MS,
  });

  const clearTimer = useCallback(() => {
    if (settleTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const scheduleTransitionWindow = useCallback(
    (durationMs: number) => {
      clearTimer();
      const effectiveMs = prefersReducedMotion ? REDUCED_FADE_MS : durationMs;
      setIsTransitioning(true);
      if (typeof window !== 'undefined') {
        settleTimerRef.current = window.setTimeout(() => {
          settleTimerRef.current = null;
          setIsTransitioning(false);
        }, Math.max(DECLUTTER_MS, effectiveMs));
      } else {
        setIsTransitioning(false);
      }
    },
    [clearTimer, prefersReducedMotion],
  );

  const beginDrillIn = useCallback(
    (origin?: StageOriginPercent) => {
      const normalized = normalizeOrigin(origin);
      originStackRef.current.push(normalized);
      const seq = ++seqRef.current;

      setMeta({
        mode: 'drill-in',
        origin: normalized,
        seq,
      });
      setVeilTrigger({
        seq,
        origin: normalized,
        peakOpacity: 0.16,
        durationMs: Math.min(440, DRILL_IN_MS),
      });
      scheduleTransitionWindow(DRILL_IN_MS);
    },
    [scheduleTransitionWindow],
  );

  const beginPullOut = useCallback(() => {
    const popped = originStackRef.current.pop() ?? CENTER_ORIGIN;
    const seq = ++seqRef.current;

    setMeta({
      mode: 'pull-out',
      origin: popped,
      seq,
    });
    setVeilTrigger({
      seq,
      origin: popped,
      peakOpacity: 0.12,
      durationMs: Math.min(380, PULL_OUT_MS),
    });
    scheduleTransitionWindow(PULL_OUT_MS);
  }, [scheduleTransitionWindow]);

  const beginResetToTower = useCallback(() => {
    const popped = originStackRef.current[0] ?? CENTER_ORIGIN;
    originStackRef.current = [];
    const seq = ++seqRef.current;

    setMeta({
      mode: 'pull-out',
      origin: popped,
      seq,
    });
    setVeilTrigger({
      seq,
      origin: popped,
      peakOpacity: 0.12,
      durationMs: Math.min(380, PULL_OUT_MS),
    });
    scheduleTransitionWindow(PULL_OUT_MS);
  }, [scheduleTransitionWindow]);

  const beginRoomGlide = useCallback(
    (direction?: PortalDirection, origin?: StageOriginPercent) => {
      const normalized = normalizeOrigin(origin);
      const seq = ++seqRef.current;

      setMeta({
        mode: 'room-glide',
        origin: normalized,
        seq,
        roomGlideDirection: direction ?? 'neutral',
      });
      setVeilTrigger({
        seq,
        origin: normalized,
        peakOpacity: 0.12,
        durationMs: Math.min(420, ROOM_GLIDE_MS),
      });
      scheduleTransitionWindow(ROOM_GLIDE_MS);
    },
    [scheduleTransitionWindow],
  );

  const resetOriginStack = useCallback(() => {
    originStackRef.current = [];
  }, []);

  return {
    meta,
    isTransitioning,
    veilTrigger,
    beginDrillIn,
    beginPullOut,
    beginResetToTower,
    beginRoomGlide,
    resetOriginStack,
  };
}
