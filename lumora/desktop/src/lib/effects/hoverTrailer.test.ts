import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHoverTrailerManager, type TrailerMediaElement } from './hoverTrailer';

function mockMedia(): TrailerMediaElement & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    src: null,
    muted: false,
    currentTime: 99,
    load(url: string) {
      this.src = url;
      calls.push(`load:${url}`);
    },
    play() {
      calls.push('play');
    },
    pause() {
      calls.push('pause');
    }
  };
}

describe('HoverTrailer: effect 6 (logic only, PARTIAL)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('waits 500ms of intent before playing muted media', () => {
    const media = mockMedia();
    const manager = createHoverTrailerManager(media);
    manager.onIntentStart('a', 'a.mp4');
    vi.advanceTimersByTime(499);
    expect(media.calls).toEqual([]);
    expect(manager.pendingKey).toBe('a');
    vi.advanceTimersByTime(1);
    expect(media.calls).toEqual(['load:a.mp4', 'play']);
    expect(media.muted).toBe(true);
    expect(media.currentTime).toBe(0);
    expect(manager.activeKey).toBe('a');
  });

  it('plays one at a time and cancels an intent before 500ms', () => {
    const media = mockMedia();
    const manager = createHoverTrailerManager(media);
    manager.onIntentStart('a', 'a.mp4');
    vi.advanceTimersByTime(200);
    manager.onIntentCancel('a');
    vi.advanceTimersByTime(1000);
    expect(media.calls).toEqual([]);

    manager.onIntentStart('a', 'a.mp4');
    vi.advanceTimersByTime(500);
    manager.onIntentStart('b', 'b.mp4');
    vi.advanceTimersByTime(500);
    expect(manager.activeKey).toBe('b');
    expect(media.calls).toEqual(['load:a.mp4', 'play', 'pause', 'load:b.mp4', 'play']);
  });

  it('pauses on blur or scroll', () => {
    const media = mockMedia();
    const manager = createHoverTrailerManager(media);
    manager.onIntentStart('a', 'a.mp4');
    vi.advanceTimersByTime(500);
    manager.pause();
    expect(manager.activeKey).toBeNull();
    expect(media.calls[media.calls.length - 1]).toBe('pause');
    manager.pause();
    expect(media.calls.filter((c) => c === 'pause')).toHaveLength(1);
  });

  it('clears the pending intent timer on dispose', () => {
    const media = mockMedia();
    const manager = createHoverTrailerManager(media);
    manager.onIntentStart('a', 'a.mp4');
    manager.dispose();
    vi.advanceTimersByTime(1000);
    expect(media.calls).toEqual([]);
    expect(manager.pendingKey).toBeNull();
    expect(manager.activeKey).toBeNull();
  });

  it('handles a rejected playback promise without an active trailer', async () => {
    const media = mockMedia();
    media.play = () => Promise.reject(new Error('NotAllowedError'));
    const manager = createHoverTrailerManager(media);
    manager.onIntentStart('a', 'a.mp4');
    vi.advanceTimersByTime(500);
    await Promise.resolve();
    await Promise.resolve();
    expect(manager.activeKey).toBeNull();
    expect(media.calls).toContain('pause');
  });
});
