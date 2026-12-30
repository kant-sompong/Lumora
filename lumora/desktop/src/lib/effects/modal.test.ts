import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createModalController, MODAL_SCALE_FROM } from './modal';
import { tokenDurationMs } from '#lib/tokens';

describe('Modal: effect 10', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('starts at scale 0.96 and uses the base motion token', () => {
    expect(MODAL_SCALE_FROM).toBe(0.96);
    expect(tokenDurationMs('base')).toBe(220);
  });

  it('sets will-change only during the animation', () => {
    const snapshots: boolean[] = [];
    const controller = createModalController({
      durationMs: tokenDurationMs('base'),
      onChange: (s) => snapshots.push(s.willChange)
    });
    controller.show();
    expect(controller.snapshot).toEqual({ open: true, animating: true, willChange: true });
    vi.advanceTimersByTime(219);
    expect(controller.snapshot.willChange).toBe(true);
    vi.advanceTimersByTime(1);
    expect(controller.snapshot).toEqual({ open: true, animating: false, willChange: false });
    controller.hide();
    expect(controller.snapshot.willChange).toBe(true);
    vi.advanceTimersByTime(220);
    expect(controller.snapshot).toEqual({ open: false, animating: false, willChange: false });
    expect(snapshots).toEqual([true, false, true, false]);
  });

  it('applies open and close immediately under reduced motion', () => {
    const snapshots: boolean[] = [];
    let reduced = false;
    const controller = createModalController({
      durationMs: tokenDurationMs('base'),
      isReducedMotion: () => reduced,
      onChange: (s) => snapshots.push(s.willChange)
    });
    reduced = true;
    controller.show();
    expect(controller.snapshot).toEqual({ open: true, animating: false, willChange: false });
    controller.hide();
    expect(controller.snapshot).toEqual({ open: false, animating: false, willChange: false });
    expect(snapshots).toEqual([false, false]);
    // No pending animation timer remains.
    vi.advanceTimersByTime(1000);
    expect(snapshots).toEqual([false, false]);
  });
});
