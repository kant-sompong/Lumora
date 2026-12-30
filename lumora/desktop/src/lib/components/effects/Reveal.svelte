<script lang="ts">
  import { page } from '$app/state';
  import { getPerfStore } from '#lib/perf/tierStore.svelte';
  import {
    createRevealTracker,
    revealDelayMs,
    revealInstant,
    revealItemCount,
    revealItemKey
  } from '#lib/effects/reveal';

  let { items }: { items: string[] } = $props();

  const perf = getPerfStore();
  const tracker = createRevealTracker();
  let shown = $state(false);

  const visibleItems = $derived(items.slice(0, revealItemCount(items)));
  const instant = $derived(revealInstant(perf.reducedMotion, perf.tier));

  // Runs once per navigation. 40ms stagger comes from the fast motion token / 3.
  // Reduced motion and the low tier show the items immediately.
  $effect(() => {
    const key = page.url.pathname;
    if (!tracker.shouldReveal(key)) return;
    if (instant) {
      shown = true;
      return;
    }
    shown = false;
    const id = requestAnimationFrame(() => {
      shown = true;
    });
    return () => cancelAnimationFrame(id);
  });
</script>

<ul class={['reveal-list', shown && 'shown', instant && 'instant']}>
  {#each visibleItems as item, index (revealItemKey(item, index))}
    <li
      style:--reveal-index={index}
      style:transition-delay={`calc(var(--lumora-motion-fast) / 3 * ${index})`}
      data-delay-ms={revealDelayMs(index)}
    >
      {item}
    </li>
  {/each}
</ul>

<style>
  .reveal-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--lumora-space-sm);
  }

  .reveal-list li {
    padding: var(--lumora-space-sm) var(--lumora-space-md);
    border-radius: var(--lumora-radius-lg);
    background: var(--lumora-surface-raised);
    border: var(--lumora-elevation-1-border);
    opacity: 0;
    transform: translateY(var(--lumora-space-xs));
    transition:
      opacity var(--lumora-motion-fast) var(--lumora-motion-ease-out),
      transform var(--lumora-motion-fast) var(--lumora-motion-ease-out);
  }

  .reveal-list.shown li {
    opacity: 1;
    transform: translateY(0);
  }

  .reveal-list.instant li {
    transition: none;
  }
</style>
