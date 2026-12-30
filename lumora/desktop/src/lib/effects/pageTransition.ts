import { tokenDurationMs } from '#lib/tokens';

// Effect 5: page transition duration comes from the shared motion tokens.
export const PAGE_TRANSITION_DURATION_MS = tokenDurationMs('base');

export function pageTransitionTiming() {
  return {
    durationMs: PAGE_TRANSITION_DURATION_MS,
    durationVar: 'var(--lumora-motion-base)',
    easingVar: 'var(--lumora-motion-ease-out)',
    properties: ['opacity', 'transform'] as const
  };
}
