<script lang="ts">
  import { onDestroy } from 'svelte';
  import { tokenDurationMs } from '#lib/tokens';
  import { getPerfStore } from '#lib/perf/tierStore.svelte';
  import { createModalController, MODAL_SCALE_FROM, type ModalSnapshot } from '#lib/effects/modal';

  let { title = 'Modal demo' }: { title?: string } = $props();

  const perf = getPerfStore();
  let snapshot = $state<ModalSnapshot>({ open: false, animating: false, willChange: false });

  const controller = createModalController({
    durationMs: tokenDurationMs('base'),
    onChange(next) {
      snapshot = next;
    }
  });

  const canBlur = $derived(perf.tier !== 'low' && !perf.reducedMotion);

  onDestroy(() => controller.destroy());
</script>

<div class="modal-demo">
  <button type="button" class="btn btn-primary" onclick={() => controller.show()}>
    Open modal
  </button>

  {#if snapshot.open || snapshot.animating}
    <div
      class={['scrim', snapshot.open && 'visible', canBlur && 'blur']}
      role="presentation"
      onclick={() => controller.hide()}
    >
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class={['dialog', snapshot.open && 'visible']}
        role="dialog"
        tabindex="-1"
        onkeydown={(event) => { if (event.key === 'Escape') controller.hide(); }}
        aria-modal="true"
        aria-label={title}
        style:--modal-scale-from={MODAL_SCALE_FROM}
        style:will-change={snapshot.willChange ? 'transform, opacity' : 'auto'}
        onclick={(event) => event.stopPropagation()}
      >
        <h3>{title}</h3>
        <p class="muted">Scale 0.96 to 1, scrim fade, will-change only while animating.</p>
        <button type="button" class="btn" onclick={() => controller.hide()}>Close</button>
      </div>
    </div>
  {/if}
</div>

<style>
  .modal-demo {
    display: flex;
    flex-direction: column;
    gap: var(--lumora-space-sm);
  }

  .scrim {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: grid;
    place-items: center;
    padding: var(--lumora-space-lg);
    background: var(--lumora-surface-scrim);
    opacity: 0;
    transition: opacity var(--lumora-motion-base) var(--lumora-motion-ease-out);
  }

  /* At most one backdrop-filter layer; disabled in the low tier and reduced motion. */
  .scrim.blur {
    backdrop-filter: blur(var(--lumora-layout-space2));
  }

  .scrim.visible {
    opacity: 1;
  }

  .dialog {
    width: min(420px, 100%);
    padding: var(--lumora-space-lg);
    border-radius: var(--lumora-radius-sheet);
    background: var(--lumora-surface-raised);
    border: var(--lumora-elevation-1-border);
    box-shadow: var(--lumora-elevation-2-shadow);
    transform: scale(var(--modal-scale-from));
    opacity: 0;
    transition:
      transform var(--lumora-motion-base) var(--lumora-motion-ease-out),
      opacity var(--lumora-motion-base) var(--lumora-motion-ease-out);
  }

  .dialog.visible {
    transform: scale(1);
    opacity: 1;
  }

  .dialog h3 {
    font-family: var(--lumora-font-display);
    margin: 0 0 var(--lumora-space-sm);
  }
</style>
