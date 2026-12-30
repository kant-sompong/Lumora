<script lang="ts">
  import { mockTitles } from '#lib/mock/data';
</script>

<div class="page">
  <h1>Player</h1>
  <div class="player-surface card stack">
    <div class="player-screen" aria-label="Mock player surface" role="img">▶</div>
    <div class="row">
      <strong>{mockTitles[0].title}</strong>
      <span class="muted">{mockTitles[0].runtime}</span>
    </div>
    <div class="row">
      <button type="button" class="btn btn-primary">Play mock</button>
      <button type="button" class="btn">Pause mock</button>
    </div>
    <p class="muted">Mock controls only. No playback engine in Phase 1.</p>
  </div>
</div>

<style>
  .player-screen {
    display: grid;
    place-items: center;
    aspect-ratio: 16 / 9;
    border-radius: var(--lumora-radius-sheet);
    border: var(--lumora-elevation-1-border);
    background: linear-gradient(145deg, var(--lumora-surface-raised), var(--lumora-surface-canvas));
    color: var(--lumora-ink-accent);
    font-size: var(--lumora-type-display-size);
  }
</style>
