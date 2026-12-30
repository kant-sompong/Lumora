import { describe, expect, it, vi } from 'vitest';
import { PERF_THRESHOLDS } from './constants';
import { createPerfStore } from './tierStore.svelte';

interface PendingFrame {
  id: number;
  callback: (time: number) => void;
}

function frameScheduler() {
  let nextId = 1;
  const pending = new Map<number, PendingFrame>();
  const requestFrame = vi.fn((callback: (time: number) => void) => {
    const id = nextId++;
    pending.set(id, { id, callback });
    return id;
  });
  const cancelFrame = vi.fn((id: number) => {
    pending.delete(id);
  });
  const step = (time: number) => {
    const first = pending.values().next().value as PendingFrame | undefined;
    if (!first) return false;
    pending.delete(first.id);
    first.callback(time);
    return true;
  };
  return { requestFrame, cancelFrame, pending, step };
}

describe('Perf store sampling', () => {
  it('prevents overlapping sample calls', async () => {
    const scheduler = frameScheduler();
    const store = createPerfStore({
      now: () => 0,
      requestFrame: scheduler.requestFrame,
      cancelFrame: scheduler.cancelFrame
    });

    const first = store.sample(2);
    const second = store.sample(2);
    expect(second).toBe(first);
    expect(store.sampling).toBe(true);
    expect(scheduler.requestFrame).toHaveBeenCalledTimes(1);

    scheduler.step(10);
    scheduler.step(20);
    await first;
    expect(store.sampling).toBe(false);
    expect(scheduler.requestFrame).toHaveBeenCalledTimes(2);
  });

  it('cancels scheduled frames on cancelSample and start cleanup', async () => {
    const scheduler = frameScheduler();
    const store = createPerfStore({
      now: () => 0,
      requestFrame: scheduler.requestFrame,
      cancelFrame: scheduler.cancelFrame
    });

    const probe = store.sample(3);
    expect(store.sampling).toBe(true);
    store.cancelSample();
    await probe;
    expect(store.sampling).toBe(false);
    expect(scheduler.cancelFrame).toHaveBeenCalledTimes(1);
    expect(scheduler.pending.size).toBe(0);

    // A cancelled probe does not leave the store stuck.
    const next = store.sample(1);
    expect(store.sampling).toBe(true);
    scheduler.step(16);
    await next;
    expect(store.sampling).toBe(false);

    const cleanup = store.start();
    expect(store.sampling).toBe(true);
    cleanup();
    expect(store.sampling).toBe(false);
    expect(scheduler.pending.size).toBe(0);
  });

  it('clears sampling state after an error and lets a new probe run', async () => {
    const scheduler = frameScheduler();
    const store = createPerfStore({
      now: () => 0,
      requestFrame: scheduler.requestFrame,
      cancelFrame: scheduler.cancelFrame
    });

    const failing = store.sample(2);
    scheduler.requestFrame.mockImplementationOnce(() => {
      throw new Error('scheduler failure');
    });
    scheduler.step(16);
    await expect(failing).rejects.toThrow('scheduler failure');
    expect(store.sampling).toBe(false);
    expect(store.probeTier).toBe('high');

    const scheduler2 = frameScheduler();
    const store2 = createPerfStore({
      now: () => 0,
      requestFrame: scheduler2.requestFrame,
      cancelFrame: scheduler2.cancelFrame
    });
    const failing2 = store2.sample(2);
    scheduler2.requestFrame.mockImplementationOnce(() => {
      throw new Error('request failure');
    });
    scheduler2.step(16);
    await expect(failing2).rejects.toThrow('request failure');
    expect(store2.sampling).toBe(false);

    const retry = store2.sample(2);
    scheduler2.step(16);
    scheduler2.step(32);
    await retry;
    expect(store2.sampling).toBe(false);
    expect(store2.probeTier).toBe('high');
  });

  it('ignores invalid frame samples and keeps the previous tier', async () => {
    const scheduler = frameScheduler();
    let currentTime = Number.NaN;
    const store = createPerfStore({
      now: () => currentTime,
      requestFrame: scheduler.requestFrame,
      cancelFrame: scheduler.cancelFrame
    });

    const invalid = store.sample(2);
    scheduler.step(Number.NaN);
    scheduler.step(Number.NaN);
    await invalid;
    expect(store.sampling).toBe(false);
    expect(store.probeTier).toBe('high');

    // Mixed valid and invalid frames: only valid deltas count.
    const mixed = store.sample(3);
    scheduler.step(10);
    scheduler.step(Number.NaN);
    scheduler.step(50);
    await mixed;
    // The only valid delta is 40 (50 - 10): low tier.
    expect(store.probeTier).toBe('low');
  });

  it('does not treat a single pushed frame as a full probe', () => {
    const store = createPerfStore();
    store.pushFrameTime(100);
    expect(store.probeTier).toBe('high');

    store.pushFrameTime(Number.NaN);
    store.pushFrameTime(-5);
    expect(store.probeTier).toBe('high');

    for (let i = 0; i < PERF_THRESHOLDS.minProbeSamples - 2; i++) {
      store.pushFrameTime(100);
    }
    // Still one valid frame short of the minimum window.
    expect(store.probeTier).toBe('high');

    store.pushFrameTime(100);
    expect(store.probeTier).toBe('low');
  });
});
