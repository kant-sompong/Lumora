<script lang="ts">
  import { mockTitles } from '#lib/mock/data';
  import PosterCard from '#lib/components/effects/PosterCard.svelte';
  import Spotlight from '#lib/components/effects/Spotlight.svelte';
  import HeroParallax from '#lib/components/effects/HeroParallax.svelte';
  import HoverTrailer from '#lib/components/effects/HoverTrailer.svelte';
  import Magnetic from '#lib/components/effects/Magnetic.svelte';
  import Ambient from '#lib/components/effects/Ambient.svelte';
  import Reveal from '#lib/components/effects/Reveal.svelte';
  import Modal from '#lib/components/effects/Modal.svelte';

  let tiltEnabled = $state(true);
  let liftEnabled = $state(true);

  const revealItems = [
    'Hero artwork fades in first',
    'Rows follow at 40ms steps',
    'Cast chips',
    'Similar titles',
    'Trailer block',
    'Watch options'
  ];
</script>

<div class="page">
  <h1>Lumora</h1>
  <p class="muted">Desktop redesign Phase 1, Wave 1. Mock data only.</p>

  <section class="stack" aria-labelledby="effect-4">
    <h2 id="effect-4">Effect 4 · HeroParallax (2 layers)</h2>
    <HeroParallax
      title="Featured: Dune: Part Two"
      subtitle="Two scroll-linked layers. Disabled in the low tier and with reduced motion."
    />
  </section>

  <section class="stack" aria-labelledby="effect-1-3">
    <h2 id="effect-1-3">Effects 1 &amp; 3 · PosterCard tilt and hover lift</h2>
    <div class="row">
      <label><input type="checkbox" bind:checked={tiltEnabled} /> Tilt (max 8°)</label>
      <label><input type="checkbox" bind:checked={liftEnabled} /> Hover lift</label>
    </div>
    <div class="grid">
      {#each mockTitles.slice(0, 4) as item (item.id)}
        <PosterCard
          title={item.title}
          year={item.year}
          rating={item.rating}
          {tiltEnabled}
          {liftEnabled}
        />
      {/each}
    </div>
  </section>

  <section class="stack" aria-labelledby="effect-2">
    <h2 id="effect-2">Effect 2 · Spotlight</h2>
    <Spotlight label="Spotlight demo">
      <strong>Move the pointer here</strong>
      <p class="muted">One rAF loop. It stops on leave.</p>
    </Spotlight>
  </section>

  <section class="stack" aria-labelledby="effect-5">
    <h2 id="effect-5">Effect 5 · PageTransition (220ms)</h2>
    <div class="card">
      <p class="muted">
        The whole route area fades and slides with the base motion token. Use the rail to navigate.
      </p>
    </div>
  </section>

  <section class="stack" aria-labelledby="effect-6">
    <h2 id="effect-6">Effect 6 · HoverTrailer (PARTIAL, logic only)</h2>
    <div class="card">
      <HoverTrailer />
    </div>
  </section>

  <section class="stack" aria-labelledby="effect-7">
    <h2 id="effect-7">Effect 7 · Magnetic (max 6px)</h2>
    <div class="card">
      <Magnetic label="Primary CTA" />
    </div>
  </section>

  <section class="stack" aria-labelledby="effect-8">
    <h2 id="effect-8">Effect 8 · Ambient (3-color gradient per title)</h2>
    <Ambient seed="Dune: Part Two">
      <h3>Dune: Part Two</h3>
      <p class="muted">Precomputed gradient from tokens. No live blur.</p>
    </Ambient>
  </section>

  <section class="stack" aria-labelledby="effect-9">
    <h2 id="effect-9">Effect 9 · Reveal (40ms stagger, max 6)</h2>
    <Reveal items={revealItems} />
  </section>

  <section class="stack" aria-labelledby="effect-10">
    <h2 id="effect-10">Effect 10 · Modal (scale 0.96 to 1 + scrim)</h2>
    <div class="card">
      <Modal title="Lumora modal" />
    </div>
  </section>
</div>
