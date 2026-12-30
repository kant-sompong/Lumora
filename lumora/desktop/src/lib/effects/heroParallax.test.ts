import { describe, expect, it } from 'vitest';
import { computeParallaxLayers, parallaxLayerCount } from './heroParallax';

describe('HeroParallax: effect 4', () => {
  it('has exactly 2 layers and is scroll-linked', () => {
    expect(parallaxLayerCount()).toBe(2);
    const layers = computeParallaxLayers(200, { tiers: 'high', reducedMotion: false });
    expect(layers).toHaveLength(2);
    expect(layers[0]).toBeLessThan(0);
    expect(layers[1]).toBeLessThan(layers[0]);
    expect(computeParallaxLayers(400, { tiers: 'high', reducedMotion: false })[0]).toBe(layers[0] * 2);
  });

  it('is disabled in the low tier and with reduced motion', () => {
    expect(computeParallaxLayers(300, { tiers: 'low', reducedMotion: false })).toEqual([0, 0]);
    expect(computeParallaxLayers(300, { tiers: 'high', reducedMotion: true })).toEqual([0, 0]);
  });
});
