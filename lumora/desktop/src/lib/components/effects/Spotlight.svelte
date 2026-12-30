<script lang="ts">
  import { onDestroy } from 'svelte';
  import { getPerfStore } from '#lib/perf/tierStore.svelte';
  import { createSpotlightEngine } from '#lib/effects/spotlight';

  let { children, label = 'Spotlight area' }: { children?: import('svelte').Snippet; label?: string } =
    $props();

  const perf = getPerfStore();
  let root: HTMLElement | undefined = $state();
  let active = $state(false);

  const disabled = $derived(perf.reducedMotion || perf.tier === 'low');

  const engine = createSpotlightEngine(
    {
      request: (callback) => requestAnimationFrame(() => callback()),
      cancel: (id) => cancelAnimationFrame(id)
    },
    {
      onMove(x, y) {
        if (!root) return;
        root.style.setProperty('--spot-x', `${x}px`);
        root.style.setProperty('--spot-y', `${y}px`);
      },
      onLeave() {
        root?.style.removeProperty('--spot-x');
        root?.style.removeProperty('--spot-y');
      }
    }
  );

  // Clear the active visual state and cancel pending frame work when the low
  // tier or reduced motion turns the effect off.
  $effect(() => {
    if (disabled) {
      active = false;
      engine.onPointerLeave();
    }
  });

  function onPointerMove(event: PointerEvent) {
    if (disabled || event.pointerType === 'touch') return;
    active = true;
    engine.onPointerMove(event.clientX, event.clientY);
  }

  function onPointerLeave() {
    active = false;
    engine.onPointerLeave();
  }

  onDestroy(() => engine.dispose());
</script>

<div
  class={['spotlight', active && 'active']}
  bind:this={root}
  role="group"
  aria-label={label}
  onpointermove={onPointerMove}
  onpointerleave={onPointerLeave}
>
  <div class="spot-layer" aria-hidden="true"></div>
  <div class="spot-content">{@render children?.()}</div>
</div>

<style>
  .spotlight {
    position: relative;
    overflow: hidden;
    border-radius: var(--lumora-radius-card);
    border: var(--lumora-elevation-1-border);
    background: var(--lumora-surface-card);
  }

  .spot-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
      circle at var(--spot-x, 50%) var(--spot-y, 50%),
      var(--lumora-ambient-glow-color) 0%,
      transparent 60%
    );
    transition: opacity var(--lumora-motion-fast) var(--lumora-motion-ease-out);
  }

  .spotlight.active .spot-layer {
    opacity: var(--lumora-ambient-glow-strength);
  }

  .spot-content {
    position: relative;
    padding: var(--lumora-space-md);
  }
</style>
