<script lang="ts">
  import { onMount } from 'svelte';
  import { invoke } from '@tauri-apps/api/core';
  import { getPerfStore } from '#lib/perf/tierStore.svelte';
  import { PERF_THRESHOLDS, PERF_PROVISIONAL } from '#lib/perf/constants';

  interface PlatformInfo {
    os: string;
    webview2Version: string | null;
    dataDir: string;
  }

  const perf = getPerfStore();
  let info = $state<PlatformInfo | null>(null);
  let error = $state('');
  let loading = $state(true);

  async function load() {
    loading = true;
    error = '';
    if (typeof window === 'undefined' || !('__TAURI_INTERNALS__' in window)) {
      error = 'Not running under Tauri. The platform command is not available in a browser.';
      loading = false;
      return;
    }
    try {
      info = await invoke<PlatformInfo>('platform_info');
    } catch (cause) {
      error = cause instanceof Error ? cause.message : String(cause);
    } finally {
      loading = false;
    }
  }

  onMount(load);
</script>

<div class="page">
  <h1>Diagnostics</h1>
  <section class="card stack">
    <h2>Platform</h2>
    {#if loading}
      <p class="muted">Loading platform info…</p>
    {:else if error}
      <p class="muted">{error}</p>
    {:else if info}
      <p>OS: <strong>{info.os}</strong></p>
      <p>WebView2 version: <strong>{info.webview2Version ?? 'n/a'}</strong></p>
      <p>Data directory: <code>{info.dataDir}</code></p>
    {/if}
  </section>
  <section class="card stack">
    <h2>Performance</h2>
    <p>Probe tier: <strong>{perf.probeTier}</strong></p>
    <p>Override: <strong>{perf.override}</strong></p>
    <p>Effective tier: <strong>{perf.tier}</strong></p>
    <p>Reduced motion: <strong>{perf.reducedMotion ? 'on' : 'off'}</strong></p>
    <p class="muted">
      Thresholds ({PERF_PROVISIONAL ? 'PROVISIONAL' : 'final'}): high avg ≤
      {PERF_THRESHOLDS.highMaxAvgMs}ms, low avg ≥ {PERF_THRESHOLDS.lowMinAvgMs}ms.
    </p>
  </section>
</div>
