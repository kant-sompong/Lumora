import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/svelte';
import { tick } from 'svelte';
import { getPerfStore } from '#lib/perf/tierStore.svelte';
import PosterCard from './PosterCard.svelte';
import Spotlight from './Spotlight.svelte';
import Magnetic from './Magnetic.svelte';
import Modal from './Modal.svelte';
import HeroParallax from './HeroParallax.svelte';

function pointerEvent(type: string, props: Record<string, unknown>): Event {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.assign(event, props);
  return event;
}

function stubRect(element: Element, width = 200, height = 300) {
  element.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      right: width,
      bottom: height,
      width,
      height,
      x: 0,
      y: 0,
      toJSON: () => ({})
    }) as DOMRect;
}

describe('Desktop effect components with perf changes', () => {
  const perf = getPerfStore();

  beforeEach(() => {
    perf.setOverride('auto');
    perf.setReducedMotion(false);
  });

  afterEach(() => {
    cleanup();
    perf.setOverride('auto');
    perf.setReducedMotion(false);
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    vi.restoreAllMocks();
  });

  it('PosterCard resets tilt and hover state and drops transitions when disabled', async () => {
    const { container } = render(PosterCard, {
      title: 'Dune: Part Two',
      year: 2024,
      rating: 8.5
    });
    const card = container.querySelector('.poster-card') as HTMLElement;
    stubRect(card);

    card.dispatchEvent(pointerEvent('pointerenter', { pointerType: 'mouse' }));
    card.dispatchEvent(
      pointerEvent('pointermove', { pointerType: 'mouse', clientX: 200, clientY: 0 })
    );
    await tick();
    expect(card.getAttribute('data-tilt')).toBe('true');
    expect(card.style.transform).toContain('rotate');
    expect(card.classList.contains('lifted')).toBe(true);

    perf.setReducedMotion(true);
    await tick();
    expect(card.getAttribute('data-tilt')).toBe('false');
    expect(card.getAttribute('data-lift')).toBe('false');
    expect(card.classList.contains('lifted')).toBe(false);
    expect(card.classList.contains('instant')).toBe(true);
    expect(card.style.transform).toBe('none');
    // Touch pointers must not set tilt or hover.
    card.dispatchEvent(pointerEvent('pointerenter', { pointerType: 'touch' }));
    card.dispatchEvent(
      pointerEvent('pointermove', { pointerType: 'touch', clientX: 10, clientY: 10 })
    );
    await tick();
    expect(card.classList.contains('lifted')).toBe(false);
    expect(card.style.transform).toBe('none');
  });

  it('Spotlight ignores touch and clears state and pending work when disabled', async () => {
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(
      () => 1 as unknown as number
    );
    const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    const { container } = render(Spotlight, { label: 'Spotlight demo' });
    const root = container.querySelector('.spotlight') as HTMLElement;

    root.dispatchEvent(
      pointerEvent('pointermove', { pointerType: 'touch', clientX: 10, clientY: 10 })
    );
    await tick();
    expect(root.classList.contains('active')).toBe(false);
    expect(raf).not.toHaveBeenCalled();

    root.dispatchEvent(
      pointerEvent('pointermove', { pointerType: 'mouse', clientX: 20, clientY: 30 })
    );
    await tick();
    expect(root.classList.contains('active')).toBe(true);
    expect(raf).toHaveBeenCalledTimes(1);

    perf.setOverride('low');
    await tick();
    expect(root.classList.contains('active')).toBe(false);
    expect(root.style.getPropertyValue('--spot-x')).toBe('');
    expect(root.style.getPropertyValue('--spot-y')).toBe('');
    expect(cancel).toHaveBeenCalled();
  });

  it('HeroParallax skips scroll work and resets layers when disabled', async () => {
    const raf = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation(() => 1 as unknown as number);
    const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    Object.defineProperty(window, 'scrollY', { value: 120, configurable: true });
    const { container } = render(HeroParallax, {
      title: 'Featured',
      subtitle: 'Two scroll-linked layers'
    });
    const back = container.querySelector('.hero-layer-back') as HTMLElement;
    const front = container.querySelector('.hero-layer-front') as HTMLElement;

    window.dispatchEvent(new Event('scroll'));
    expect(raf).toHaveBeenCalledTimes(1);

    perf.setOverride('low');
    await tick();
    expect(cancel).toHaveBeenCalled();
    expect(back.style.transform).toBe('translate3d(0px, 0px, 0px)');
    expect(front.style.transform).toBe('translate3d(0px, 0px, 0px)');

    window.dispatchEvent(new Event('scroll'));
    expect(raf).toHaveBeenCalledTimes(1);
  });

  it('Magnetic resets the offset when disabled and drops transitions under reduced motion', async () => {
    const { container } = render(Magnetic, { label: 'Primary CTA' });
    const button = container.querySelector('button') as HTMLButtonElement;
    stubRect(button, 120, 40);

    button.dispatchEvent(
      pointerEvent('pointermove', { pointerType: 'mouse', clientX: 500, clientY: 500 })
    );
    await tick();
    expect(button.style.transform).not.toBe('translate3d(0px, 0px, 0px)');

    perf.setOverride('low');
    await tick();
    expect(button.style.transform).toBe('translate3d(0px, 0px, 0px)');

    perf.setOverride('auto');
    perf.setReducedMotion(true);
    await tick();
    expect(button.classList.contains('instant')).toBe(true);
    button.dispatchEvent(
      pointerEvent('pointermove', { pointerType: 'mouse', clientX: 500, clientY: 500 })
    );
    await tick();
    expect(button.style.transform).toBe('translate3d(0px, 0px, 0px)');
  });

  it('Modal focuses the dialog, contains Tab, closes on Escape and restores focus', async () => {
    perf.setReducedMotion(true);
    const { getByRole, queryByRole } = render(Modal, { title: 'Lumora modal' });
    const trigger = getByRole('button', { name: 'Open modal' });

    trigger.focus();
    await fireEvent.click(trigger);
    await tick();

    const dialog = getByRole('dialog');
    expect(document.activeElement).toBe(dialog);
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe(
      dialog.querySelector('h3')?.getAttribute('id')
    );
    expect(dialog.classList.contains('instant')).toBe(true);

    await fireEvent.keyDown(dialog, { key: 'Tab' });
    const closeButton = getByRole('button', { name: 'Close' });
    expect(document.activeElement).toBe(closeButton);

    await fireEvent.keyDown(closeButton, { key: 'Tab', shiftKey: true });
    expect(dialog.contains(document.activeElement)).toBe(true);

    await fireEvent.keyDown(closeButton, { key: 'Escape' });
    await tick();

    expect(queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
