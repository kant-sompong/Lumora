<script lang="ts">
  import type { Snippet } from 'svelte';
  import { ambientGradient } from '#lib/effects/ambient';

  let { seed, children }: { seed: string; children?: Snippet } = $props();

  // Precomputed per title. No blur of images, no live animation.
  const gradient = $derived(ambientGradient(seed));
</script>

<div class="ambient" style:background={gradient}>
  <div class="ambient-content">{@render children?.()}</div>
</div>

<style>
  .ambient {
    position: relative;
    border-radius: var(--lumora-radius-sheet);
    border: var(--lumora-elevation-1-border);
    background-color: var(--lumora-surface-base);
    overflow: hidden;
  }

  .ambient-content {
    position: relative;
    padding: var(--lumora-space-lg);
  }
</style>
