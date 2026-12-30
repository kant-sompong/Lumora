import { EFFECT_LIMITS } from './constants';

export interface ModalSnapshot {
  open: boolean;
  animating: boolean;
  willChange: boolean;
}

export interface ModalController {
  readonly snapshot: ModalSnapshot;
  show(): void;
  hide(): void;
  destroy(): void;
}

export interface ModalOptions {
  durationMs: number;
  schedule?: (callback: () => void, ms: number) => number;
  cancel?: (id: number) => void;
  onChange?: (snapshot: ModalSnapshot) => void;
  // When true, show() and hide() apply immediately without an animation window.
  isReducedMotion?: () => boolean;
}

// Effect 10: scale 0.96 -> 1 plus scrim fade. will-change is set only while
// the open or close animation runs, then removed.
export function createModalController(options: ModalOptions): ModalController {
  const schedule = options.schedule ?? ((cb, ms) => setTimeout(cb, ms) as unknown as number);
  const cancel = options.cancel ?? ((id) => clearTimeout(id));
  let timer: number | null = null;
  let snapshot: ModalSnapshot = { open: false, animating: false, willChange: false };

  function emit() {
    options.onChange?.({ ...snapshot });
  }

  function startAnimation(open: boolean) {
    if (timer !== null) {
      cancel(timer);
      timer = null;
    }
    if (options.isReducedMotion?.()) {
      snapshot = { open, animating: false, willChange: false };
      emit();
      return;
    }
    snapshot = { open, animating: true, willChange: true };
    emit();
    timer = schedule(() => {
      timer = null;
      snapshot = { ...snapshot, animating: false, willChange: false };
      emit();
    }, options.durationMs);
  }

  return {
    get snapshot() {
      return { ...snapshot };
    },
    show() {
      startAnimation(true);
    },
    hide() {
      startAnimation(false);
    },
    destroy() {
      if (timer !== null) cancel(timer);
      timer = null;
      snapshot = { open: false, animating: false, willChange: false };
    }
  };
}

export const MODAL_SCALE_FROM = EFFECT_LIMITS.MODAL_SCALE_FROM;
