<script lang="ts">
  import { mockTitles } from '#lib/mock/data';
  import Ambient from '#lib/components/effects/Ambient.svelte';
  import Reveal from '#lib/components/effects/Reveal.svelte';
  import PosterCard from '#lib/components/effects/PosterCard.svelte';

  const title = mockTitles[0];
  const revealItems = [
    'Overview',
    'Cast and crew',
    'Where to watch',
    'Trailer',
    'Similar titles',
    'Reviews'
  ];
</script>

<div class="page">
  <h1>Detail</h1>
  <Ambient seed={title.title}>
    <h2>{title.title}</h2>
    <p class="muted">{title.year} · {title.runtime} · ★ {title.rating.toFixed(1)}</p>
    <p>{title.overview}</p>
  </Ambient>
  <section class="stack">
    <h2>Reveal</h2>
    <Reveal items={revealItems} />
  </section>
  <section class="grid">
    <PosterCard title={title.title} year={title.year} rating={title.rating} />
  </section>
</div>
