import { PERF_THRESHOLDS } from './constants';
import { classifyTier, resolveTier, type PerfTier, type TierOverride } from './tier';

export interface PerfStore {
  readonly probeTier: PerfTier;
  readonly override: TierOverride;
  readonly tier: PerfTier;
  readonly reducedMotion: boolean;
  readonly sampling: boolean;
  setOverride(value: TierOverride): void;
  setReducedMotion(value: boolean): void;
  pushFrameTime(ms: number): void;
  sample(frames?: number): Promise<void>;
  cancelSample(): void;
  start(): () => void;
}

export interface PerfStoreOptions {
  now?: () => number;
  requestFrame?: (callback: (time: number) => void) => number;
  cancelFrame?: (id: number) => void;
  reducedMotion?: boolean;
}

interface ActiveSample {
  promise: Promise<void>;
  cancel: () => void;
}

function isValidFrameTime(ms: number): boolean {
  return Number.isFinite(ms) && ms >= 0;
}

export function createPerfStore(options: PerfStoreOptions = {}): PerfStore {
  const now = options.now ?? (() => performance.now());
  const requestFrame =
    options.requestFrame ?? ((callback) => requestAnimationFrame(callback));
  const cancelFrame = options.cancelFrame ?? ((id) => cancelAnimationFrame(id));

  let probeTier = $state<PerfTier>('high');
  let override = $state<TierOverride>('auto');
  let reducedMotion = $state<boolean>(options.reducedMotion ?? false);
  let sampling = $state(false);
  let activeSample: ActiveSample | null = null;
  const pushedFrames: number[] = [];

  const resolved = $derived(resolveTier(probeTier, override));

  // Feeds one frame time into a rolling window. A single frame is not a full
  // performance probe, so the probe tier changes only after enough valid
  // frames (PERF_THRESHOLDS.minProbeSamples) are collected.
  function pushFrameTime(ms: number) {
    if (!isValidFrameTime(ms)) return;
    pushedFrames.push(ms);
    if (pushedFrames.length > PERF_THRESHOLDS.sampleCount) pushedFrames.shift();
    if (pushedFrames.length >= PERF_THRESHOLDS.minProbeSamples) {
      probeTier = classifyTier(pushedFrames, PERF_THRESHOLDS);
    }
  }

  function sample(frames: number = PERF_THRESHOLDS.sampleCount): Promise<void> {
    // One probe at a time. A second call joins the in-flight probe.
    if (activeSample) return activeSample.promise;

    let rafId: number | null = null;
    let settled = false;
    let resolveSample!: () => void;
    let rejectSample!: (reason?: unknown) => void;
    const promise = new Promise<void>((resolve, reject) => {
      resolveSample = resolve;
      rejectSample = reject;
    });

    const cleanup = () => {
      if (rafId !== null) {
        try {
          cancelFrame(rafId);
        } catch {
          // Ignore cancellation errors while cleaning up.
        }
        rafId = null;
      }
      sampling = false;
      activeSample = null;
    };

    const finish = (error?: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error === undefined) resolveSample();
      else rejectSample(error);
    };

    const cancel = () => finish();

    activeSample = { promise, cancel };
    sampling = true;

    const requestedFrames = Number.isFinite(frames)
      ? Math.max(1, Math.floor(frames))
      : PERF_THRESHOLDS.sampleCount;
    const samples: number[] = [];
    let remaining = requestedFrames;
    let previous: number;

    try {
      previous = now();
      if (!Number.isFinite(previous)) previous = Number.NaN;
    } catch (error) {
      finish(error);
      return promise;
    }

    const tick = (time: number) => {
      rafId = null;
      if (settled) return;
      try {
        const rawCurrent =
          typeof time === 'number' && Number.isFinite(time) ? time : now();
        if (!Number.isFinite(rawCurrent)) {
          // Ignore the invalid frame and keep the last valid timestamp.
        } else if (!Number.isFinite(previous)) {
          previous = rawCurrent;
        } else {
          const delta = rawCurrent - previous;
          previous = rawCurrent;
          if (isValidFrameTime(delta)) samples.push(delta);
        }
        remaining -= 1;
        if (remaining <= 0) {
          if (samples.length > 0) {
            probeTier = classifyTier(samples, PERF_THRESHOLDS);
            pushedFrames.length = 0;
          }
          finish();
          return;
        }
        rafId = requestFrame(tick);
      } catch (error) {
        finish(error);
      }
    };

    try {
      rafId = requestFrame(tick);
    } catch (error) {
      finish(error);
    }
    return promise;
  }

  function cancelSample() {
    activeSample?.cancel();
  }

  function start() {
    if (typeof window === 'undefined') return () => {};
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (media) {
      reducedMotion = media.matches;
      media.addEventListener?.('change', onMotionChange);
    }
    void sample().catch(() => {
      // A failed probe leaves the current tier in place.
    });
    return () => {
      media?.removeEventListener?.('change', onMotionChange);
      cancelSample();
    };
  }

  function onMotionChange(event: MediaQueryListEvent) {
    reducedMotion = event.matches;
  }

  return {
    get probeTier() {
      return probeTier;
    },
    get override() {
      return override;
    },
    get tier() {
      return resolved;
    },
    get reducedMotion() {
      return reducedMotion;
    },
    get sampling() {
      return sampling;
    },
    setOverride(value: TierOverride) {
      override = value;
    },
    setReducedMotion(value: boolean) {
      reducedMotion = value;
    },
    pushFrameTime,
    sample,
    cancelSample,
    start
  };
}

let singleton: PerfStore | null = null;

export function getPerfStore(): PerfStore {
  if (!singleton) singleton = createPerfStore();
  return singleton;
}
