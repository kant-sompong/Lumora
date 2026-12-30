import { EFFECT_LIMITS } from './constants';

// Three colors, all from design tokens. The gradient is computed once per
// title and never animated. No live blur of images.
const AMBIENT_PALETTE = [
  'var(--lumora-purple-500)',
  'var(--lumora-purple-700)',
  'var(--lumora-purple-400)',
  'var(--lumora-purple-900)',
  'var(--lumora-status-info)',
  'var(--lumora-ambient-glow-color)'
] as const;

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function ambientColors(seed: string): [string, string, string] {
  const hash = hashSeed(seed);
  const count = EFFECT_LIMITS.AMBIENT_COLOR_COUNT;
  const colors: string[] = [];
  for (let i = 0; i < count; i++) {
    const index = (hash + i * 2) % AMBIENT_PALETTE.length;
    let color = AMBIENT_PALETTE[index];
    while (colors.includes(color)) {
      color = AMBIENT_PALETTE[(AMBIENT_PALETTE.indexOf(color) + 1) % AMBIENT_PALETTE.length];
    }
    colors.push(color);
  }
  return [colors[0], colors[1], colors[2]];
}

export function ambientGradient(seed: string): string {
  const [a, b, c] = ambientColors(seed);
  return `radial-gradient(circle at 20% 20%, ${a} 0%, transparent 55%), radial-gradient(circle at 80% 30%, ${b} 0%, transparent 50%), linear-gradient(135deg, ${c} 0%, transparent 70%)`;
}
