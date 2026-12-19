import { accumulate, angleDelta, angleOf, STEP_DEGREES, WHEEL_DELTA_PER_STEP } from './wheel.ts';
import * as M from './machine.ts';
import * as P from './player.ts';

// <ipod-player>: reads the article, drives four screens (menu, list, reading, Now Playing), and highlights the chosen section.
// All text comes from the article (the single copy). Contract: specs/007-about-ipod/contracts/dom-contract.md

export interface Item {
  title: string;
  meta: string;
  audio: string;
  links: Link[];
  node: Element;
}
export interface Link {
  label: string;
  href: string;
}
export interface Section {
  id: string;
  title: string;
  node: HTMLElement;
  items: Item[];
}

const WIDE = '(min-width: 900px)';
const TURN_START = 12; // degrees of turning before a touch counts as a drag, not a tap
const REDUCED = '(prefers-reduced-motion: reduce)';

export class IpodPlayer extends HTMLElement {
  protected sections: Section[] = [];
  protected counts: number[] = [];
  protected state: M.State = M.initial();
  protected article: HTMLElement | null = null;
  protected liveTimer = 0;
  protected musicIndex = -1;
  protected leaf: M.LeafFn = () => 'reading';
  protected rest = 0;
  protected wheelRest = 0;
  protected lastAngle = 0;
  protected dragging = false;
  protected turned = false;
  protected travel = 0;
  protected pressedAt = 0;
  protected pressTimer = 0;
  protected player: P.Player = P.idle();
  protected audio: HTMLAudioElement | null = null;
  protected loaded = -1; // index of the track in this.audio
  protected failedTrack = false;

  protected $<T extends HTMLElement>(selector: string): T {
    return this.querySelector(selector) as T;
  }

  connectedCallback(): void {
    this.article = document.querySelector<HTMLElement>(this.dataset.article ?? '.about__article');
    if (!this.article) return;
    this.sections = [...this.article.querySelectorAll<HTMLElement>('[data-section]')].map((node) => {
      const title = node.querySelector('h2')?.textContent ?? '';
      const items = [...node.querySelectorAll<HTMLElement>('[data-item]')].map((item) => ({
        title: item.querySelector('h3')?.textContent ?? title,
        meta: item.querySelector('.about__meta')?.textContent ?? '',
        audio: item.dataset.audio ?? '',
        links: this.collectLinks(item),
        node: item,
      }));
      // A section with no items (contact) still opens one reading screen.
      return { id: node.id, title, node, items: items.length ? items : [{ title, meta: '', audio: '', links: this.collectLinks(node), node }] };
    });
    this.counts = this.sections.map((s) => s.items.length);
    // An item opens: music to Now Playing, the contact section straight to its links, the rest to reading.
    this.leaf = (sectionIndex, itemIndex) => {
      const section = this.sections[sectionIndex];
      if (sectionIndex === this.musicIndex) return 'playing';
      return section?.id === 'contact' && (section.items[itemIndex]?.links.length ?? 0) > 0 ? 'links' : 'reading';
    };
    this.musicIndex = this.sections.findIndex((s) => s.id === (this.dataset.audioSection ?? 'music'));
    this.state = M.initial();

    const wheel = this.$<HTMLElement>('.ipod__wheel');
    wheel.addEventListener('pointerdown', (e) => this.onDown(e, wheel));
    wheel.addEventListener('pointermove', (e) => this.onMove(e, wheel));
    wheel.addEventListener('pointerup', (e) => this.onUp(e, wheel));
    wheel.addEventListener('pointercancel', (e) => this.onUp(e, wheel));
    wheel.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    this.addEventListener('keydown', (e) => this.onKey(e, wheel));
    this.addEventListener('keyup', () => this.release());
    // A double tap on the wheel must not select text nearby (iOS does it even when CSS says no).
    this.addEventListener('selectstart', (e) => e.preventDefault());
    this.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach((b) => {
      b.disabled = false;
      b.addEventListener('click', () => {
        const action = b.dataset.action;
        if (action === 'play') this.toggle();
        else if (action === 'open') this.open();
        else if (action === 'back') this.apply(M.back(this.state));
        else this.skip(action === 'next' ? 1 : -1);
      });
    });
    this.$<HTMLElement>('.ipod__screen').addEventListener('click', (e) => this.onRowTap(e));
    this.$<HTMLElement>('[data-text]').addEventListener('scroll', () => this.progress(), { passive: true });
    this.article.addEventListener('click', (e) => {
      const h2 = (e.target as Element).closest('h2');
      const index = h2 ? this.sections.findIndex((s) => s.node.contains(h2)) : -1;
      if (index >= 0) this.apply(M.selectSection(index, this.counts));
    });
    matchMedia(WIDE).addEventListener('change', () => {
      this.mode();
      this.paintBars();
    });
    window.addEventListener('resize', () => this.paintBars(), { passive: true });

    // Share links: #<section id> selects that section on load, and when the hash changes (back button, link in the text).
    this.fromHash(false);
    window.addEventListener('hashchange', () => this.fromHash(true));

    wheel.removeAttribute('aria-disabled');
    const root = this.closest<HTMLElement>('.about');
    if (root) root.dataset.ready = 'true';
    this.mode();
    this.render(false);
  }

  // Wide: the article is on screen, so the iPod screen is hidden from assistive technology.
  protected mode(): void {
    const wide = matchMedia(WIDE).matches;
    const screen = this.$<HTMLElement>('.ipod__screen');
    if (wide) screen.setAttribute('aria-hidden', 'true');
    else screen.removeAttribute('aria-hidden');
    screen.querySelectorAll<HTMLElement>('a').forEach((a) => (wide ? a.setAttribute('tabindex', '-1') : a.removeAttribute('tabindex')));
  }

  // Selects the section named by the address hash. An unknown hash (such as #plain) is ignored.
  protected fromHash(render: boolean): void {
    const index = M.sectionFromHash(location.hash, this.sections.map((s) => s.id));
    if (index < 0 || index === this.state.sectionIndex) return;
    this.state = M.selectSection(index, this.counts);
    if (render) this.render(true);
  }

  // The address always names the selected section. `replaceState` adds no history step.
  protected syncHash(): void {
    const id = this.section().id;
    if (location.hash === `#${id}`) return;
    history.replaceState(history.state, '', `${location.pathname}${location.search}#${id}`);
  }

  protected apply(next: M.State): void {
    if (next === this.state) return;
    this.dismissTip();
    const opened = next.screen === 'playing' && this.state.screen !== 'playing';
    const changed = next.sectionIndex !== this.state.sectionIndex;
    this.state = next;
    if (changed) this.syncHash();
    // Select on a track opens Now Playing and plays it. Sound starts only here, after a press.
    if (opened) {
      this.failedTrack = false;
      this.player = this.openTrack(next.itemIndex);
      this.sync();
    }
    this.render(true);
  }

  protected move(by: number): void {
    if (by === 0) return;
    if (this.state.screen === 'reading') {
      const text = this.$<HTMLElement>('[data-text]');
      const line = parseFloat(getComputedStyle(text).lineHeight) || 20;
      text.scrollBy({ top: by * line, behavior: 'auto' });
      return;
    }
    // On Now Playing the wheel does nothing: volume is the device's (iOS ignores audio.volume).
    if (this.state.screen === 'playing') return;
    this.apply(M.step(this.state, this.counts, by, this.item().links.length));
  }

  // Tap or click a row: select it and open it, as the wheel and the centre button would.
  protected onRowTap(e: MouseEvent): void {
    // The arrow at the left of the header goes back one screen, like the Menu button.
    if ((e.target as Element).closest('.ipod__back') && this.state.screen !== 'menu') {
      this.apply(M.back(this.state));
      return;
    }
    const row = (e.target as Element).closest('.ipod__row');
    const rows = row?.parentElement;
    const screen = rows?.closest<HTMLElement>('[data-layer]')?.dataset.layer;
    if (!row || !rows || (screen !== 'menu' && screen !== 'list' && screen !== 'links')) return;
    const index = [...rows.children].indexOf(row);
    const s = this.state;
    const current = screen === 'menu' ? s.sectionIndex : screen === 'list' ? s.itemIndex : s.linkIndex;
    const stepped = M.step(s, this.counts, index - current, this.item().links.length);
    if (screen === 'links') {
      this.apply(stepped);
      this.followLink();
      return;
    }
    const open = M.open(stepped, this.counts, this.leaf, 0);
    this.apply(open === s ? stepped : open);
  }

  protected item(): Item {
    // On the menu the stored item index can be stale (it belongs to the last open list).
    const items = this.section().items;
    return (items[this.state.itemIndex] ?? items[0]) as Item;
  }

  // Centre button or Enter. On the links screen it opens the selected link.
  protected open(): void {
    if (this.state.screen === 'links') {
      this.followLink();
      return;
    }
    this.apply(M.open(this.state, this.counts, this.leaf, this.item().links.length));
  }

  protected followLink(): void {
    const link = this.item().links[this.state.linkIndex];
    if (!link) return;
    if (link.href.startsWith('mailto:')) window.location.href = link.href;
    else window.open(link.href, '_blank', 'noopener');
  }

  protected collectLinks(node: Element): Link[] {
    return [...node.querySelectorAll<HTMLAnchorElement>('a[href]')].map((a) => ({
      label: a.textContent?.trim() ?? a.href,
      href: a.href,
    }));
  }

  // Physical click: the pressed symbol presses in, the centre button sinks, Android vibrates.
  // A press shows for at least 90ms, so a quick tap is still seen.
  // The first-use line goes away after the first move.
  protected dismissTip(): void {
    this.querySelector('[data-tip]')?.remove();
  }

  protected press(button: Element | null): void {
    this.dismissTip();
    const action = (button as HTMLElement | null)?.dataset.action;
    const side = action === 'back' ? 'top' : action === 'next' ? 'right' : action === 'prev' ? 'left' : action === 'play' ? 'bottom' : action === 'open' ? 'centre' : '';
    if (!side) return;
    window.clearTimeout(this.pressTimer);
    this.pressedAt = performance.now();
    this.$<HTMLElement>('.ipod__wheel').dataset.press = side;
    // Android vibrates a little; iOS Safari has no Vibration API, so the call is skipped there.
    navigator.vibrate?.(8);
  }

  protected release(now = false): void {
    window.clearTimeout(this.pressTimer);
    const wait = now ? 0 : Math.max(0, 90 - (performance.now() - this.pressedAt));
    this.pressTimer = window.setTimeout(() => delete this.$<HTMLElement>('.ipod__wheel').dataset.press, wait);
  }

  // Pointer drag around the wheel. A tap clicks the wedge under it; the drag starts (and captures
  // the pointer) only after the finger has turned a few degrees, so a tap is never taken as a turn.
  protected onDown(e: PointerEvent, wheel: HTMLElement): void {
    if (wheel.getAttribute('aria-disabled') === 'true') return;
    this.dragging = true;
    this.turned = false;
    this.travel = 0;
    this.rest = 0;
    this.lastAngle = this.angle(e, wheel);
    this.press((e.target as Element).closest('button'));
  }
  protected onMove(e: PointerEvent, wheel: HTMLElement): void {
    if (!this.dragging) return;
    const now = this.angle(e, wheel);
    const delta = angleDelta(this.lastAngle, now);
    this.lastAngle = now;
    if (!this.turned) {
      this.travel += delta;
      if (Math.abs(this.travel) < TURN_START) return;
      this.turned = true;
      this.release(true); // turning is not a press
      try {
        wheel.setPointerCapture(e.pointerId);
      } catch {
        // A synthetic or ended pointer cannot be captured. The drag still works while it stays on the wheel.
      }
      this.rest = 0;
      this.move(accumulate(0, this.travel, STEP_DEGREES).steps);
      this.rest = accumulate(0, this.travel, STEP_DEGREES).rest;
      return;
    }
    const result = accumulate(this.rest, delta, STEP_DEGREES);
    this.rest = result.rest;
    this.move(result.steps);
  }
  protected onUp(e: PointerEvent, wheel: HTMLElement): void {
    this.dragging = false;
    this.release();
    if (wheel.hasPointerCapture(e.pointerId)) wheel.releasePointerCapture(e.pointerId);
  }
  protected angle(e: PointerEvent, wheel: HTMLElement): number {
    const r = wheel.getBoundingClientRect();
    return angleOf(r.left + r.width / 2, r.top + r.height / 2, e.clientX, e.clientY);
  }

  // The mouse wheel turns the click wheel only while it has focus (after a click or Tab).
  // Otherwise the page scrolls as usual, so the iPod never traps the scroll.
  protected onWheel(e: WheelEvent): void {
    const wheel = this.$<HTMLElement>('.ipod__wheel');
    if (!wheel.contains(document.activeElement)) return;
    e.preventDefault();
    const result = accumulate(this.wheelRest, e.deltaY, WHEEL_DELTA_PER_STEP);
    this.wheelRest = result.rest;
    this.move(result.steps);
  }

  protected onKey(e: KeyboardEvent, wheel: HTMLElement): void {
    if (e.key === 'Escape') {
      if (this.state.screen !== 'menu') {
        e.preventDefault();
        this.apply(M.back(this.state));
      }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && (e.target as Element).closest('.ipod__wheel button')) this.press(e.target as Element);
    if (e.target !== wheel) return;
    const by = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (by) {
      e.preventDefault();
      this.move(by);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      this.open();
    } else if (e.key === ' ' && this.onSpace()) {
      e.preventDefault();
    }
  }

  // ---------- Music ----------
  // Sound starts only after a press: the Audio object is created on the first Play or Select.

  protected tracks(): Item[] {
    return this.musicIndex < 0 ? [] : (this.sections[this.musicIndex] as Section).items;
  }

  // Hooks for a subclass (the podcast player). The defaults are the About behaviour.
  // Select on a track: About starts it (P.select); the podcast opens it paused.
  protected openTrack(index: number): P.Player {
    return P.select(this.player, index, this.tracks().length);
  }

  // The length of the track on Now Playing, in seconds. About reads it from the audio file.
  protected durationOf(): number {
    return this.audio?.duration ?? Number.NaN;
  }

  // Space on the focused wheel. Return true when it was handled. About does nothing with it.
  protected onSpace(): boolean {
    return false;
  }

  protected ensureAudio(): HTMLAudioElement {
    if (this.audio) return this.audio;
    const audio = new Audio();
    audio.preload = 'none';
    audio.addEventListener('timeupdate', () => {
      this.player = { ...this.player, elapsed: audio.currentTime };
      this.paintTime();
    });
    audio.addEventListener('durationchange', () => this.paintTime());
    audio.addEventListener('ended', () => this.advance());
    audio.addEventListener('error', () => this.fail());
    this.audio = audio;
    return audio;
  }

  // Brings the Audio object in line with the player state.
  protected sync(): void {
    const { track, playing, elapsed } = this.player;
    if (track === null) return;
    const src = this.tracks()[track]?.audio;
    if (!src) return;
    const audio = this.ensureAudio();
    if (this.loaded !== track) {
      this.failedTrack = false;
      this.loaded = track;
      audio.src = src;
      this.publishMetadata(this.tracks()[track]);
    } else if (Math.abs(audio.currentTime - elapsed) > 0.75) {
      audio.currentTime = elapsed;
    }
    if (playing) {
      audio.play().catch((error: unknown) => {
        if ((error as DOMException)?.name !== 'AbortError') this.fail();
      });
    } else {
      audio.pause();
    }
  }

  // The system Now Playing widget otherwise shows the page title and favicon. The artwork is a
  // full-bleed square: the system applies its own rounded mask.
  protected publishMetadata(item: Item | undefined): void {
    if (!item || !('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: item.title,
      artist: item.meta,
      album: document.title,
      artwork: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-1024.png', sizes: '1024x1024', type: 'image/png' },
      ],
    });
  }

  protected fail(): void {
    this.failedTrack = true;
    this.loaded = -1;
    this.player = P.failed(this.player);
    this.audio?.pause();
    this.paintPlayer();
    const message = this.dataset.audioError ?? '';
    this.say(message, message, 0, 0);
  }

  // The track ended: go on, or stop after the last one.
  protected advance(): void {
    this.player = P.ended(this.player, this.tracks().length);
    this.followTrack(true);
  }

  // Play/Pause. With no track it starts track 1 and shows Now Playing.
  protected toggle(): void {
    const count = this.tracks().length;
    if (!count) return;
    const wasIdle = this.player.track === null;
    if (this.failedTrack) this.failedTrack = false;
    this.player = P.toggle(this.player, count);
    this.sync();
    if (wasIdle) {
      const stack: M.Screen[] = count === 1 ? ['menu'] : ['menu', 'list'];
      this.apply({ ...M.initial(this.musicIndex), stack, screen: 'playing', itemIndex: this.player.track ?? 0 });
    } else {
      this.paintPlayer();
    }
  }

  // Previous and Next: on a track they skip tracks; elsewhere they step the selection.
  protected skip(by: number): void {
    if (this.state.screen !== 'playing' || this.player.track === null) {
      this.move(by);
      return;
    }
    const count = this.tracks().length;
    this.player = by > 0 ? P.next(this.player, count) : P.previous(this.player);
    this.followTrack(true);
  }

  // After the track changed: the screen follows it, the audio follows the state.
  protected followTrack(announce: boolean): void {
    this.sync();
    const track = this.player.track;
    if (this.state.screen === 'playing' && track !== null && track !== this.state.itemIndex) {
      this.state = { ...this.state, itemIndex: track };
      this.render(announce);
    } else {
      this.paintPlayer();
    }
  }

  protected paintTime(): void {
    if (this.state.screen !== 'playing') return;
    const duration = this.durationOf();
    const elapsed = this.player.elapsed;
    this.$('[data-elapsed]').textContent = P.clock(elapsed);
    this.$('[data-remaining]').textContent = P.remaining(elapsed, duration);
    const value = Number.isFinite(duration) && duration > 0 ? Math.min(elapsed / duration, 1) : 0;
    this.$<HTMLElement>('[data-np-fill]').style.width = `${(value * 100).toFixed(1)}%`;
  }

  // Play button state, and the Now Playing details.
  protected paintPlayer(): void {
    const button = this.querySelector<HTMLElement>('[data-action=play]');
    button?.setAttribute('aria-pressed', String(this.player.playing));
    if (this.state.screen !== 'playing') return;
    const current = this.player.track === this.state.itemIndex;
    // The header shows the play state, as on the real Now Playing screen.
    // Drawn in CSS from data-state: a text glyph (▶) turns into a colour emoji on iOS.
    const count = this.$<HTMLElement>('[data-count]');
    count.textContent = '';
    count.dataset.state = current && this.player.playing ? 'play' : 'pause';
    const error = this.$<HTMLElement>('[data-np-error]');
    error.hidden = !this.failedTrack;
    error.textContent = this.dataset.audioError ?? '';
    this.paintTime();
  }

  protected section(): Section {
    return this.sections[this.state.sectionIndex] as Section;
  }

  protected render(announce: boolean): void {
    const { screen, sectionIndex, itemIndex } = this.state;
    const section = this.section();
    const item = section.items[itemIndex] as Item;
    this.dataset.screen = screen;
    this.querySelectorAll<HTMLElement>('[data-layer]').forEach((layer) => (layer.hidden = layer.dataset.layer !== screen));

    let title = this.dataset.menuTitle ?? '';
    let selected = section.title;
    let n = sectionIndex + 1;
    let total = this.sections.length;
    if (screen === 'menu') {
      this.mark('[data-rows="menu"]', sectionIndex);
      this.querySelectorAll<HTMLElement>('[data-cover]').forEach((c, i) => c.classList.toggle('is-front', i === sectionIndex));
    } else if (screen === 'list') {
      title = section.title;
      const list = this.$<HTMLElement>('[data-rows="list"]');
      list.replaceChildren(...section.items.map((it) => this.row(it.title, it.meta)));
      this.mark('[data-rows="list"]', itemIndex);
      selected = item.title;
      n = itemIndex + 1;
      total = section.items.length;
    } else if (screen === 'links') {
      title = this.dataset.linksTitle ?? '';
      const links = item.links;
      this.$<HTMLElement>('[data-rows="links"]').replaceChildren(...links.map((l) => this.row(l.label, this.host(l.href))));
      this.mark('[data-rows="links"]', this.state.linkIndex);
      selected = links[this.state.linkIndex]?.label ?? item.title;
      n = this.state.linkIndex + 1;
      total = links.length;
    } else if (screen === 'playing') {
      title = this.dataset.nowTitle ?? '';
      selected = item.title;
      n = itemIndex + 1;
      total = section.items.length;
      this.playing(item);
    } else {
      title = section.title;
      selected = item.title;
      n = itemIndex + 1;
      total = section.items.length;
      this.reading(item);
    }
    this.$('[data-title]').textContent = title;
    this.$('[data-count]').textContent = `${n}/${total}`;
    this.$<HTMLElement>('.ipod__back').hidden = screen === 'menu';

    this.highlight(sectionIndex);
    this.paintPlayer();
    this.paintBars();
    if (announce && screen === 'links') this.say(section.title, selected, n, total);
    else if (announce && screen === 'playing') this.say(item.title, item.meta || item.title, n, total);
    else if (announce) this.say(screen === 'menu' ? title : section.title, selected, n, total);
  }

  // A thin scroll indicator for rows that do not all fit. The iPod screen has a fixed height.
  protected bars = new Map<HTMLElement, HTMLElement>();

  protected paintBars(): void {
    this.querySelectorAll<HTMLElement>('[data-rows]').forEach((list) => this.paintBar(list));
  }

  protected paintBar(list: HTMLElement): void {
    let bar = this.bars.get(list);
    if (!bar) {
      bar = document.createElement('i');
      bar.className = 'ipod__scrollbar';
      bar.setAttribute('aria-hidden', 'true');
      bar.append(document.createElement('b'));
      list.parentElement?.append(bar);
      this.bars.set(list, bar);
      list.addEventListener('scroll', () => this.paintBar(list), { passive: true });
    }
    const height = list.clientHeight;
    const max = list.scrollHeight - height;
    if (height === 0 || max <= 1) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const thumb = Math.max((height * height) / list.scrollHeight, 14);
    bar.style.cssText = `top:${list.offsetTop}px;height:${height}px;left:${list.offsetLeft + list.offsetWidth}px`;
    (bar.firstElementChild as HTMLElement).style.cssText = `height:${thumb}px;transform:translateY(${(list.scrollTop / max) * (height - thumb)}px)`;
  }

  protected host(href: string): string {
    if (href.startsWith('mailto:')) return href.slice(7);
    try {
      return new URL(href).hostname.replace(/^www\./, '');
    } catch {
      return href;
    }
  }

  protected playing(item: Item): void {
    this.$('[data-np-title]').textContent = item.title;
    this.$('[data-np-artist]').textContent = item.meta;
    const total = this.section().items.length;
    this.$('[data-np-of]').textContent = (this.dataset.of ?? '').replace('{n}', String(this.state.itemIndex + 1)).replace('{total}', String(total));
    this.$('[data-np-letter]').textContent = item.title.charAt(0).toLocaleUpperCase();
    // Proof of concept: the real cover loads on the first press that opens Now Playing.
    const url = this.dataset.coverUrl;
    if (url) {
      const img = this.$<HTMLImageElement>('[data-np-img]');
      if (!img.getAttribute('src')) img.src = url;
      img.hidden = false;
      this.$<HTMLElement>('[data-np-letter]').hidden = true;
    }
    this.$<HTMLElement>('[data-np-cover]').style.setProperty('--cover', `var(--ipod-cover-${(this.state.itemIndex % 5) + 1})`);
  }

  protected row(label: string, meta: string): HTMLElement {
    const li = document.createElement('li');
    li.className = 'ipod__row';
    li.dataset.row = '';
    const text = document.createElement('span');
    text.className = 'ipod__label';
    text.textContent = label;
    li.append(text);
    if (meta) {
      const small = document.createElement('small');
      small.className = 'ipod__meta';
      small.textContent = meta;
      li.append(small);
    }
    return li;
  }

  // Marks the selected row and keeps it visible without scrolling the page.
  protected mark(selector: string, index: number): void {
    const list = this.$<HTMLElement>(selector);
    [...list.children].forEach((row, i) => {
      if (i === index) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    });
    const row = list.children[index] as HTMLElement | undefined;
    if (!row) return;
    this.slideTitle(row.querySelector<HTMLElement>('.ipod__label'));
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  }

  private slide = 0;

  // A title cut by the row slides once to show its end (like a real iPod). Not with reduced motion.
  private slideTitle(label: HTMLElement | null): void {
    cancelAnimationFrame(this.slide);
    this.querySelectorAll<HTMLElement>('.ipod__label').forEach((el) => {
      el.scrollLeft = 0;
      el.style.textOverflow = '';
    });
    if (!label || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const far = label.scrollWidth - label.clientWidth;
    if (far <= 0) return;
    const start = performance.now() + 900;
    const ms = Math.max(1200, (far / 40) * 1000);
    const step = (now: number): void => {
      if (now >= start) {
        label.style.textOverflow = 'clip';
        label.scrollLeft = far * Math.min(1, (now - start) / ms);
        if (now - start >= ms) return;
      }
      this.slide = requestAnimationFrame(step);
    };
    this.slide = requestAnimationFrame(step);
  }

  protected reading(item: Item): void {
    const text = this.$<HTMLElement>('[data-text]');
    const title = document.createElement('div');
    title.className = 'ipod__item-title';
    title.textContent = item.title;
    // The header already shows the section. Repeat the item title only when it adds something.
    const parts: Node[] = item.title === this.section().title ? [] : [title];
    if (item.meta) {
      const meta = document.createElement('div');
      meta.className = 'ipod__meta';
      meta.textContent = item.meta;
      parts.push(meta);
    }
    item.node.querySelectorAll(':scope > :not(h3):not(.about__meta)').forEach((el) => parts.push(el.cloneNode(true)));
    // Sections with no items (contact) hold their content directly under the section node.
    if (item.node.hasAttribute('data-section')) {
      parts.length = 1;
      item.node.querySelectorAll(':scope > :not(h2)').forEach((el) => parts.push(el.cloneNode(true)));
    }
    text.replaceChildren(...parts);
    const hint = this.$<HTMLElement>('[data-hint]');
    hint.hidden = item.links.length === 0;
    hint.textContent = (this.dataset.linkHint ?? '').replace('{n}', String(item.links.length));
    text.scrollTop = 0;
    this.mode();
    this.progress();
  }

  protected progress(): void {
    const text = this.$<HTMLElement>('[data-text]');
    const max = text.scrollHeight - text.clientHeight;
    const value = max > 0 ? text.scrollTop / max : 0;
    this.state = M.setScroll(this.state, value);
    this.$<HTMLElement>('[data-fill]').style.width = `${Math.round(value * 100)}%`;
  }

  // Highlights the chosen section in the article and brings it into view (wide layout only).
  protected highlight(index: number): void {
    const label = this.dataset.selectedLabel ?? '';
    this.sections.forEach((s, i) => {
      if (i === index) {
        s.node.setAttribute('data-selected', '');
        s.node.dataset.label = label;
      } else {
        s.node.removeAttribute('data-selected');
        s.node.removeAttribute('data-label');
      }
    });
    if (this.article && getComputedStyle(this.article).display !== 'none' && matchMedia(WIDE).matches) {
      this.section().node.scrollIntoView({ block: 'nearest', behavior: matchMedia(REDUCED).matches ? 'auto' : 'smooth' });
    }
  }

  // Announces the last change after 120ms, so a fast turn is read once.
  protected say(screen: string, item: string, n: number, total: number): void {
    window.clearTimeout(this.liveTimer);
    this.liveTimer = window.setTimeout(() => {
      // When the screen and the item have the same name, say it once.
      const pattern = screen === item ? (this.dataset.pattern ?? '').replace('{screen}, ', '') : (this.dataset.pattern ?? '');
      const text = pattern
        .replace('{screen}', screen)
        .replace('{item}', item)
        .replace('{n}', String(n))
        .replace('{total}', String(total));
      this.$('[data-live]').textContent = text;
    }, 120);
  }
}
