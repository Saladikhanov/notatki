import { IpodPlayer } from './element.ts';
import type { Item } from './element.ts';
import * as M from './machine.ts';
import * as P from './player.ts';
import { emptyStore, finished, nextSpeed, openEpisode, readStore, resumeAt, savePosition, seek, writeStore } from './podcast-rules.ts';
import type { Store } from './podcast-rules.ts';

const SAVE_EVERY = 5; // seconds of playing between two saves

const storage = (): Storage | undefined => {
  try {
    return window.localStorage;
  } catch {
    return undefined; // blocked: play with no resume
  }
};

// <podcast-player> (feature 013): the About iPod with an episode list. Select opens Now Playing paused;
// only Play starts sound. On Now Playing the wheel skips (+30 s, -15 s) and Select changes the speed.
// Speed and the position of each episode are kept in localStorage. The page text is the single copy (.podcast__article).
export class PodcastPlayer extends IpodPlayer {
  private store: Store = emptyStore();
  private lastSaved = 0;

  connectedCallback(): void {
    this.store = readStore(storage());
    super.connectedCallback();
    window.addEventListener('pagehide', () => this.persist());
    this.paintSpeed();
    // An episode page opens on Now Playing, with the menu and the list behind it.
    const slug = this.dataset.episode;
    if (!slug || this.musicIndex < 0) return;
    const index = this.tracks().findIndex((t) => t.node instanceof HTMLElement && t.node.dataset.slug === slug);
    if (index < 0) return;
    this.player = this.openTrack(index);
    this.state = { ...M.initial(this.musicIndex), stack: ['menu', 'list'], screen: 'playing', itemIndex: index };
    this.render(false);
  }

  private node(index: number): HTMLElement | undefined {
    return this.tracks()[index]?.node as HTMLElement | undefined;
  }

  private durationAt(index: number): number {
    return Number(this.node(index)?.dataset.duration ?? Number.NaN);
  }

  // Saves the position of the current episode (or removes it near the end).
  private persist(): void {
    const track = this.player.track;
    if (track === null) return;
    const slug = this.node(track)?.dataset.slug;
    if (!slug) return;
    this.store = savePosition(this.store, slug, this.player.elapsed, this.durationAt(track));
    writeStore(storage(), this.store);
  }

  private announce(text: string): void {
    this.$('[data-live]').textContent = text;
  }

  protected override openTrack(index: number): P.Player {
    const before = this.player;
    const next = openEpisode(before, index, this.tracks().length);
    if (next === before) return next;
    this.persist(); // the episode that was open keeps its place
    const slug = this.node(index)?.dataset.slug ?? '';
    return { ...next, elapsed: resumeAt(this.store.positions[slug], this.durationAt(next.track ?? 0)) };
  }

  // The list row shows the length only. The audio language is on the page, the Listen link and the About screen.
  protected override row(label: string, meta: string): HTMLElement {
    return super.row(label, meta.split(' · ')[0] ?? '');
  }

  protected override durationOf(): number {
    return this.durationAt(this.state.itemIndex);
  }

  protected override onSpace(): boolean {
    this.toggle();
    return true;
  }

  // On Now Playing the wheel skips: +30 s a step forward, -15 s back.
  protected override move(by: number): void {
    if (this.state.screen !== 'playing') {
      super.move(by);
      return;
    }
    if (by === 0 || this.player.track !== this.state.itemIndex) return;
    const elapsed = seek(this.player.elapsed, by, this.durationOf());
    this.player = { ...this.player, elapsed };
    if (this.audio && this.loaded === this.player.track) this.audio.currentTime = elapsed;
    this.paintTime();
    this.persist();
    this.announce((this.dataset.at ?? '').replace('{t}', P.clock(elapsed)));
  }

  // On Now Playing, Select (and Enter) changes the speed.
  protected override open(): void {
    if (this.state.screen !== 'playing') {
      super.open();
      return;
    }
    this.store = { ...this.store, speed: nextSpeed(this.store.speed) };
    writeStore(storage(), this.store);
    this.paintSpeed();
    this.announce(this.speedText());
  }

  private speedText(): string {
    return (this.dataset.speedLabel ?? '').replace('{s}', String(this.store.speed));
  }

  private paintSpeed(): void {
    const label = this.querySelector('[data-np-speed]');
    if (label) label.textContent = this.speedText();
    if (this.audio) {
      this.audio.playbackRate = this.store.speed;
      this.audio.preservesPitch = true;
    }
  }

  protected override ensureAudio(): HTMLAudioElement {
    const created = !this.audio;
    const audio = super.ensureAudio();
    if (created) {
      audio.playbackRate = this.store.speed;
      audio.preservesPitch = true;
      audio.addEventListener('timeupdate', () => {
        if (this.player.elapsed - this.lastSaved >= SAVE_EVERY || this.player.elapsed < this.lastSaved) {
          this.lastSaved = this.player.elapsed;
          this.persist();
        }
      });
      audio.addEventListener('pause', () => this.persist());
    }
    return audio;
  }

  // No Audio object before the first Play, so a page view or a Select never contacts the audio host.
  // A resumed episode seeks to its place when the file knows its length.
  protected override sync(): void {
    if (!this.audio && !this.player.playing) return;
    const track = this.player.track;
    const fresh = track !== null && this.loaded !== track;
    super.sync();
    if (fresh && this.audio && this.player.elapsed > 0) {
      const start = this.player.elapsed;
      this.audio.addEventListener('loadedmetadata', () => (this.audio!.currentTime = start), { once: true });
    }
    if (this.audio) this.audio.playbackRate = this.store.speed;
  }

  protected override advance(): void {
    // The episode ended: stop, forget its position, never move to the next one.
    this.player = { ...finished(this.player), elapsed: this.durationOf() };
    this.persist();
    this.player = { ...this.player, elapsed: 0 };
    this.sync();
    this.paintPlayer();
  }

  protected override playing(item: Item): void {
    super.playing(item);
    const node = item.node as HTMLElement;
    this.$('[data-np-artist]').textContent = node.dataset.author ?? '';
    this.paintSpeed();
  }

  // When the audio fails, the message gets a link to the post, the nearest text version.
  protected override paintPlayer(): void {
    super.paintPlayer();
    if (this.state.screen !== 'playing' || !this.failedTrack) return;
    const node = this.node(this.state.itemIndex);
    const href = node?.dataset.post;
    const label = node?.querySelector('p:last-of-type a')?.textContent;
    if (!href || !label) return;
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    this.$<HTMLElement>('[data-np-error]').append(' ', link);
  }

  protected override publishMetadata(item: Item | undefined): void {
    if (!item || !('mediaSession' in navigator)) return;
    const art = this.dataset.coverUrl;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: item.title,
      artist: (item.node as HTMLElement).dataset.author ?? '',
      album: this.dataset.series ?? '',
      artwork: art ? [{ src: art, sizes: '700x700', type: 'image/webp' }] : [],
    });
  }
}
