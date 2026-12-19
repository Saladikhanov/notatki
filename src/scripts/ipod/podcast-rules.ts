// Podcast player rules for the iPod. Pure functions, no DOM, no Audio. Extends player.ts (feature 013).
// Rules: specs/013-post-podcast/data-model.md ("Player state").
import type { Player } from './player.ts';

// Select on an episode opens Now Playing, paused (owner decision 2026-12-18): only Play starts the sound.
// A different episode stops the current one and starts at 0. The same episode keeps its state.
export function openEpisode(p: Player, index: number, count: number): Player {
  if (count < 1) return p;
  const track = Math.min(Math.max(index, 0), count - 1);
  if (p.track === track) return p;
  return { track, playing: false, elapsed: 0 };
}

// The episode ended on its own: stop where it is. It never moves on to the next episode.
export function finished(p: Player): Player {
  return { ...p, playing: false };
}

// ---------- Speed, skip and resume (feature 013, US3) ----------

export const SPEEDS = [1, 1.25, 1.5, 2] as const;
export const FORWARD = 30; // seconds per wheel step forward
export const BACK = 15; // seconds per wheel step back
export const END_MARGIN = 10; // a position with this many seconds or fewer left is not saved
export const STORE_KEY = 'notatki.podcast.v1';

// 1, 1.25, 1.5, 2, then 1 again. An unknown value gives 1.
export function nextSpeed(speed: number): number {
  const i = SPEEDS.indexOf(speed as (typeof SPEEDS)[number]);
  return i < 0 ? 1 : (SPEEDS[(i + 1) % SPEEDS.length] as number);
}

// One wheel step: +30 s forward, -15 s back. The result stays between 0 and the duration (an unknown duration only keeps it at 0 or more).
export function seek(elapsed: number, steps: number, duration: number): number {
  const target = elapsed + (steps > 0 ? steps * FORWARD : steps * BACK);
  const max = Number.isFinite(duration) && duration > 0 ? duration : Number.POSITIVE_INFINITY;
  return Math.min(Math.max(target, 0), max);
}

// The saved position, only when it is inside the episode and not within the last 10 seconds.
export function resumeAt(saved: number | undefined, duration: number): number {
  if (typeof saved !== 'number' || !Number.isFinite(saved)) return 0;
  return saved > 0 && saved < duration - END_MARGIN ? saved : 0;
}

export interface Store {
  speed: number;
  positions: Record<string, number>;
}

export const emptyStore = (): Store => ({ speed: 1, positions: {} });

// Missing, invalid or wrong-shape data gives the default. A storage that throws (blocked) gives the default too.
export function readStore(storage: Pick<Storage, 'getItem'> | undefined): Store {
  try {
    const raw = storage?.getItem(STORE_KEY);
    if (!raw) return emptyStore();
    const data = JSON.parse(raw) as { speed?: unknown; positions?: unknown };
    if (!data || typeof data !== 'object' || !data.positions || typeof data.positions !== 'object') return emptyStore();
    const positions: Record<string, number> = {};
    for (const [slug, value] of Object.entries(data.positions as Record<string, unknown>)) {
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) positions[slug] = value;
    }
    const speed = SPEEDS.includes(data.speed as (typeof SPEEDS)[number]) ? (data.speed as number) : 1;
    return { speed, positions };
  } catch {
    return emptyStore();
  }
}

// A full or blocked storage is not an error for the listener: the write is dropped.
export function writeStore(storage: Pick<Storage, 'setItem'> | undefined, store: Store): void {
  try {
    storage?.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Playing works without resume.
  }
}

// Returns a new store with the position of one episode: removed when 10 seconds or fewer are left (or nothing played).
export function savePosition(store: Store, slug: string, elapsed: number, duration: number): Store {
  const positions = { ...store.positions };
  if (elapsed > 0 && elapsed < duration - END_MARGIN) positions[slug] = Math.floor(elapsed);
  else delete positions[slug];
  return { ...store, positions };
}
