<script lang="ts">
  import { getPerfStore } from '#lib/perf/tierStore.svelte';
  import { tokens } from '#lib/tokens';

  const perf = getPerfStore();
  const overrides = ['auto', 'low', 'mid', 'high'] as const;

  function setOverride(value: (typeof overrides)[number]) {
    perf.setOverride(value);
  }
</script>

<div class="page">
  <h1>Settings</h1>
  <section class="card stack">
    <h2>Performance tier</h2>
    <p class="muted">
      Probe tier: <strong>{perf.probeTier}</strong>. Effective tier: <strong>{perf.tier}</strong>.
    </p>
    <div class="row">
      {#each overrides as option (option)}
        <button
          type="button"
          class={['chip', perf.override === option && 'selected']}
          onclick={() => setOverride(option)}
        >
          {option}
        </button>
      {/each}
    </div>
    <p class="muted">
      Reduced motion: {perf.reducedMotion ? 'on' : 'off'} (follows prefers-reduced-motion).
    </p>
    <p class="muted">
      Tiers use PROVISIONAL frame-time thresholds in <code>src/lib/perf/constants.ts</code>.
    </p>
  </section>
  <section class="card stack">
    <h2>Motion tokens (from design/tokens/tokens.json)</h2>
    <p class="muted">
      fast {tokens.motion.fast.durationMs}ms · base {tokens.motion.base.durationMs}ms · slow
      {tokens.motion.slow.durationMs}ms
    </p>
  </section>
</div>

<style>
  .chip.selected {
    background: var(--lumora-chip-selected-background);
    color: var(--lumora-chip-selected-foreground);
  }
</style>
