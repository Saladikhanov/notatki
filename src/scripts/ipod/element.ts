import { accumulate, angleDelta, angleOf, STEP_DEGREES, WHEEL_DELTA_PER_STEP } from './wheel.ts';
import * as M from './machine.ts';

// <ipod-player>: reads the article, drives three screens, and highlights the chosen section.
// All text comes from the article (the single copy). Contract: specs/007-about-ipod/contracts/dom-contract.md

interface Item {
  title: string;
  meta: string;
  node: Element;
}
interface Section {
  id: string;
  title: string;
  node: HTMLElement;
  items: Item[];
}

const WIDE = '(min-width: 900px)';
const REDUCED = '(prefers-reduced-motion: reduce)';

export class IpodPlayer extends HTMLElement {
  private sections: Section[] = [];
  private counts: number[] = [];
  private state: M.State = M.initial();
  private article: HTMLElement | null = null;
  private liveTimer = 0;
  private rest = 0;
  private wheelRest = 0;
  private lastAngle = 0;
  private dragging = false;
  private tourTimer = 0;

  private $<T extends HTMLElement>(selector: string): T {
    return this.querySelector(selector) as T;
  }

  connectedCallback(): void {
    this.article = document.querySelector<HTMLElement>('.about__article');
    if (!this.article) return;
    this.sections = [...this.article.querySelectorAll<HTMLElement>('[data-section]')].map((node) => {
      const title = node.querySelector('h2')?.textContent ?? '';
      const items = [...node.querySelectorAll<HTMLElement>('[data-item]')].map((item) => ({
        title: item.querySelector('h3')?.textContent ?? title,
        meta: item.querySelector('.about__meta')?.textContent ?? '',
        node: item,
      }));
      // A section with no items (contact) still opens one reading screen.
      return { id: node.id, title, node, items: items.length ? items : [{ title, meta: '', node }] };
    });
    this.counts = this.sections.map((s) => s.items.length);
    this.state = M.initial();

    const wheel = this.$<HTMLElement>('.ipod__wheel');
    wheel.addEventListener('pointerdown', (e) => this.onDown(e, wheel));
    wheel.addEventListener('pointermove', (e) => this.onMove(e, wheel));
    wheel.addEventListener('pointerup', (e) => this.onUp(e, wheel));
    wheel.addEventListener('pointercancel', (e) => this.onUp(e, wheel));
    wheel.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    this.addEventListener('keydown', (e) => this.onKey(e, wheel));
    this.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach((b) => {
      b.disabled = false;
      b.addEventListener('click', () => {
        const action = b.dataset.action;
        if (action === 'tour') {
          this.touring() ? this.stopTour() : this.startTour();
          return;
        }
        this.stopTour();
        if (action === 'open') this.apply(M.open(this.state, this.counts));
        else if (action === 'back') this.apply(M.back(this.state));
        else this.move(action === 'next' ? 1 : -1);
      });
    });
    this.$<HTMLElement>('[data-text]').addEventListener('scroll', () => this.progress(), { passive: true });
    this.article.addEventListener('click', (e) => {
      const h2 = (e.target as Element).closest('h2');
      const index = h2 ? this.sections.findIndex((s) => s.node.contains(h2)) : -1;
      if (index >= 0) this.apply(M.selectSection(index, this.counts));
    });
    matchMedia(WIDE).addEventListener('change', () => this.mode());

    wheel.removeAttribute('aria-disabled');
    const root = this.closest<HTMLElement>('.about');
    if (root) root.dataset.ready = 'true';
    this.mode();
    this.render(false);
  }

  // Wide: the article is on screen, so the iPod screen is hidden from assistive technology.
  private mode(): void {
    const wide = matchMedia(WIDE).matches;
    const screen = this.$<HTMLElement>('.ipod__screen');
    if (wide) screen.setAttribute('aria-hidden', 'true');
    else screen.removeAttribute('aria-hidden');
    screen.querySelectorAll<HTMLElement>('a').forEach((a) => (wide ? a.setAttribute('tabindex', '-1') : a.removeAttribute('tabindex')));
  }

  private apply(next: M.State): void {
    if (next === this.state) return;
    this.state = next;
    this.render(true);
  }

  private move(by: number): void {
    if (by === 0) return;
    if (this.state.screen === 'reading') {
      const text = this.$<HTMLElement>('[data-text]');
      const line = parseFloat(getComputedStyle(text).lineHeight) || 20;
      text.scrollBy({ top: by * line, behavior: 'auto' });
      return;
    }
    this.apply(M.step(this.state, this.counts, by));
  }

  // Pointer drag around the wheel.
  private onDown(e: PointerEvent, wheel: HTMLElement): void {
    this.stopTour();
    if (wheel.getAttribute('aria-disabled') === 'true' || (e.target as Element).closest('button')) return;
    this.dragging = true;
    this.rest = 0;
    this.lastAngle = this.angle(e, wheel);
    try {
      wheel.setPointerCapture(e.pointerId);
    } catch {
      // A synthetic or ended pointer cannot be captured. The drag still works while it stays on the wheel.
    }
  }
  private onMove(e: PointerEvent, wheel: HTMLElement): void {
    if (!this.dragging) return;
    const now = this.angle(e, wheel);
    const result = accumulate(this.rest, angleDelta(this.lastAngle, now), STEP_DEGREES);
    this.rest = result.rest;
    this.lastAngle = now;
    this.move(result.steps);
  }
  private onUp(e: PointerEvent, wheel: HTMLElement): void {
    this.dragging = false;
    if (wheel.hasPointerCapture(e.pointerId)) wheel.releasePointerCapture(e.pointerId);
  }
  private angle(e: PointerEvent, wheel: HTMLElement): number {
    const r = wheel.getBoundingClientRect();
    return angleOf(r.left + r.width / 2, r.top + r.height / 2, e.clientX, e.clientY);
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault();
    this.stopTour();
    const result = accumulate(this.wheelRest, e.deltaY, WHEEL_DELTA_PER_STEP);
    this.wheelRest = result.rest;
    this.move(result.steps);
  }

  private onKey(e: KeyboardEvent, wheel: HTMLElement): void {
    if (e.key !== 'Tab' && e.key !== 'Shift') this.stopTour();
    if (e.key === 'Escape') {
      if (this.state.screen !== 'menu') {
        e.preventDefault();
        this.apply(M.back(this.state));
      }
      return;
    }
    if (e.target !== wheel) return;
    const by = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (by) {
      e.preventDefault();
      this.move(by);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      this.apply(M.open(this.state, this.counts));
    }
  }

  // Play/Pause: an automatic tour. One move every 4 seconds; any other control stops it.
  private touring(): boolean {
    return this.tourTimer !== 0;
  }

  private startTour(): void {
    this.tourTimer = window.setInterval(() => this.tick(), 4000);
    this.$('[data-action=tour]').setAttribute('aria-pressed', 'true');
    this.tick();
  }

  private stopTour(): void {
    if (!this.tourTimer) return;
    window.clearInterval(this.tourTimer);
    this.tourTimer = 0;
    this.$('[data-action=tour]').setAttribute('aria-pressed', 'false');
  }

  private tick(): void {
    const text = this.$<HTMLElement>('[data-text]');
    const atEnd = text.scrollTop + text.clientHeight >= text.scrollHeight - 1;
    const action = M.tourAction(this.state, this.counts, atEnd);
    if (action === 'stop') this.stopTour();
    else if (action === 'scroll') text.scrollBy({ top: text.clientHeight * 0.8, behavior: 'auto' });
    else this.apply(M.step(this.state, this.counts, 1));
  }

  disconnectedCallback(): void {
    this.stopTour();
  }

  private section(): Section {
    return this.sections[this.state.sectionIndex] as Section;
  }

  private render(announce: boolean): void {
    const { screen, sectionIndex, itemIndex } = this.state;
    const section = this.section();
    const item = section.items[itemIndex] as Item;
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
    } else {
      title = item.title;
      selected = item.title;
      n = itemIndex + 1;
      total = section.items.length;
      this.reading(item);
    }
    this.$('[data-title]').textContent = title;
    this.$('[data-count]').textContent = `${n}/${total}`;
    this.$<HTMLElement>('.ipod__back').hidden = screen === 'menu';

    this.highlight(sectionIndex);
    if (announce) this.say(screen === 'menu' ? title : section.title, selected, n, total);
  }

  private row(label: string, meta: string): HTMLElement {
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
  private mark(selector: string, index: number): void {
    const list = this.$<HTMLElement>(selector);
    [...list.children].forEach((row, i) => {
      if (i === index) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    });
    const row = list.children[index] as HTMLElement | undefined;
    if (!row) return;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
  }

  private reading(item: Item): void {
    const text = this.$<HTMLElement>('[data-text]');
    const title = document.createElement('div');
    title.className = 'ipod__item-title';
    title.textContent = item.title;
    const parts: Node[] = [title];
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
    text.scrollTop = 0;
    this.mode();
    this.progress();
  }

  private progress(): void {
    const text = this.$<HTMLElement>('[data-text]');
    const max = text.scrollHeight - text.clientHeight;
    const value = max > 0 ? text.scrollTop / max : 0;
    this.state = M.setScroll(this.state, value);
    this.$<HTMLElement>('[data-fill]').style.width = `${Math.round(value * 100)}%`;
  }

  // Highlights the chosen section in the article and brings it into view (wide layout only).
  private highlight(index: number): void {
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
  private say(screen: string, item: string, n: number, total: number): void {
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
