// PROVISIONAL frame-time thresholds. They pick the low / mid / high tier from
// the frame-time probe. Phase 1 calibrates them against the current apps.
export const PERF_PROVISIONAL = true;

export const PERF_THRESHOLDS = {
  PROVISIONAL: true,
  // Number of frame samples in one probe window.
  sampleCount: 30,
  // Minimum number of valid frames before a pushed frame-time stream updates
  // the probe tier. One frame alone is not a full probe.
  minProbeSamples: 5,
  // Average frame time in ms.
  highMaxAvgMs: 16.7,
  lowMinAvgMs: 28,
  // 95th percentile frame time in ms.
  highMaxP95Ms: 22,
  lowMinP95Ms: 33.4
} as const;
