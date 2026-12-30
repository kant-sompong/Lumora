<script lang="ts">
  import { mockCalendar } from '#lib/mock/data';
</script>

<div class="page">
  <h1>Calendar</h1>
  <div class="stack">
    {#each mockCalendar as entry (entry.id)}
      <div class="card row">
        <strong>{entry.date}</strong>
        <span>{entry.title}</span>
        <span class="chip">{entry.label}</span>
      </div>
    {/each}
  </div>
</div>
