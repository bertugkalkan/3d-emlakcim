import type { PortalDirection } from '../../domain/schema/manifest.schema';

/**
 * Quiet Luxury architectural deceleration curve shared across all GPU transitions.
 */
export const STAGE_EASE = [0.22, 1, 0.36, 1] as const;

export const DECLUTTER_MS = 110;
export const DRILL_IN_MS = 500;
export const PULL_OUT_MS = 420;
export const ROOM_GLIDE_MS = 460;
export const STYLE_CROSSFADE_MS = 320;
export const REDUCED_FADE_MS = 140;
export const PORTAL_STAGGER_MS = 60;
export const PORTAL_REVEAL_DELAY_MS = 180;

export function msToSec(ms: number): number {
  return ms / 1000;
}

export type RoomGlideDirection = PortalDirection | 'neutral';

export interface RoomGlideTransform {
  readonly exitX: string;
  readonly exitY: string;
  readonly exitScale: number;
  readonly enterX: string;
  readonly enterY: string;
  readonly enterScale: number;
}

/**
 * GPU-only directional camera push/glide presets (strictly transform + opacity,
 * zero animated filter/blur) matching the doorway topology of the room.
 */
export const ROOM_GLIDE_PRESETS: Readonly<Record<RoomGlideDirection, RoomGlideTransform>> = {
  left: {
    exitX: '3.5%',
    exitY: '0%',
    exitScale: 1.07,
    enterX: '-3.5%',
    enterY: '0%',
    enterScale: 0.98,
  },
  right: {
    exitX: '-3.5%',
    exitY: '0%',
    exitScale: 1.07,
    enterX: '3.5%',
    enterY: '0%',
    enterScale: 0.98,
  },
  forward: {
    exitX: '0%',
    exitY: '0%',
    exitScale: 1.1,
    enterX: '0%',
    enterY: '0%',
    enterScale: 0.95,
  },
  'back-left': {
    exitX: '2.5%',
    exitY: '-1.5%',
    exitScale: 1.06,
    enterX: '-2.5%',
    enterY: '1.5%',
    enterScale: 0.97,
  },
  'back-right': {
    exitX: '-2.5%',
    exitY: '-1.5%',
    exitScale: 1.06,
    enterX: '2.5%',
    enterY: '1.5%',
    enterScale: 0.97,
  },
  neutral: {
    exitX: '0%',
    exitY: '0%',
    exitScale: 1.04,
    enterX: '0%',
    enterY: '0%',
    enterScale: 0.98,
  },
};
