<script lang="ts">
  import type { Snippet } from 'svelte';
  import { page } from '$app/state';
  import { getPerfStore } from '#lib/perf/tierStore.svelte';
  import { pageTransitionInstant } from '#lib/effects/pageTransition';

  let { children }: { children: Snippet } = $props();
  const perf = getPerfStore();
  let visible = $state(false);

  const instant = $derived(pageTransitionInstant(perf.reducedMotion, perf.tier));

  // Re-runs on navigation. 220ms fade plus a small slide; transform and
  // opacity only. No View Transitions API. Reduced motion and the low tier
  // show the new route immediately.
  $effect(() => {
    void page.url.pathname;
    if (instant) {
      visible = true;
      return;
    }
    visible = false;
    const id = requestAnimationFrame(() => {
      visible = true;
    });
    return () => cancelAnimationFrame(id);
  });
</script>

<div class={['page-transition', visible && 'visible', instant && 'instant']}>
  {@render children()}
</div>

<style>
  .page-transition {
    opacity: 0;
    transform: translateY(var(--lumora-space-xs));
    transition:
      opacity var(--lumora-motion-base) var(--lumora-motion-ease-out),
      transform var(--lumora-motion-base) var(--lumora-motion-ease-out);
  }

  .page-transition.visible {
    opacity: 1;
    transform: translateY(0);
  }

  .page-transition.instant {
    transition: none;
  }
</style>
