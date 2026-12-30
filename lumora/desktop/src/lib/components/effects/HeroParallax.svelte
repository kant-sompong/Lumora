<script lang="ts">
  import { onMount } from 'svelte';
  import { getPerfStore } from '#lib/perf/tierStore.svelte';
  import { computeParallaxLayers } from '#lib/effects/heroParallax';

  let {
    title,
    subtitle
  }: {
    title: string;
    subtitle: string;
  } = $props();

  const perf = getPerfStore();
  let scrollY = $state(0);
  let rafId: number | null = null;

  const disabled = $derived(perf.reducedMotion || perf.tier === 'low');

  const layers = $derived(
    computeParallaxLayers(scrollY, { tiers: perf.tier, reducedMotion: perf.reducedMotion })
  );

  // Reset stale layer offsets and drop pending scroll work when disabled.
  $effect(() => {
    if (disabled) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      scrollY = 0;
    }
  });

  onMount(() => {
    const update = () => {
      rafId = null;
      scrollY = disabled ? 0 : window.scrollY;
    };
    const onScroll = () => {
      if (disabled) return;
      if (rafId === null) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  });
</script>

<section class="hero" aria-label="Hero">
  <div
    class="hero-layer hero-layer-back"
    aria-hidden="true"
    style:transform={`translate3d(0, ${layers[0]}px, 0)`}
  ></div>
  <div
    class="hero-layer hero-layer-front"
    aria-hidden="true"
    style:transform={`translate3d(0, ${layers[1]}px, 0)`}
  ></div>
  <div class="hero-copy">
    <h2>{title}</h2>
    <p>{subtitle}</p>
  </div>
</section>

<style>
  .hero {
    position: relative;
    min-height: calc(var(--lumora-space-xxl) * 4);
    overflow: hidden;
    border-radius: var(--lumora-radius-sheet);
    border: var(--lumora-elevation-1-border);
    background: var(--lumora-surface-base);
  }

  .hero-layer {
    position: absolute;
    inset: calc(var(--lumora-layout-space40) * -1);
    will-change: auto;
  }

  .hero-layer-back {
    background:
      radial-gradient(circle at 25% 30%, var(--lumora-purple-800) 0%, transparent 55%),
      radial-gradient(circle at 80% 60%, var(--lumora-purple-950) 0%, transparent 60%);
  }

  .hero-layer-front {
    background: var(--lumora-gradient-hero-scrim);
  }

  .hero-copy {
    position: relative;
    padding: var(--lumora-space-lg);
    max-width: 520px;
  }

  .hero-copy h2 {
    font-family: var(--lumora-font-display);
    font-size: var(--lumora-type-display-size);
    line-height: var(--lumora-type-display-line-height);
    margin: 0 0 var(--lumora-space-xs);
  }

  .hero-copy p {
    margin: 0;
    color: var(--lumora-ink-secondary);
  }
</style>
