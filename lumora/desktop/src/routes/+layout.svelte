<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import PageTransition from '#lib/components/effects/PageTransition.svelte';
  import { getPerfStore } from '#lib/perf/tierStore.svelte';

  let { children } = $props();
  const perf = getPerfStore();

  const navItems = [
    { href: '/', label: 'Home', icon: '⌂' },
    { href: '/browse', label: 'Browse', icon: '▦' },
    { href: '/search', label: 'Search', icon: '⌕' },
    { href: '/detail', label: 'Detail', icon: '◈' },
    { href: '/calendar', label: 'Calendar', icon: '▣' },
    { href: '/watchlist', label: 'Watchlist', icon: '★' },
    { href: '/player', label: 'Player', icon: '▶' },
    { href: '/settings', label: 'Settings', icon: '⚙' },
    { href: '/diagnostics', label: 'Diagnostics', icon: '◆' }
  ];

  onMount(() => perf.start());
</script>

<div class="shell">
  <nav class="rail" aria-label="Main navigation">
    {#each navItems as item (item.href)}
      <a
        href={item.href}
        class={['rail-link', page.url.pathname === item.href && 'active']}
        aria-label={item.label}
        title={item.label}
      >
        <span aria-hidden="true">{item.icon}</span>
      </a>
    {/each}
  </nav>
  <main class="content">
    <PageTransition>
      {@render children()}
    </PageTransition>
  </main>
</div>

<style>
  .shell {
    display: flex;
    min-height: 100vh;
    background: var(--lumora-surface-base);
  }

  .rail {
    position: sticky;
    top: 0;
    align-self: flex-start;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--lumora-space-xs);
    width: var(--lumora-layout-space64);
    min-height: 100vh;
    padding: var(--lumora-space-sm) var(--lumora-space-xs);
    background: var(--lumora-surface-canvas);
    border-right: var(--lumora-elevation-1-border);
  }

  .rail-link {
    display: grid;
    place-items: center;
    width: var(--lumora-layout-space40);
    height: var(--lumora-layout-space40);
    border-radius: var(--lumora-radius-lg);
    color: var(--lumora-ink-secondary);
    font-size: var(--lumora-type-titleMedium-size);
    transition: opacity var(--lumora-motion-fast) var(--lumora-motion-ease-out);
  }

  .rail-link:hover {
    background: var(--lumora-surface-raised);
    color: var(--lumora-ink-primary);
  }

  .rail-link.active {
    background: var(--lumora-surface-high);
    color: var(--lumora-ink-accent);
  }

  .content {
    flex: 1;
    min-width: 0;
  }
</style>
