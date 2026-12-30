import { EFFECT_LIMITS } from './constants';

export interface MagneticOffset {
  x: number;
  y: number;
}

export interface MagneticRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function clampMagnetic(x: number, y: number, max = EFFECT_LIMITS.MAGNETIC_MAX_PX): MagneticOffset {
  const length = Math.hypot(x, y);
  if (!Number.isFinite(length) || length === 0 || length <= max) {
    return { x: Number.isFinite(x) ? x : 0, y: Number.isFinite(y) ? y : 0 };
  }
  const scale = max / length;
  return { x: x * scale, y: y * scale };
}

// Pointer offset from the CTA center, pulled toward the pointer and clamped
// so the vector length never exceeds 6px. Pointer input only.
export function magneticOffset(pointerX: number, pointerY: number, rect: MagneticRect): MagneticOffset {
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  return clampMagnetic((pointerX - centerX) * 0.25, (pointerY - centerY) * 0.25);
}
