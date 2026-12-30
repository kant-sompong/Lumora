<script lang="ts">
  import { mockTitles } from '#lib/mock/data';
  import PosterCard from '#lib/components/effects/PosterCard.svelte';
</script>

<div class="page">
  <h1>Watchlist</h1>
  <div class="grid">
    {#each mockTitles.slice(0, 4) as item (item.id)}
      <PosterCard title={item.title} year={item.year} rating={item.rating} />
    {/each}
  </div>
</div>
