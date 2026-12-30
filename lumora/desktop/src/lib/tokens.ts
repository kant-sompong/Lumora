// Read-only view of design/tokens/tokens.json through the '@tokens' Vite alias.
// Nothing is copied into this package.
import tokens from '@tokens/tokens.json';

export { tokens };
export type LumoraTokens = typeof tokens;

export const motionTokens = tokens.motion;

export function tokenDurationMs(name: 'fast' | 'base' | 'slow'): number {
  return tokens.motion[name].durationMs;
}
