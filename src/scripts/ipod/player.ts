// Music player rules for the iPod. Pure functions, no DOM, no Audio.
// Rules: specs/007-about-ipod/data-model.md ("Music additions").

export const RESTART_AFTER = 3; // seconds

export interface Player {
  track: number | null; // index of the current track, or none
  playing: boolean;
  elapsed: number; // seconds
}

export function idle(): Player {
  return { track: null, playing: false, elapsed: 0 };
}

// Start a track from the beginning. Selecting the current track only resumes it.
export function select(p: Player, index: number, count: number): Player {
  if (count < 1) return p;
  const track = Math.min(Math.max(index, 0), count - 1);
  if (p.track === track) return { ...p, playing: true };
  return { ...p, track, playing: true, elapsed: 0 };
}

// Play/Pause. With no current track it starts track 1.
export function toggle(p: Player, count: number): Player {
  if (count < 1) return p;
  if (p.track === null) return select(p, 0, count);
  return { ...p, playing: !p.playing };
}

// Next: the next track; on the last track, stop and reset to its start.
export function next(p: Player, count: number): Player {
  if (p.track === null || count < 1) return p;
  if (p.track >= count - 1) return { ...p, playing: false, elapsed: 0 };
  return { ...p, track: p.track + 1, elapsed: 0 };
}

// The track ended on its own: same as Next.
export const ended = next;

// Previous: restart after 3 seconds, else the previous track (stay on the first).
export function previous(p: Player): Player {
  if (p.track === null) return p;
  if (p.elapsed > RESTART_AFTER || p.track === 0) return { ...p, elapsed: 0 };
  return { ...p, track: p.track - 1, elapsed: 0 };
}

// An audio error: stop and go back to the start of the track.
export function failed(p: Player): Player {
  return { ...p, playing: false, elapsed: 0 };
}

const two = (n: number) => String(n).padStart(2, '0');

// 0:07, 3:12, 1:02:15 from one hour (never negative, never NaN)
export function clock(seconds: number): string {
  const s = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  if (s >= 3600) return `${Math.floor(s / 3600)}:${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}`;
  return `${Math.floor(s / 60)}:${two(s % 60)}`;
}

// -3:12 (time left; empty duration shows -0:00)
export function remaining(elapsed: number, duration: number): string {
  const left = Number.isFinite(duration) && duration > elapsed ? duration - elapsed : 0;
  return `-${clock(left)}`;
}
