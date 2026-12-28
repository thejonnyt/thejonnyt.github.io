const TTL_MS = 7 * 24 * 60 * 60 * 1000;

type PlaybackPosition = {
  currentTime: number;
  playbackRate: number;
  volume: number;
  muted: boolean;
  timestamp: number;
};

export function loadPosition(key: string): PlaybackPosition | null {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return null;
    const data = JSON.parse(saved) as PlaybackPosition;
    if (!Number.isFinite(data.timestamp) || data.timestamp < Date.now() - TTL_MS) return null;
    if (!Number.isFinite(data.currentTime) || data.currentTime <= 5) return null;
    if (!(data.playbackRate >= 0.5 && data.playbackRate <= 2)) return null;
    if (!(data.volume >= 0 && data.volume <= 1)) return null;
    return data;
  } catch {
    return null;
  }
}

export function savePosition(key: string, audio: HTMLAudioElement): void {
  if (!Number.isFinite(audio.duration)) return;
  try {
    if (audio.ended || audio.currentTime >= audio.duration - 5) {
      localStorage.removeItem(key);
    } else if (audio.currentTime > 0) {
      const position: PlaybackPosition = {
        currentTime: audio.currentTime,
        playbackRate: audio.playbackRate,
        volume: audio.volume,
        muted: audio.volume === 0,
        timestamp: Date.now(),
      };
      localStorage.setItem(key, JSON.stringify(position));
    }
  } catch {
    // Playback remains available when the browser blocks storage.
  }
}
