<script lang="ts">
  import { mockTitles } from '#lib/mock/data';
  import PosterCard from '#lib/components/effects/PosterCard.svelte';
</script>

<div class="page">
  <h1>Browse</h1>
  <div class="row">
    <span class="chip">All</span>
    <span class="chip">Movies</span>
    <span class="chip">Series</span>
    <span class="chip">Animation</span>
  </div>
  <div class="grid">
    {#each mockTitles as item (item.id)}
      <PosterCard title={item.title} year={item.year} rating={item.rating} />
    {/each}
  </div>
</div>
