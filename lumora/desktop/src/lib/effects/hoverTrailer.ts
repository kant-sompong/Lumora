import { EFFECT_LIMITS } from './constants';

// Phase 1 is LOGIC ONLY. The media element sits behind this interface so a
// real <video> can be plugged in later without changing the logic.
//
// Real media integration note: HTMLMediaElement.play() returns a promise that
// can reject. When a real <video> replaces the mock, catch that promise:
// - Ignore AbortError when a pause, a new intent or a src change interrupts play.
// - Keep the element muted so autoplay policy does not cause NotAllowedError.
// - For any other rejection, clear the active trailer and keep the UI idle.
export interface TrailerMediaElement {
  src: string | null;
  muted: boolean;
  currentTime: number;
  load(url: string): void;
  play(): Promise<void> | void;
  pause(): void;
}

export interface TrailerTimers {
  set(callback: () => void, ms: number): number;
  clear(id: number): void;
}

export interface HoverTrailerManager {
  onIntentStart(key: string, url: string): void;
  onIntentCancel(key?: string): void;
  pause(): void;
  readonly activeKey: string | null;
  readonly pendingKey: string | null;
  dispose(): void;
}

export const defaultTrailerTimers: TrailerTimers = {
  set: (callback, ms) => setTimeout(callback, ms) as unknown as number,
  clear: (id) => clearTimeout(id)
};

export function createHoverTrailerManager(
  media: TrailerMediaElement,
  timers: TrailerTimers = defaultTrailerTimers,
  intentMs: number = EFFECT_LIMITS.HOVER_TRAILER_INTENT_MS
): HoverTrailerManager {
  let timerId: number | null = null;
  let pendingKey: string | null = null;
  let activeKey: string | null = null;

  function clearTimer() {
    if (timerId !== null) timers.clear(timerId);
    timerId = null;
    pendingKey = null;
  }

  function stopCurrent() {
    if (activeKey !== null) {
      media.pause();
      activeKey = null;
    }
  }

  function startPlayback() {
    try {
      const result = media.play();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {
          // Rejected playback (for example autoplay policy or an aborted load)
          // must never leave the UI showing a stale active trailer.
          stopCurrent();
        });
      }
    } catch {
      stopCurrent();
    }
  }

  return {
    onIntentStart(key: string, url: string) {
      // One trailer at a time: cancel the pending intent and stop the current one.
      clearTimer();
      stopCurrent();
      pendingKey = key;
      timerId = timers.set(() => {
        timerId = null;
        pendingKey = null;
        stopCurrent();
        activeKey = key;
        media.muted = true;
        media.currentTime = 0;
        media.load(url);
        startPlayback();
      }, intentMs);
    },
    onIntentCancel(key?: string) {
      if (key !== undefined && key !== pendingKey) return;
      clearTimer();
    },
    pause() {
      // Pauses on blur or scroll: drop the intent timer and stop playback.
      clearTimer();
      stopCurrent();
    },
    get activeKey() {
      return activeKey;
    },
    get pendingKey() {
      return pendingKey;
    },
    dispose() {
      clearTimer();
      stopCurrent();
    }
  };
}
