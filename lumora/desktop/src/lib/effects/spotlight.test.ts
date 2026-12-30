import { describe, expect, it, vi } from 'vitest';
import { createSpotlightEngine } from './spotlight';

describe('Spotlight: effect 2', () => {
  it('uses one rAF loop and stops on leave', () => {
    let nextId = 1;
    const callbacks = new Map<number, () => void>();
    const scheduler = {
      request: vi.fn((cb: () => void) => {
        const id = nextId++;
        callbacks.set(id, cb);
        return id;
      }),
      cancel: vi.fn((id: number) => callbacks.delete(id))
    };
    const moves = vi.fn();
    const leaves = vi.fn();
    const engine = createSpotlightEngine(scheduler, { onMove: moves, onLeave: leaves });

    engine.onPointerMove(10, 20);
    engine.onPointerMove(30, 40);
    engine.onPointerMove(50, 60);
    expect(scheduler.request).toHaveBeenCalledTimes(1);
    expect(engine.rafActive).toBe(true);

    callbacks.get(1)!();
    expect(moves).toHaveBeenCalledTimes(1);
    expect(moves).toHaveBeenCalledWith(50, 60);
    expect(engine.rafActive).toBe(false);

    engine.onPointerMove(70, 80);
    expect(scheduler.request).toHaveBeenCalledTimes(2);
    engine.onPointerLeave();
    expect(scheduler.cancel).toHaveBeenCalled();
    expect(engine.rafActive).toBe(false);
    expect(engine.active).toBe(false);
    expect(leaves).toHaveBeenCalledTimes(1);
    expect(moves).toHaveBeenCalledTimes(1);
  });
});
