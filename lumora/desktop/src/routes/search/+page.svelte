<script lang="ts">
  import { mockTitles } from '#lib/mock/data';
  import PosterCard from '#lib/components/effects/PosterCard.svelte';

  let query = $state('');
  const results = $derived(
    query.trim() === ''
      ? mockTitles.slice(0, 4)
      : mockTitles.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()))
  );
</script>

<div class="page">
  <h1>Search</h1>
  <input class="input" type="search" placeholder="Search mock titles" bind:value={query} />
  <p class="muted">{results.length} mock result(s)</p>
  <div class="grid">
    {#each results as item (item.id)}
      <PosterCard title={item.title} year={item.year} rating={item.rating} />
    {/each}
  </div>
</div>
