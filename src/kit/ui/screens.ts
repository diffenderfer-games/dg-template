/**
 * kit/ui: one screen at a time (title, play, pause, result, lobby…), with presence.
 * Source: dg-template src/kit/ui/ (kit v1.0). Copy byte-identical; change it in the template first.
 * Docs: docs/kit/ui.md § "Screens"
 *
 * `show(name, build)` swaps the screen; the root gets `data-screen=<name>`
 * (CSS and the screenshot runner read it), and presence is reported for the
 * screen, coalesced (only when it changes; garbage `show()`). A screen drawn again
 * keeps where it was scrolled to: the screen and every scrolled part inside it, even
 * one the game made after the screen mounted (a card it wraps the lobby in), found
 * again by its path of tags and classes, and set again once the game has dressed the
 * new screen (a microtask and two frames later) unless the player scrolls first, or the game
 * or a pad moves that part itself after it was put back (a strip sliding to a pick; a part
 * whose contents the dressing rebuilt lost its scroll in the move, and gets it back). On a
 * touch screen a new one opens at its top (its autofocus control is focused without
 * scrolling to it).
 */
import type { PresenceInput } from '@diffenderfer-games/hub';
import { ui } from './root.ts';

/** The control in `el` with the same test id as `was` (not `was` itself), or null. */
function sameControl(el: HTMLElement, was: HTMLElement): HTMLElement | null {
  const id = was.dataset['testid'];
  if (id === undefined || el.contains(was)) return null;
  return [...el.querySelectorAll<HTMLElement>('[data-testid]')].find((c) => c.dataset['testid'] === id) ?? null;
}

/** An element's step: its tag and classes. */
function keyOf(x: Element): string {
  return [x.tagName, ...[...x.classList].sort()].join('.');
}

/** An element's step with its index among like siblings (`DIV.a:2`). */
function stepOf(e: Element): string {
  const k = keyOf(e);
  const i = e.parentElement ? [...e.parentElement.children].filter((c) => keyOf(c) === k).indexOf(e) : 0;
  return `${k}:${String(i)}`;
}

/** Where an element sits under `root`: tag and classes of each step, with the index among like siblings. */
function pathOf(el: Element, root: Element): string {
  const steps: string[] = [];
  for (let e: Element | null = el; e !== null && e !== root; e = e.parentElement) steps.push(stepOf(e));
  return steps.reverse().join('>');
}

/** The element at `path` under `root` (walked down step by step: no path for every element), or null. */
function atPath(root: Element, path: string): Element | null {
  if (path === '') return root;
  let at: Element = root;
  for (const step of path.split('>')) {
    const cut = step.lastIndexOf(':');
    const k = step.slice(0, cut);
    const next = [...at.children].filter((c) => keyOf(c) === k)[Number(step.slice(cut + 1))];
    if (next === undefined) return null;
    at = next;
  }
  return at;
}

/** One scrolled part of a screen: its path ('' for the screen itself) and where it was scrolled to. */
type Scrolled = { path: string; last: string; top: number; left: number };
/** Where the kit last put a scrolled part (where it landed). */
type Put = { e: Element; parent: Element | null; top: number; left: number };

/** Every scrolled part of `el` (the screen itself included). */
function scrollsOf(el: HTMLElement): Scrolled[] {
  const out: Scrolled[] = [];
  for (const e of [el, ...el.querySelectorAll('*')]) {
    if (e.scrollTop <= 0 && e.scrollLeft <= 0) continue;
    const path = e === el ? '' : pathOf(e, el);
    out.push({ path, last: path.slice(path.lastIndexOf('>') + 1), top: e.scrollTop, left: e.scrollLeft });
  }
  return out;
}

/**
 * The part of `el` a scrolled part `w` is now: the one at the same path, or else the one part whose own
 * step matches (the game may wrap things differently while it dresses the screen).
 */
function partOf(el: HTMLElement, w: Scrolled): Element | null {
  const same = atPath(el, w.path);
  if (same !== null) return same;
  const like = [...el.querySelectorAll('*')].filter((e) => stepOf(e) === w.last);
  return like.length === 1 ? (like[0] ?? null) : null;
}

/**
 * Scroll the parts of `el` back to `was`. `put` remembers where each was last put: a part that has
 * moved since was moved by the game (sliding a strip to a pick) or the player, and is left alone, unless
 * its contents were rebuilt since (`rebuilt`: the dressing moved its children into a card, which drops
 * the scroll to the top; that is no one's scroll, and it gets it back).
 */
function restoreScrolls(
  el: HTMLElement,
  was: readonly Scrolled[],
  put: Map<Scrolled, Put>,
  rebuilt: (p: Element) => boolean,
): void {
  for (const w of was) {
    const p = partOf(el, w);
    if (p === null) continue;
    const before = put.get(w);
    // (compared with where it landed, not where it was sent: before the layout a browser may cut it short;
    // a part the dressing moved into a wrapper lost its scroll in the move, and gets it back)
    const samePlace = before?.e === p && before.parent === p.parentElement;
    const moved = samePlace && (p.scrollTop !== before.top || p.scrollLeft !== before.left);
    if (moved && !rebuilt(p)) continue;
    if (p.scrollTop !== w.top) p.scrollTop = w.top;
    if (p.scrollLeft !== w.left) p.scrollLeft = w.left;
    put.set(w, { e: p, parent: p.parentElement, top: p.scrollTop, left: p.scrollLeft });
  }
}

/** The ways a player scrolls (or moves the focus) themselves: after one, a redraw stops restoring. */
const PLAYER_SCROLLS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/** A screen manager over the UI root. */
export class Screens {
  private name = '';
  private el: HTMLElement | null = null;
  private lastPresence: PresenceInput | null = null;
  private readonly setPresence: ((p: PresenceInput) => void) | null;

  constructor(setPresence: ((p: PresenceInput) => void) | null = null) {
    this.setPresence = setPresence;
  }

  /** The current screen's name. */
  get current(): string {
    return this.name;
  }

  /** The current screen's element. */
  get element(): HTMLElement | null {
    return this.el;
  }

  /** Show `name`, built by `build()`; report `presence` (default: menu, or playing for `play`). */
  show(name: string, build: () => HTMLElement, opts: { presence?: PresenceInput } = {}): HTMLElement {
    const root = ui().root;
    // Drawn again while it shows (a lobby on each change in the room): data-redraw skips entrance
    // animations, and focus on a part the new screen keeps (the chat box) stays put.
    const redraw = this.el !== null && this.name === name;
    const focused = document.activeElement;
    const scrolled = redraw && this.el ? scrollsOf(this.el) : [];
    this.el?.remove();
    const el = build();
    el.classList.add('kit-screen');
    el.dataset.screen = name;
    if (redraw) el.dataset.redraw = 'true';
    root.appendChild(el);
    root.dataset.screen = name;
    this.name = name;
    this.el = el;
    if (scrolled.length > 0) this.keepScrolls(el, scrolled);
    const presence = opts.presence ?? { kind: name === 'play' ? 'playing' : 'menu' };
    if (this.setPresence && JSON.stringify(presence) !== JSON.stringify(this.lastPresence)) {
      this.lastPresence = presence;
      this.setPresence(presence);
    }
    const again = redraw && focused instanceof HTMLElement ? sameControl(el, focused) : null;
    if (redraw && focused instanceof HTMLElement && el.contains(focused)) focused.focus({ preventScroll: true });
    // A control drawn anew (a lobby's button on a change in the room) keeps the focus by its test id.
    else if (again !== null) again.focus({ preventScroll: true });
    else
      el.querySelector<HTMLElement>('[data-autofocus]')?.focus({
        preventScroll: document.documentElement.dataset['hubInput'] === 'touch',
      });
    return el;
  }

  /**
   * Put the new screen's scrolled parts back now, after the game's dressing (its MutationObserver's
   * microtasks), and on the next two frames (layout done), until the player scrolls or it is replaced.
   */
  private keepScrolls(el: HTMLElement, was: readonly Scrolled[]): void {
    let done = false;
    // What the game rebuilds while the kit keeps the scrolls (its dressing moving parts into a card).
    let changed: Node[] = [];
    const note = (rs: readonly MutationRecord[]): void => void changed.push(...rs.map((r) => r.target));
    const watch = typeof MutationObserver === 'function' ? new MutationObserver(note) : null;
    watch?.observe(el, { childList: true, subtree: true });
    const stop = (): void => {
      done = true;
      watch?.disconnect();
      for (const t of PLAYER_SCROLLS) el.removeEventListener(t, stop, true);
    };
    for (const t of PLAYER_SCROLLS) el.addEventListener(t, stop, { capture: true, passive: true });
    const put = new Map<Scrolled, Put>();
    const again = (): void => {
      if (done || this.el !== el || !el.isConnected) return;
      note(watch?.takeRecords() ?? []);
      const since = changed;
      changed = [];
      restoreScrolls(el, was, put, (p) => since.some((t) => t === p || p.contains(t)));
    };
    again();
    // The game's MutationObserver runs in a microtask and may queue its dressing in another.
    queueMicrotask(() => queueMicrotask(() => queueMicrotask(again)));
    if (typeof requestAnimationFrame === 'function')
      requestAnimationFrame(() => {
        again();
        requestAnimationFrame(() => {
          again();
          stop();
        });
      });
    else setTimeout(() => (again(), stop()), 32);
  }
}
