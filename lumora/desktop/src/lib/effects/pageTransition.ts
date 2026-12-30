import { tokenDurationMs } from '#lib/tokens';
import type { PerfTier } from '#lib/perf/tier';

// Effect 5: page transition duration comes from the shared motion tokens.
export const PAGE_TRANSITION_DURATION_MS = tokenDurationMs('base');

// The low tier turns the transition off, the same as reduced motion.
export function pageTransitionInstant(reducedMotion: boolean, tier?: PerfTier): boolean {
  return reducedMotion || tier === 'low';
}

export function pageTransitionTiming() {
  return {
    durationMs: PAGE_TRANSITION_DURATION_MS,
    durationVar: 'var(--lumora-motion-base)',
    easingVar: 'var(--lumora-motion-ease-out)',
    properties: ['opacity', 'transform'] as const
  };
}
