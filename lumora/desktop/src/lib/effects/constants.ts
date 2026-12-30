// PROVISIONAL effect limits for Phase 1. The contract fixes the caps; numeric
// values that have no design token are collected here and need calibration.
export const EFFECT_LIMITS = {
  PROVISIONAL: true,
  TILT_MAX_DEG: 8,
  MAGNETIC_MAX_PX: 6,
  REVEAL_STAGGER_MS: 40,
  REVEAL_MAX_ITEMS: 6,
  HOVER_TRAILER_INTENT_MS: 500,
  MODAL_SCALE_FROM: 0.96,
  HERO_LAYER_COUNT: 2,
  AMBIENT_COLOR_COUNT: 3,
  TILT_PERSPECTIVE_PX: 800
} as const;
