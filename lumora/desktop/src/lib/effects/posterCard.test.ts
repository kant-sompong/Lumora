import { describe, expect, it } from 'vitest';
import { EFFECT_LIMITS } from './constants';
import { clampLiftPx, clampTilt, posterTransform, tiltFromPointer } from './posterCard';

describe('PosterCard: effect 1 tilt and effect 3 hover lift', () => {
  it('clamps tilt to at most 8 degrees', () => {
    expect(EFFECT_LIMITS.TILT_MAX_DEG).toBe(8);
    expect(clampTilt(40)).toBe(8);
    expect(clampTilt(-40)).toBe(-8);
    const angles = tiltFromPointer(10000, -10000, 200, 300);
    expect(Math.abs(angles.rotateX)).toBeLessThanOrEqual(8);
    expect(Math.abs(angles.rotateY)).toBeLessThanOrEqual(8);
  });

  it('turns each behavior on and off separately', () => {
    const base = { rotateX: 4, rotateY: -6, liftPx: 4, tiltEnabled: true, liftEnabled: true };
    const both = posterTransform(base);
    expect(both).toContain('rotateX(4deg)');
    expect(both).toContain('rotateY(-6deg)');
    expect(both).toContain('translateY(-4px)');

    const tiltOnly = posterTransform({ ...base, liftEnabled: false });
    expect(tiltOnly).toContain('rotateX');
    expect(tiltOnly).not.toContain('translateY');

    const liftOnly = posterTransform({ ...base, tiltEnabled: false });
    expect(liftOnly).not.toContain('rotate');
    expect(liftOnly).toBe('translateY(-4px)');

    expect(posterTransform({ ...base, tiltEnabled: false, liftEnabled: false })).toBe('none');
  });

  it('uses one transform value for both behaviors', () => {
    const value = posterTransform({ rotateX: 2, rotateY: 3, liftPx: 4, tiltEnabled: true, liftEnabled: true });
    expect(value.match(/perspective\(/g)).toHaveLength(1);
    expect(value.match(/translateY\(/g)).toHaveLength(1);
  });

  it('clamps liftPx before building the transform', () => {
    const base = { rotateX: 0, rotateY: 0, tiltEnabled: false, liftEnabled: true };
    expect(posterTransform({ ...base, liftPx: -12 })).toBe('translateY(-0px)');
    expect(posterTransform({ ...base, liftPx: Number.NaN })).toBe('translateY(-0px)');
    expect(posterTransform({ ...base, liftPx: Number.POSITIVE_INFINITY })).toBe('translateY(-0px)');
    expect(posterTransform({ ...base, liftPx: 10 })).toBe('translateY(-10px)');
    expect(clampLiftPx(4)).toBe(4);
    expect(clampLiftPx(-1)).toBe(0);
    expect(clampLiftPx(Number.NaN)).toBe(0);
  });
});
