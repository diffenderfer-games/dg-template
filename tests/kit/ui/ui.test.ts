// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createStore } from '../../../src/kit/core/index.ts';
import { KIT_CSS } from '../../../src/kit/ui/css.ts';
import { createSettings } from '../../../src/kit/save/settings.ts';
import { kitSettingsDefaults, settingsSheet } from '../../../src/kit/settings-ui/index.ts';
import { fakeClock, fakeStorage } from '../../../src/kit/testing/index.ts';
import {
  banner,
  button,
  closeTopModal,
  confetti,
  confirm,
  countUp,
  h,
  mountUi,
  openModal,
  Screens,
  segmented,
  toast,
  toggleRow,
  ui,
} from '../../../src/kit/ui/index.ts';

const clock = fakeClock(0);
beforeEach(() => {
  document.body.replaceChildren();
  while (closeTopModal());
  mountUi(undefined, clock);
});

describe("the kit's CSS", () => {
  it("goes first in <head>, so the game's theme.css wins every tie", () => {
    document.getElementById('kit-css')?.remove();
    const theme = document.head.appendChild(document.createElement('style'));
    mountUi(undefined, clock);
    expect(document.head.firstElementChild?.id).toBe('kit-css');
    expect(theme.previousElementSibling).not.toBeNull();
    theme.remove();
  });

  it("a shown chip's left room weighs one class, so a game's own button padding (an icon at the left) wins", () => {
    // The right room is strong (the chip would cover the label); the left one only centres a kit label.
    const rules = KIT_CSS.split('\n').filter((l) => l.includes('.kit-glyph-on[data-keys="yes"]') && l.includes('{'));
    const left = rules.filter((l) => l.includes('padding-left: 46px'));
    expect(left).toHaveLength(1);
    expect(left[0]?.startsWith('.kit-btn:where(')).toBe(true);
    expect(rules.filter((l) => l.includes('padding-right: 46px') && !l.includes('padding-left'))).toHaveLength(1);
  });
});

describe('h(): text only, never HTML', () => {
  it('escapes text (player names, chat) and sets attributes, classes, styles and handlers', () => {
    const onclick = vi.fn();
    const el = h(
      'button.a.b',
      { 'data-x': 1, disabled: true, onclick, style: { color: 'red' } },
      '<img src=x onerror=alert(1)>',
    );
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toBe('<img src=x onerror=alert(1)>');
    expect(el.className).toBe('a b');
    expect(el.getAttribute('data-x')).toBe('1');
    expect(el.style.color).toBe('red');
    el.removeAttribute('disabled');
    el.click();
    expect(onclick).toHaveBeenCalled();
  });
});

describe('screens, modals, toasts', () => {
  it('Screens.show swaps the screen, tags the root and reports presence only when it changes', () => {
    const presence = vi.fn();
    const s = new Screens(presence);
    s.show('title', () => h('div', {}, 'T'));
    s.show('title', () => h('div', {}, 'T2'));
    s.show('play', () => h('div'));
    expect(ui().root.dataset.screen).toBe('play');
    expect(ui().root.querySelectorAll('.kit-screen')).toHaveLength(1);
    expect(presence.mock.calls).toEqual([[{ kind: 'menu' }], [{ kind: 'playing' }]]);
  });

  it('Screens.show again for the screen showing marks it a redraw and keeps focus on a part it reuses', () => {
    const s = new Screens();
    const input = h('input');
    s.show('lobby', () => h('div', {}, input));
    expect(ui().root.querySelector<HTMLElement>('.kit-screen')?.dataset.redraw).toBeUndefined();
    input.focus();
    s.show('lobby', () => h('div', {}, input));
    expect(ui().root.querySelector<HTMLElement>('.kit-screen')?.dataset.redraw).toBe('true');
    expect(document.activeElement).toBe(input);
    s.show('title', () => h('div'));
    expect(ui().root.querySelector<HTMLElement>('.kit-screen')?.dataset.redraw).toBeUndefined();
  });

  it('a screen drawn again keeps its scroll; a new one on a touch screen focuses without scrolling', () => {
    const s = new Screens();
    s.show('lobby', () => h('div', {}, 'L'));
    const first = ui().root.querySelector<HTMLElement>('.kit-screen');
    if (first) first.scrollTop = 240;
    s.show('lobby', () => h('div', {}, 'L2'));
    expect(ui().root.querySelector<HTMLElement>('.kit-screen')?.scrollTop).toBe(240);

    document.documentElement.dataset['hubInput'] = 'touch';
    const play = h('button', { 'data-autofocus': true });
    const focus = vi.spyOn(play, 'focus');
    s.show('title', () => h('div', {}, play));
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    delete document.documentElement.dataset['hubInput'];
  });

  it('a redraw keeps the scroll of a part the game wrapped the screen in after it mounted', async () => {
    // A game's dressing, as Gulp's: a MutationObserver that, a microtask later, moves the lobby's children into a card.
    const wrap = (): void => {
      for (const l of ui().root.querySelectorAll('.lobby:not(:has(> .card))')) {
        const card = h('div.card');
        card.append(...l.children);
        l.append(card);
      }
    };
    const mo = new MutationObserver(() => queueMicrotask(wrap));
    mo.observe(ui().root, { childList: true, subtree: true });
    const draw = (): HTMLElement => h('div.lobby', {}, h('ul.seats', {}, h('li', {}, 'A')), h('p.status', {}, 'S'));
    const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 60));
    const s = new Screens();
    s.show('lobby', draw);
    await settle();
    const card = (): HTMLElement | null => ui().root.querySelector<HTMLElement>('.kit-screen > .card');
    const seats = (): HTMLElement | null => ui().root.querySelector<HTMLElement>('.card > .seats');
    const c1 = card();
    const s1 = seats();
    if (c1) c1.scrollTop = 300;
    if (s1) s1.scrollLeft = 40;
    s.show('lobby', draw);
    expect(card()).toBeNull(); // not dressed yet
    await settle();
    expect(card()).not.toBe(c1);
    expect(card()?.scrollTop).toBe(300);
    expect(seats()?.scrollLeft).toBe(40);

    // A player who scrolls before the dressing is done keeps their own scroll.
    s.show('lobby', draw);
    const el = ui().root.querySelector<HTMLElement>('.kit-screen');
    el?.dispatchEvent(new Event('wheel'));
    await settle();
    expect(card()?.scrollTop).toBe(0);
    mo.disconnect();
  });

  it('a redraw keeps the scroll of a screen the dressing wraps in a card, which drops it to the top', async () => {
    // Gulp's lobby on a phone: the screen itself scrolls, and moving its children into a card cuts its scroll to 0
    // (a browser does; jsdom doesn't, so the dressing does it here). No one scrolled: it goes back.
    const wrap = (): void => {
      for (const l of ui().root.querySelectorAll<HTMLElement>('.lobby:not(:has(> .card))')) {
        const card = h('div.card');
        card.append(...l.children);
        l.append(card);
        l.scrollTop = 0;
      }
    };
    const mo = new MutationObserver(() => queueMicrotask(wrap));
    mo.observe(ui().root, { childList: true, subtree: true });
    const draw = (): HTMLElement => h('div.lobby', {}, h('p.status', {}, 'S'));
    const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 60));
    const screen = (): HTMLElement | null => ui().root.querySelector<HTMLElement>('.kit-screen');
    const s = new Screens();
    s.show('lobby', draw);
    await settle();
    const first = screen();
    if (first) first.scrollTop = 435;
    s.show('lobby', draw);
    await settle();
    expect(screen()).not.toBe(first);
    expect(screen()?.querySelector(':scope > .card')).not.toBeNull();
    expect(screen()?.scrollTop).toBe(435);
    mo.disconnect();
  });

  it('a redraw leaves a part the game scrolls itself where the game put it (a pad press, no player event)', async () => {
    // A strip kept across redraws (as Gulp's lobby keeps its hole strip): a pick slides it to the new card.
    const strip = h('div.strip', {}, h('i', {}, '1'));
    const draw = (): HTMLElement => h('div.lobby', {}, strip);
    const s = new Screens();
    s.show('lobby', draw);
    strip.scrollLeft = 115;
    s.show('lobby', draw);
    expect(strip.scrollLeft).toBe(115); // put back at once
    strip.scrollLeft = 287; // the game, after the kit put it back
    await new Promise((r) => setTimeout(r, 60));
    expect(strip.scrollLeft).toBe(287);
  });

  it('a locked modal ignores back and Esc; buttons close it and run onClose once', () => {
    const onClose = vi.fn();
    const m = openModal({ title: 'Choose', locked: true, buttons: [{ label: 'OK', testid: 'ok' }], onClose });
    expect(closeTopModal()).toBe(false);
    m.el.querySelector<HTMLElement>('[data-testid="ok"]')?.click();
    m.close();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(m.el.isConnected).toBe(false);
  });

  it('confirm resolves with the answer', async () => {
    const p = confirm({ title: 'Leave?', yes: 'Leave', no: 'Stay' });
    document.querySelector<HTMLElement>('[data-testid="confirm-yes"]')?.click();
    expect(await p).toBe(true);
  });

  it('toast actions fire and dismiss; toasts time out', () => {
    const act = vi.fn();
    toast('Found your saved game', { actions: [{ label: 'Continue', onClick: act, testid: 'go' }] });
    document.querySelector<HTMLElement>('[data-testid="go"]')?.click();
    expect(act).toHaveBeenCalled();
    expect(document.querySelectorAll('[data-testid="toast"]')).toHaveLength(0);
    toast('hi');
    clock.advance(3000);
    expect(document.querySelectorAll('[data-testid="toast"]')).toHaveLength(0);
  });

  it('the same message again replaces the one showing', () => {
    toast('Some progress could not be saved.');
    toast('Some progress could not be saved.');
    toast('Another');
    expect(document.querySelectorAll('[data-testid="toast"]')).toHaveLength(2);
    clock.advance(3000);
  });

  it('controls are navigable and named', () => {
    expect(button('Play now', () => undefined).dataset.testid).toBe('play-now');
    const picks: number[] = [];
    const seg = segmented(
      [
        { value: 1, label: 'Easy' },
        { value: 2, label: 'Hard' },
      ],
      1,
      (v) => picks.push(v),
      'level',
    );
    seg.querySelector<HTMLElement>('[data-testid="level-2"]')?.click();
    expect(picks).toEqual([2]);
    expect(seg.querySelector('[aria-checked="true"]')?.textContent).toBe('Hard');
    const changes: boolean[] = [];
    toggleRow('Sound', true, (on) => changes.push(on))
      .querySelector('button')
      ?.click();
    expect(changes).toEqual([false]);
  });
});

describe('juice respects reduced motion', () => {
  it('countUp is instant and confetti is skipped with reduced motion', () => {
    ui().reducedMotion = true;
    const el = h('span');
    countUp(el, 0, 42);
    expect(el.textContent).toBe('42');
    confetti();
    expect(document.querySelector('.kit-confetti')).toBeNull();
    banner('Level 2!');
    expect(document.querySelector('.kit-banner')?.getAttribute('data-still')).toBe('true');
    ui().reducedMotion = false;
    confetti();
    expect(document.querySelector('.kit-confetti')).not.toBeNull();
  });
});

describe('settings sheet', () => {
  it('toggles persist and reduced motion turns the juice off', () => {
    const kv = fakeStorage();
    const settings = createSettings(
      { key: 'g:settings', version: 1, defaults: kitSettingsDefaults },
      createStore(() => kv),
    );
    const sheet = settingsSheet({ settings, rows: () => [h('div', { 'data-testid': 'game-row' })] });
    sheet.el.querySelector<HTMLElement>('[data-testid="setting-music"]')?.click();
    sheet.el.querySelector<HTMLElement>('[data-testid="setting-reduced-motion"]')?.click();
    expect(settings.data.music).toBe(false);
    expect(ui().reducedMotion).toBe(true);
    expect(sheet.el.querySelector('[data-testid="game-row"]')).not.toBeNull();
    expect(
      createSettings(
        { key: 'g:settings', version: 1, defaults: kitSettingsDefaults },
        createStore(() => kv),
      ).data.music,
    ).toBe(false);
    expect([...sheet.el.querySelectorAll('[data-nav]')].length).toBeGreaterThan(5);
  });
});
