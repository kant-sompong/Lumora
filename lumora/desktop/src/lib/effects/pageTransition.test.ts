import { describe, expect, it } from 'vitest';
import { PAGE_TRANSITION_DURATION_MS, pageTransitionTiming } from './pageTransition';

describe('PageTransition: effect 5', () => {
  it('uses the 220ms motion token', () => {
    expect(PAGE_TRANSITION_DURATION_MS).toBe(220);
    const timing = pageTransitionTiming();
    expect(timing.durationVar).toBe('var(--lumora-motion-base)');
    expect(timing.properties).toEqual(['opacity', 'transform']);
  });
});
