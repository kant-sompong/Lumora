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
  start(): () => void;
}

export interface PerfStoreOptions {
  now?: () => number;
  requestFrame?: (callback: (time: number) => void) => number;
  cancelFrame?: (id: number) => void;
  reducedMotion?: boolean;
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

  const resolved = $derived(resolveTier(probeTier, override));

  function pushFrameTime(ms: number) {
    probeTier = classifyTier([ms], PERF_THRESHOLDS);
  }

  async function sample(frames: number = PERF_THRESHOLDS.sampleCount) {
    sampling = true;
    const samples: number[] = [];
    let previous = now();
    await new Promise<void>((resolve) => {
      let remaining = Math.max(1, frames);
      const tick = (time: number) => {
        const current = typeof time === 'number' ? time : now();
        samples.push(Math.max(0, current - previous));
        previous = current;
        remaining -= 1;
        if (remaining <= 0) resolve();
        else requestFrame(tick);
      };
      requestFrame(tick);
    });
    probeTier = classifyTier(samples, PERF_THRESHOLDS);
    sampling = false;
  }

  function start() {
    if (typeof window === 'undefined') return () => {};
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (media) {
      reducedMotion = media.matches;
      media.addEventListener?.('change', onMotionChange);
    }
    void sample();
    return () => {
      media?.removeEventListener?.('change', onMotionChange);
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
    start
  };
}

let singleton: PerfStore | null = null;

export function getPerfStore(): PerfStore {
  if (!singleton) singleton = createPerfStore();
  return singleton;
}
