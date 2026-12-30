import { EFFECT_LIMITS } from './constants';
import type { PerfTier } from '#lib/perf/tier';

const LAYER_FACTORS = [0.18, 0.4] as const;

export interface ParallaxState {
  tiers?: PerfTier;
  reducedMotion: boolean;
}

// Two layers, scroll-linked. Disabled in the low tier and with reduced motion.
export function computeParallaxLayers(scrollY: number, state: ParallaxState): [number, number] {
  if (state.reducedMotion || state.tiers === 'low') return [0, 0];
  const y = Number.isFinite(scrollY) ? Math.max(0, scrollY) : 0;
  const layers = LAYER_FACTORS.slice(0, EFFECT_LIMITS.HERO_LAYER_COUNT).map((factor) => -y * factor);
  return [layers[0], layers[1]];
}

export function parallaxLayerCount(): number {
  return EFFECT_LIMITS.HERO_LAYER_COUNT;
}
