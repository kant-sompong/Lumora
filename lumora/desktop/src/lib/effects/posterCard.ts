import { EFFECT_LIMITS } from './constants';

export interface TiltAngles {
  rotateX: number;
  rotateY: number;
}

export interface PosterTransformInput {
  rotateX: number;
  rotateY: number;
  liftPx: number;
  tiltEnabled: boolean;
  liftEnabled: boolean;
}

export function clampTilt(deg: number, max = EFFECT_LIMITS.TILT_MAX_DEG): number {
  if (!Number.isFinite(deg)) return 0;
  return Math.max(-max, Math.min(max, deg));
}

// Converts pointer offset from the poster center into clamped degrees.
export function tiltFromPointer(
  offsetX: number,
  offsetY: number,
  width: number,
  height: number,
  maxDeg = EFFECT_LIMITS.TILT_MAX_DEG
): TiltAngles {
  if (width <= 0 || height <= 0) return { rotateX: 0, rotateY: 0 };
  const nx = Math.max(-1, Math.min(1, offsetX / (width / 2)));
  const ny = Math.max(-1, Math.min(1, offsetY / (height / 2)));
  return {
    rotateX: clampTilt(-ny * maxDeg, maxDeg),
    rotateY: clampTilt(nx * maxDeg, maxDeg)
  };
}

// Lift must be a finite, non-negative number before it enters a CSS transform.
export function clampLiftPx(liftPx: number): number {
  if (!Number.isFinite(liftPx)) return 0;
  return Math.max(0, liftPx);
}

// Effects 1 (tilt) and 3 (hover lift) share ONE transform string. Each can be
// toggled off independently.
export function posterTransform(input: PosterTransformInput): string {
  const parts: string[] = [];
  if (input.tiltEnabled) {
    parts.push(`perspective(${EFFECT_LIMITS.TILT_PERSPECTIVE_PX}px)`);
    parts.push(`rotateX(${clampTilt(input.rotateX)}deg)`);
    parts.push(`rotateY(${clampTilt(input.rotateY)}deg)`);
  }
  if (input.liftEnabled) {
    parts.push(`translateY(-${clampLiftPx(input.liftPx)}px)`);
  }
  return parts.length === 0 ? 'none' : parts.join(' ');
}
