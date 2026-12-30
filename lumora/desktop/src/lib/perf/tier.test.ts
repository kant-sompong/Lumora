import { describe, expect, it } from 'vitest';
import { PERF_THRESHOLDS, PERF_PROVISIONAL } from './constants';
import { classifyTier, resolveTier } from './tier';

describe('Perf tier classification', () => {
  it('marks thresholds as PROVISIONAL', () => {
    expect(PERF_PROVISIONAL).toBe(true);
    expect(PERF_THRESHOLDS.PROVISIONAL).toBe(true);
  });

  it('classifies low, mid and high from frame times', () => {
    expect(classifyTier(new Array(30).fill(14))).toBe('high');
    expect(classifyTier(new Array(30).fill(22))).toBe('mid');
    expect(classifyTier(new Array(30).fill(40))).toBe('low');
    expect(classifyTier([])).toBe('high');
  });

  it('lets a manual override win', () => {
    expect(resolveTier('high', 'low')).toBe('low');
    expect(resolveTier('low', 'auto')).toBe('low');
    expect(resolveTier('mid', 'high')).toBe('high');
  });
});
