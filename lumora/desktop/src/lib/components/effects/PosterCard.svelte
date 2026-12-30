<script lang="ts">
  import { tokens } from '#lib/tokens';
  import { getPerfStore } from '#lib/perf/tierStore.svelte';
  import { tiltFromPointer, posterTransform } from '#lib/effects/posterCard';

  let {
    title,
    year,
    rating,
    tiltEnabled = true,
    liftEnabled = true
  }: {
    title: string;
    year: number;
    rating: number;
    tiltEnabled?: boolean;
    liftEnabled?: boolean;
  } = $props();

  const perf = getPerfStore();
  // Desktop spacing scale starts at 4px, the same value as mobile xs. Use the
  // desktop scale so a future mobile token change cannot move desktop cards.
  const liftPx = tokens.desktop.spacing[0];

  let rotateX = $state(0);
  let rotateY = $state(0);
  let hovered = $state(false);

  const canTilt = $derived(tiltEnabled && !perf.reducedMotion && perf.tier !== 'low');
  const canLift = $derived(liftEnabled && !perf.reducedMotion);

  // One transform value for both effect 1 (tilt) and effect 3 (lift).
  const transform = $derived(
    posterTransform({
      rotateX,
      rotateY,
      liftPx,
      tiltEnabled: canTilt,
      liftEnabled: canLift && hovered
    })
  );

  // A tier or reduced-motion change can disable an active effect. Clear the
  // stale state so no tilt or hover lift remains.
  $effect(() => {
    if (!canTilt) {
      rotateX = 0;
      rotateY = 0;
    }
    if (!canLift) {
      hovered = false;
    }
  });

  function onPointerMove(event: PointerEvent) {
    if (!canTilt || event.pointerType === 'touch') return;
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const angles = tiltFromPointer(
      event.clientX - rect.left - rect.width / 2,
      event.clientY - rect.top - rect.height / 2,
      rect.width,
      rect.height
    );
    rotateX = angles.rotateX;
    rotateY = angles.rotateY;
  }

  function onPointerEnter(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    hovered = true;
  }

  function onPointerLeave() {
    hovered = false;
    rotateX = 0;
    rotateY = 0;
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<article
  class={['poster-card', canLift && hovered && 'lifted', perf.reducedMotion && 'instant']}
  style:transform={transform}
  data-tilt={canTilt}
  data-lift={canLift}
  onpointermove={onPointerMove}
  onpointerenter={onPointerEnter}
  onpointerleave={onPointerLeave}
>
  <div class="poster-shadow" aria-hidden="true"></div>
  <div class="poster-art" aria-hidden="true">
    <span>{title.slice(0, 2).toUpperCase()}</span>
  </div>
  <div class="poster-meta">
    <h3>{title}</h3>
    <p>{year} · ★ {rating.toFixed(1)}</p>
  </div>
</article>

<style>
  .poster-card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--lumora-space-sm);
    padding: var(--lumora-space-sm);
    border-radius: var(--lumora-radius-card);
    background: var(--lumora-surface-card);
    border: var(--lumora-elevation-0-border);
    transition: transform var(--lumora-motion-fast) var(--lumora-motion-ease-out);
    transform-origin: center;
    will-change: auto;
  }

  .poster-card.instant {
    transition: none;
  }

  .poster-shadow {
    position: absolute;
    inset: 0;
    border-radius: var(--lumora-radius-card);
    box-shadow: var(--lumora-elevation-2-shadow);
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--lumora-motion-fast) var(--lumora-motion-ease-out);
  }

  .poster-card.instant .poster-shadow {
    transition: none;
  }

  .poster-card.lifted .poster-shadow {
    opacity: 1;
  }

  .poster-art {
    display: grid;
    place-items: center;
    aspect-ratio: 2 / 3;
    border-radius: var(--lumora-radius-lg);
    background: linear-gradient(145deg, var(--lumora-surface-raised), var(--lumora-surface-high));
    color: var(--lumora-ink-accent);
    font-family: var(--lumora-font-display);
    font-size: var(--lumora-type-headlineSmall-size);
    font-weight: var(--lumora-type-headlineSmall-weight);
  }

  .poster-meta h3 {
    font-family: var(--lumora-font-display);
    font-size: var(--lumora-type-titleSmall-size);
    line-height: var(--lumora-type-titleSmall-line-height);
    margin: 0;
  }

  .poster-meta p {
    margin: 0;
    color: var(--lumora-ink-secondary);
    font-size: var(--lumora-type-bodySmall-size);
  }
</style>
