<script lang="ts">
  import { getPerfStore } from '#lib/perf/tierStore.svelte';
  import { magneticOffset } from '#lib/effects/magnetic';

  let { label = 'Primary action' }: { label?: string } = $props();

  const perf = getPerfStore();
  let x = $state(0);
  let y = $state(0);

  const disabled = $derived(perf.reducedMotion || perf.tier === 'low');

  // Clear the offset when the effect becomes disabled mid-hover.
  $effect(() => {
    if (disabled) {
      x = 0;
      y = 0;
    }
  });

  function onPointerMove(event: PointerEvent) {
    if (disabled) return;
    if (event.pointerType === 'touch' || event.pointerType === 'pen') return;
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const offset = magneticOffset(event.clientX, event.clientY, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height
    });
    x = offset.x;
    y = offset.y;
  }

  function onPointerLeave() {
    x = 0;
    y = 0;
  }
</script>

<button
  type="button"
  class={['btn btn-primary magnetic', perf.reducedMotion && 'instant']}
  style:transform={`translate3d(${x}px, ${y}px, 0)`}
  data-magnetic-max="6"
  onpointermove={onPointerMove}
  onpointerleave={onPointerLeave}
>
  {label}
</button>

<style>
  .magnetic {
    transition: transform var(--lumora-motion-fast) var(--lumora-motion-ease-out);
    will-change: auto;
  }

  .magnetic.instant {
    transition: none;
  }
</style>
