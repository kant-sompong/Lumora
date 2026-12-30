import { EFFECT_LIMITS } from './constants';

// Effect 9: 40ms stagger steps, capped at 6 items, runs once per navigation.
export function revealDelayMs(index: number): number {
  const safeIndex = Math.max(0, Math.min(Math.floor(index), EFFECT_LIMITS.REVEAL_MAX_ITEMS - 1));
  return safeIndex * EFFECT_LIMITS.REVEAL_STAGGER_MS;
}

export function revealItemCount<T>(items: readonly T[]): number {
  return Math.min(items.length, EFFECT_LIMITS.REVEAL_MAX_ITEMS);
}

// Keys include the index so duplicate labels do not collide.
export function revealItemKey(item: string, index: number): string {
  return `${index}:${item}`;
}

export function revealInstant(reducedMotion: boolean, tier?: 'low' | 'mid' | 'high'): boolean {
  return reducedMotion || tier === 'low';
}

export interface RevealTracker {
  shouldReveal(navigationKey: string | number): boolean;
}

export function createRevealTracker(): RevealTracker {
  let lastKey: string | number | null = null;
  return {
    shouldReveal(navigationKey: string | number) {
      if (lastKey === navigationKey) return false;
      lastKey = navigationKey;
      return true;
    }
  };
}
