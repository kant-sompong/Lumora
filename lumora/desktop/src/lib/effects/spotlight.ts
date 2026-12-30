export interface FrameScheduler {
  request(callback: () => void): number;
  cancel(id: number): void;
}

export interface SpotlightCallbacks {
  onMove?(x: number, y: number): void;
  onLeave?(): void;
}

export interface SpotlightEngine {
  onPointerMove(x: number, y: number): void;
  onPointerLeave(): void;
  readonly rafActive: boolean;
  readonly active: boolean;
  dispose(): void;
}

// One rAF loop while the pointer moves. It stops on leave.
export function createSpotlightEngine(
  scheduler: FrameScheduler,
  callbacks: SpotlightCallbacks = {}
): SpotlightEngine {
  let rafId: number | null = null;
  let pending: { x: number; y: number } | null = null;
  let active = false;

  function tick() {
    rafId = null;
    if (!pending) return;
    const { x, y } = pending;
    pending = null;
    callbacks.onMove?.(x, y);
  }

  function cancel() {
    if (rafId !== null) scheduler.cancel(rafId);
    rafId = null;
    pending = null;
  }

  return {
    onPointerMove(x: number, y: number) {
      active = true;
      pending = { x, y };
      if (rafId === null) rafId = scheduler.request(tick);
    },
    onPointerLeave() {
      active = false;
      cancel();
      callbacks.onLeave?.();
    },
    get rafActive() {
      return rafId !== null;
    },
    get active() {
      return active;
    },
    dispose() {
      active = false;
      cancel();
    }
  };
}
