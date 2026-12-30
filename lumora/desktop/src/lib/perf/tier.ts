import { PERF_THRESHOLDS } from './constants';

export type PerfTier = 'low' | 'mid' | 'high';
export type TierOverride = PerfTier | 'auto';

export interface TierThresholds {
  highMaxAvgMs: number;
  lowMinAvgMs: number;
  highMaxP95Ms: number;
  lowMinP95Ms: number;
}

function percentile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[index];
}

// Same frame times -> same tier on any OS. No engine-specific assumptions.
export function classifyTier(
  frameTimesMs: readonly number[],
  thresholds: TierThresholds = PERF_THRESHOLDS
): PerfTier {
  const samples = frameTimesMs.filter((value) => Number.isFinite(value) && value >= 0);
  if (samples.length === 0) return 'high';
  const sorted = [...samples].sort((a, b) => a - b);
  const avg = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  const p95 = percentile(sorted, 95);
  if (avg >= thresholds.lowMinAvgMs || p95 >= thresholds.lowMinP95Ms) return 'low';
  if (avg <= thresholds.highMaxAvgMs && p95 <= thresholds.highMaxP95Ms) return 'high';
  return 'mid';
}

export function resolveTier(probeTier: PerfTier, override: TierOverride): PerfTier {
  return override === 'auto' ? probeTier : override;
}
