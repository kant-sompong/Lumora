import { describe, expect, it } from 'vitest';
import { ambientColors, ambientGradient } from './ambient';

describe('Ambient: effect 8', () => {
  it('precomputes a 3-color gradient per title from tokens', () => {
    const colors = ambientColors('Dune');
    expect(colors).toHaveLength(3);
    expect(new Set(colors).size).toBe(3);
    for (const color of colors) expect(color).toMatch(/^var\(--lumora-/);

    const gradient = ambientGradient('Dune');
    expect(gradient).toBe(ambientGradient('Dune'));
    expect(gradient).not.toBe(ambientGradient('Arrival'));
    expect(gradient.match(/var\(--lumora-/g)).toHaveLength(3);
    expect(gradient).not.toContain('filter');
    expect(gradient).not.toMatch(/#[0-9a-fA-F]{3,8}/);
  });
});
