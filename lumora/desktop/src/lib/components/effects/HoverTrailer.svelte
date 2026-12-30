<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { createHoverTrailerManager, type TrailerMediaElement } from '#lib/effects/hoverTrailer';
  import { mockTitles } from '#lib/mock/data';

  // LOGIC ONLY in Phase 1. This mock media object sits behind the
  // TrailerMediaElement interface. No <video> element is created.
  class MockTrailerMedia implements TrailerMediaElement {
    src: string | null = null;
    muted = false;
    currentTime = 0;
    events: string[] = [];
    load(url: string) {
      this.src = url;
      this.events = [...this.events, `load ${url}`].slice(-4);
    }
    play() {
      this.events = [...this.events, 'play'].slice(-4);
    }
    pause() {
      this.events = [...this.events, 'pause'].slice(-4);
    }
  }

  const media = new MockTrailerMedia();
  const manager = createHoverTrailerManager(media);

  let activeKey = $state<string | null>(null);
  let pendingKey = $state<string | null>(null);
  let events = $state<string[]>([]);
  let syncTimer: number | null = null;

  function clearSyncTimer() {
    if (syncTimer !== null) {
      window.clearTimeout(syncTimer);
      syncTimer = null;
    }
  }

  function sync() {
    activeKey = manager.activeKey;
    pendingKey = manager.pendingKey;
    events = [...media.events];
  }

  function scheduleSync() {
    clearSyncTimer();
    // Reflect the 500ms intent result in the demo.
    syncTimer = window.setTimeout(() => {
      syncTimer = null;
      sync();
    }, 520);
  }

  function startIntent(key: string, url: string) {
    manager.onIntentStart(key, url);
    sync();
    scheduleSync();
  }

  function cancelIntent() {
    clearSyncTimer();
    if (manager.pendingKey !== null) manager.onIntentCancel();
    manager.pause();
    sync();
  }

  onMount(() => {
    const pause = () => {
      clearSyncTimer();
      manager.pause();
      sync();
    };
    window.addEventListener('blur', pause);
    window.addEventListener('scroll', pause, { passive: true });
    return () => {
      window.removeEventListener('blur', pause);
      window.removeEventListener('scroll', pause);
    };
  });

  onDestroy(() => {
    clearSyncTimer();
    manager.dispose();
  });
</script>

<div class="trailer-demo">
  <p class="muted">
    Phase 1 logic only: 500ms intent, one at a time, pauses on blur or scroll. The media element is
    a mock behind the interface.
  </p>
  <div class="trailer-list">
    {#each mockTitles.slice(0, 3) as item (item.id)}
      <button
        type="button"
        class={['chip', activeKey === item.id && 'active']}
        onpointerenter={() => startIntent(item.id, item.trailerUrl)}
        onpointerleave={cancelIntent}
        onfocus={() => startIntent(item.id, item.trailerUrl)}
        onblur={cancelIntent}
      >
        {item.title}
      </button>
    {/each}
  </div>
  <p class="trailer-state" data-testid="trailer-state">
    {#if activeKey}
      Playing mock trailer: {activeKey}
    {:else if pendingKey}
      Waiting 500ms intent: {pendingKey}
    {:else}
      Idle
    {/if}
  </p>
  <p class="muted">Media events: {events.join(' · ') || 'none'}</p>
</div>

<style>
  .trailer-demo {
    display: flex;
    flex-direction: column;
    gap: var(--lumora-space-sm);
  }

  .trailer-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--lumora-space-sm);
  }

  .trailer-list .chip {
    transition: opacity var(--lumora-motion-fast) var(--lumora-motion-ease-out);
  }

  .trailer-list .chip.active {
    background: var(--lumora-chip-selected-background);
    color: var(--lumora-chip-selected-foreground);
  }

  .trailer-state {
    margin: 0;
  }
</style>
