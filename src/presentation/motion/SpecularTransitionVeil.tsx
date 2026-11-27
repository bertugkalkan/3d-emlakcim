import { motion, useReducedMotion } from 'framer-motion';
import { STAGE_EASE, msToSec } from './motionTokens';
import type { StageOriginPercent } from './useStageChoreography';

export interface SpecularTransitionVeilProps {
  readonly triggerSeq: number;
  readonly origin: StageOriginPercent;
  readonly peakOpacity?: number;
  readonly durationMs?: number;
}

/**
 * Subtle 2700K Champagne Brass radial cross-dissolve veil.
 * Strictly GPU opacity-only (zero `filter: blur()`), pointer-events-none,
 * and completely suppressed under `prefers-reduced-motion: reduce`.
 */
export function SpecularTransitionVeil({
  triggerSeq,
  origin,
  peakOpacity = 0.16,
  durationMs = 420,
}: SpecularTransitionVeilProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion || triggerSeq <= 0) {
    return null;
  }

  return (
    <motion.div
      key={triggerSeq}
      aria-hidden="true"
      data-testid="specular-transition-veil"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, peakOpacity, 0] }}
      transition={{
        duration: msToSec(durationMs),
        times: [0, 0.36, 1],
        ease: STAGE_EASE,
      }}
      className="pointer-events-none absolute inset-0 z-15"
      style={{
        backgroundImage: `radial-gradient(circle at ${origin.x}% ${origin.y}%, rgba(230, 207, 168, 0.28) 0%, rgba(197, 168, 128, 0.1) 42%, rgba(18, 18, 17, 0.3) 100%)`,
      }}
    />
  );
}
