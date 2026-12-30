import { describe, expect, it } from 'vitest';
import { clampMagnetic, magneticOffset } from './magnetic';

describe('Magnetic: effect 7', () => {
  it('never exceeds 6px and clamps the whole vector', () => {
    const offset = magneticOffset(5000, -5000, { left: 0, top: 0, width: 100, height: 40 });
    expect(Math.hypot(offset.x, offset.y)).toBeLessThanOrEqual(6);
    expect(clampMagnetic(100, 100)).toEqual({
      x: (100 * 6) / Math.hypot(100, 100),
      y: (100 * 6) / Math.hypot(100, 100)
    });
  });

  it('stays inside the cap for pointer movement', () => {
    const rect = { left: 100, top: 100, width: 120, height: 40 };
    const near = magneticOffset(160, 120, rect);
    expect(Math.hypot(near.x, near.y)).toBeLessThanOrEqual(6);
    const edge = magneticOffset(160, 5000, rect);
    expect(Math.hypot(edge.x, edge.y)).toBeCloseTo(6, 6);
  });
});
