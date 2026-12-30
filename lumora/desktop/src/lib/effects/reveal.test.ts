import { describe, expect, it } from 'vitest';
import {
  createRevealTracker,
  revealDelayMs,
  revealInstant,
  revealItemCount,
  revealItemKey
} from './reveal';

describe('Reveal: effect 9', () => {
  it('uses 40ms steps and caps at 6 items', () => {
    expect(revealDelayMs(0)).toBe(0);
    expect(revealDelayMs(1)).toBe(40);
    expect(revealDelayMs(2)).toBe(80);
    expect(revealDelayMs(5)).toBe(200);
    expect(revealDelayMs(12)).toBe(200);
    expect(revealItemCount(new Array(20).fill(0))).toBe(6);
  });

  it('runs once per navigation', () => {
    const tracker = createRevealTracker();
    expect(tracker.shouldReveal('/detail')).toBe(true);
    expect(tracker.shouldReveal('/detail')).toBe(false);
    expect(tracker.shouldReveal('/browse')).toBe(true);
    expect(tracker.shouldReveal('/detail')).toBe(true);
  });

  it('builds unique keys for duplicate labels', () => {
    const keys = ['Cast', 'Cast', 'Trailer'].map((item, index) => revealItemKey(item, index));
    expect(new Set(keys).size).toBe(3);
    expect(keys[0]).not.toBe(keys[1]);
  });

  it('is instant in the low tier and with reduced motion', () => {
    expect(revealInstant(false, 'high')).toBe(false);
    expect(revealInstant(false, 'low')).toBe(true);
    expect(revealInstant(true, 'high')).toBe(true);
  });
});
