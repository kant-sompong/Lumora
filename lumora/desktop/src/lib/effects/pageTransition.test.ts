import { describe, expect, it } from 'vitest';
import {
  PAGE_TRANSITION_DURATION_MS,
  pageTransitionInstant,
  pageTransitionTiming
} from './pageTransition';

describe('PageTransition: effect 5', () => {
  it('uses the 220ms motion token', () => {
    expect(PAGE_TRANSITION_DURATION_MS).toBe(220);
    const timing = pageTransitionTiming();
    expect(timing.durationVar).toBe('var(--lumora-motion-base)');
    expect(timing.properties).toEqual(['opacity', 'transform']);
  });

  it('is instant in the low tier and with reduced motion', () => {
    expect(pageTransitionInstant(false, 'high')).toBe(false);
    expect(pageTransitionInstant(false, 'mid')).toBe(false);
    expect(pageTransitionInstant(false, 'low')).toBe(true);
    expect(pageTransitionInstant(true, 'high')).toBe(true);
  });
});
