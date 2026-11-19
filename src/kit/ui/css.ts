/**
 * kit/ui: the kit's CSS, themed by CSS variables the game sets (src/game/theme.css).
 * Source: dg-template src/kit/ui/ (kit v1.0). Copy byte-identical; change it in the template first.
 * Docs: docs/kit/ui.md § "Theming"
 *
 * Focus is the kit's own look, themed by `--kit-focus-*` (which default to
 * the hub's `--hub-focus-*` ring), shown only for keyboard and gamepad
 * (`data-hub-input=keys`, or `[data-hub-focus]` from the hub's navigation). Controls are
 * at least 44 px. Screens keep clear of the safe area, the race HUD
 * (`--hub-race-hud-top/bottom`) and the hub menu button (none in the world's
 * box: `html[data-embed]`). Sizes follow the window (the box), width and height.
 */
export const KIT_CSS = `
:root {
  --kit-bg: #0d0f14; --kit-panel: rgba(20, 24, 33, 0.94); --kit-fg: #e8e6df; --kit-muted: #8a93a6;
  --kit-accent: #4ade80; --kit-accent-fg: #06210f; --kit-accent-2: #38d6ff; --kit-warn: #ffb547;
  --kit-radius: 14px; --kit-font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --kit-top: calc(max(env(safe-area-inset-top), 10px) + var(--hub-race-hud-top, 0px));
  --kit-bottom: calc(max(env(safe-area-inset-bottom), 10px) + var(--hub-race-hud-bottom, 0px));
}
.kit-ui { position: fixed; inset: 0; pointer-events: none; font-family: var(--kit-font); color: var(--kit-fg); z-index: 10; }
.kit-ui > * { pointer-events: auto; }
.kit-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 14px; padding: calc(var(--kit-top) + 48px) 16px var(--kit-bottom); box-sizing: border-box; text-align: center; overflow: auto; }
html[data-embed] .kit-screen:not([data-screen="play"]) { padding-top: calc(var(--kit-top) + 12px); }
/* A menu screen that doesn't fit (a small iPhone, a browser's toolbars) scrolls from the top instead of squeezing its rows. */
.kit-screen:not([data-screen="play"]) { justify-content: safe center; }
.kit-screen:not([data-screen="play"]) > * { flex-shrink: 0; }
.kit-screen[data-screen="play"] { pointer-events: none; justify-content: flex-start; padding-top: calc(var(--kit-top) + 4px); }
.kit-screen[data-screen="play"] > * { pointer-events: auto; }
.kit-dim { background: rgba(5, 7, 10, 0.62); backdrop-filter: blur(3px); }
.kit-title { font-size: clamp(30px, min(9vw, 10vh), 64px); font-weight: 800; letter-spacing: 0.02em; margin: 0; line-height: 1.05; }
.kit-tagline { color: var(--kit-muted); margin: 0 0 6px; font-size: 16px; }
.kit-menu { display: flex; flex-direction: column; gap: 10px; width: min(320px, 100%); }
.kit-btn { min-height: 48px; min-width: 44px; padding: 10px 18px; border-radius: var(--kit-radius); border: 1px solid rgba(255,255,255,0.12);
  background: rgba(255, 255, 255, 0.07); color: var(--kit-fg); font: 600 17px var(--kit-font); cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; touch-action: manipulation; }
.kit-btn:hover { background: rgba(255, 255, 255, 0.13); }
.kit-btn:disabled { opacity: 0.45; cursor: default; }
.kit-btn.kit-primary { background: var(--kit-accent); color: var(--kit-accent-fg); border-color: transparent; }
.kit-btn-sub { flex-basis: 100%; font-weight: 500; font-size: 13px; opacity: 0.8; }
.kit-btn:focus { outline: none; }
/* Focus (keys and pad): one look, the kit's, themed with --kit-focus-* (they default to the hub's
   --hub-focus-* ring). The hub's own ring stays off over the kit's menus (installMenuNav ring: false);
   the control the hub's navigation highlights also has [data-hub-focus]. Set --kit-focus-shadow,
   --kit-focus-outline or --kit-focus-filter (on :root, or per control in its own :focus rule) for a
   whole new look. */
[data-hub-input="keys"] .kit-ui [data-nav]:focus, .kit-ui [data-nav][data-hub-focus], .kit-ui [data-nav]:focus-visible {
  outline: var(--kit-focus-outline, none); outline-offset: var(--kit-focus-outline-offset, 2px);
  filter: var(--kit-focus-filter, none);
  box-shadow: var(--kit-focus-shadow, 0 0 0 var(--kit-focus-gap, var(--hub-focus-gap, 2px)) var(--kit-focus-inner, var(--hub-focus-inner, rgba(13, 15, 20, 0.85))),
    0 0 0 calc(var(--kit-focus-gap, var(--hub-focus-gap, 2px)) + var(--kit-focus-width, var(--hub-focus-width, 3px))) var(--kit-focus-color, var(--hub-focus-color, #fff))); }
html[data-hub-input="touch"] .kit-ui [data-nav][data-hub-focus] { box-shadow: none; outline: none; filter: none; }
/* Button prompts (kit/input/glyphs.ts): a chip holds keycaps, Xbox and PlayStation glyphs; html[data-prompts]
   (keys, pad, none) and html[data-pad-style] (xbox, ps) pick the one showing (kit/input/prompts.ts). Theme with
   --kit-glyph-* (size, key face and ink, the face buttons' colours). */
.kit-glyph { display: none; align-items: center; gap: 3px; flex: none; line-height: 1; pointer-events: none;
  font: 800 calc(var(--kit-glyph-size, 22px) * 0.5) var(--kit-glyph-font, var(--kit-font)); letter-spacing: 0; text-transform: none; }
html[data-prompts="keys"] .kit-glyph[data-keys="yes"], html[data-prompts="pad"] .kit-glyph[data-pad="yes"] { display: inline-flex; }
.kit-glyph > span { display: none; align-items: center; gap: 3px; }
html[data-prompts="keys"] .kit-glyph > .kit-g-keys { display: inline-flex; }
html[data-prompts="pad"]:not([data-pad-style="ps"]) .kit-glyph > .kit-g-xbox { display: inline-flex; }
html[data-prompts="pad"][data-pad-style="ps"] .kit-glyph > .kit-g-ps { display: inline-flex; }
.kit-g-key { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
  min-width: var(--kit-glyph-size, 22px); height: var(--kit-glyph-size, 22px); padding: 0 5px; border-radius: 6px;
  background: var(--kit-glyph-key, linear-gradient(180deg, #f4f6fb, #c9cfdc)); color: var(--kit-glyph-key-ink, #141824);
  box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.28), 0 1px 0 rgba(0, 0, 0, 0.45); }
.kit-g-key.wide { padding: 0 7px; font-size: calc(var(--kit-glyph-size, 22px) * 0.44); }
.kit-g-face { display: inline-flex; align-items: center; justify-content: center; width: var(--kit-glyph-size, 22px);
  height: var(--kit-glyph-size, 22px); border-radius: 50%; background: var(--kit-glyph-pad-bg, #141824);
  box-shadow: inset 0 0 0 1.5px currentColor, 0 1px 0 rgba(0, 0, 0, 0.45); }
.kit-g-face.kit-g-a { color: var(--kit-glyph-a, #6fd34f); } .kit-g-face.kit-g-b { color: var(--kit-glyph-b, #ff5a50); }
.kit-g-face.kit-g-x { color: var(--kit-glyph-x, #4ea4ff); } .kit-g-face.kit-g-y { color: var(--kit-glyph-y, #ffd23f); }
html[data-pad-style="ps"] .kit-g-face.kit-g-a { color: var(--kit-glyph-cross, #8fb4ff); }
html[data-pad-style="ps"] .kit-g-face.kit-g-b { color: var(--kit-glyph-circle, #ff6f7d); }
html[data-pad-style="ps"] .kit-g-face.kit-g-x { color: var(--kit-glyph-square, #f49ad2); }
html[data-pad-style="ps"] .kit-g-face.kit-g-y { color: var(--kit-glyph-triangle, #4fe0bd); }
/* Local play (kit/local): each player's view shows their own device's chips, whoever pressed last
   (mountViewLayers sets data-prompts and data-pad-style on each .kit-view; these outrank html's). */
/* (specificity: html[data-prompts][data-pad-style] .kit-glyph > .kit-g-ps is 0,4,1, so the views' rules are
   0,4,2 and up: span:is(...) on the hide, span. on each show, the shows last) */
html .kit-view[data-prompts] .kit-glyph, html .kit-view[data-prompts] .kit-glyph > span:is(.kit-g-keys, .kit-g-xbox, .kit-g-ps) { display: none; }
html .kit-view[data-prompts="keys"] .kit-glyph[data-keys="yes"], html .kit-view[data-prompts="pad"] .kit-glyph[data-pad="yes"],
html .kit-view[data-prompts="keys"] .kit-glyph > span.kit-g-keys,
html .kit-view[data-prompts="pad"]:not([data-pad-style="ps"]) .kit-glyph > span.kit-g-xbox,
html .kit-view[data-prompts="pad"][data-pad-style="ps"] .kit-glyph > span.kit-g-ps { display: inline-flex; }
html .kit-view[data-pad-style="xbox"] .kit-g-face.kit-g-a { color: var(--kit-glyph-a, #6fd34f); }
html .kit-view[data-pad-style="xbox"] .kit-g-face.kit-g-b { color: var(--kit-glyph-b, #ff5a50); }
html .kit-view[data-pad-style="xbox"] .kit-g-face.kit-g-x { color: var(--kit-glyph-x, #4ea4ff); }
html .kit-view[data-pad-style="xbox"] .kit-g-face.kit-g-y { color: var(--kit-glyph-y, #ffd23f); }
html .kit-view[data-pad-style="ps"] .kit-g-face.kit-g-a { color: var(--kit-glyph-cross, #8fb4ff); }
html .kit-view[data-pad-style="ps"] .kit-g-face.kit-g-b { color: var(--kit-glyph-circle, #ff6f7d); }
html .kit-view[data-pad-style="ps"] .kit-g-face.kit-g-x { color: var(--kit-glyph-square, #f49ad2); }
html .kit-view[data-pad-style="ps"] .kit-g-face.kit-g-y { color: var(--kit-glyph-triangle, #4fe0bd); }
.kit-g-shape { width: 62%; height: 62%; }
.kit-g-word { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
  height: var(--kit-glyph-size, 22px); min-width: calc(var(--kit-glyph-size, 22px) * 1.3); padding: 0 6px;
  border-radius: 7px 7px 5px 5px; background: var(--kit-glyph-pad-bg, #141824); color: var(--kit-glyph-pad-ink, #fff);
  box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.55), 0 1px 0 rgba(0, 0, 0, 0.45); font-size: calc(var(--kit-glyph-size, 22px) * 0.42); }
.kit-g-word.kit-g-trigger { border-radius: 4px 4px 9px 9px; }
.kit-g-pad { display: inline-flex; color: var(--kit-glyph-pad-ink, #fff); }
.kit-g-dpad { width: var(--kit-glyph-size, 22px); height: var(--kit-glyph-size, 22px); filter: drop-shadow(0 1px 0 rgba(0, 0, 0, 0.6)); }
.kit-g-dpad path:first-child { fill: var(--kit-glyph-pad-bg, #141824); stroke-width: 1.4; stroke-opacity: 0.55; }
.kit-btn { position: relative; }
.kit-btn > .kit-glyph-on { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); }
/* A shown chip needs room at the right (strong: it would cover the label). The matching room at the left only
   keeps a centred kit label centred, so it weighs one class (.kit-btn:where(...)): it beats the kit's own
   .kit-btn padding (it comes later), and any padding a game's theme.css gives its buttons (an icon tile at the
   left) beats it, so dressing a kit button never pushes its icon right. */
html[data-prompts="keys"] .kit-btn:has(> .kit-glyph-on[data-keys="yes"]), html[data-prompts="pad"] .kit-btn:has(> .kit-glyph-on[data-pad="yes"]) { padding-right: 46px; }
.kit-btn:where(html[data-prompts="keys"] .kit-btn:has(> .kit-glyph-on[data-keys="yes"]), html[data-prompts="pad"] .kit-btn:has(> .kit-glyph-on[data-pad="yes"])) { padding-left: 46px; }
/* The back guard (kit/ui/back-guard.ts) in play: a drag plays, never scrolls or swipes the page away. */
html.kit-back-guard, html.kit-back-guard body { overscroll-behavior: none; }
html.kit-back-guard #app, html.kit-back-guard .kit-screen[data-screen="play"] { touch-action: none; }
.kit-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; width: 100%; }
.kit-row-label { text-align: left; }
.kit-toggle { width: 56px; height: 32px; border-radius: 16px; border: 0; background: #3a4150; position: relative; cursor: pointer; }
.kit-toggle::after { content: ""; position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform .15s; }
.kit-toggle[aria-checked="true"] { background: var(--kit-accent); }
.kit-toggle[aria-checked="true"]::after { transform: translateX(24px); }
.kit-slider { width: 50%; min-height: 32px; accent-color: var(--kit-accent); }
.kit-seg { display: flex; gap: 4px; background: rgba(255,255,255,0.06); padding: 4px; border-radius: var(--kit-radius); }
.kit-seg-item { flex: 1; min-height: 40px; border: 0; border-radius: 10px; background: transparent; color: var(--kit-fg); font: 600 15px var(--kit-font); }
.kit-seg-item[aria-checked="true"] { background: var(--kit-accent); color: var(--kit-accent-fg); }
.kit-modal { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.55); padding: 16px; z-index: 30; }
.kit-modal-sheet { background: var(--kit-panel); border-radius: calc(var(--kit-radius) + 4px); padding: 20px; width: min(420px, 100%);
  max-height: calc(100% - 32px); overflow: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.5); display: flex; flex-direction: column; gap: 12px; }
.kit-modal-title { margin: 0; font-size: 22px; }
.kit-modal-body { color: var(--kit-fg); text-align: left; display: flex; flex-direction: column; gap: 6px; }
.kit-modal-buttons { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; }
/* A modal mounted in a game's own screen (openModal({ parent })): it fills that element, no dimmer, no title (the host has its own). */
.kit-modal[data-hosted] { position: absolute; background: none; padding: 0; z-index: 2; }
.kit-modal[data-hosted] > .kit-modal-sheet { width: 100%; height: 100%; max-height: none; background: none; box-shadow: none; padding: 0; justify-content: center; }
.kit-modal[data-hosted] .kit-modal-title { display: none; }
.kit-toasts { position: fixed; left: 50%; bottom: calc(var(--kit-bottom) + 12px); transform: translateX(-50%); display: flex;
  flex-direction: column; gap: 8px; width: min(420px, calc(100% - 32px)); z-index: 40; }
/* Touch play: the on-screen controls own the bottom, so toasts go under the HUD. */
html[data-controls="touch"] #ui[data-screen="play"] .kit-toasts { bottom: auto; top: calc(var(--kit-top) + 56px); }
@media (pointer: coarse) { #ui[data-screen="play"] .kit-toasts { bottom: auto; top: calc(var(--kit-top) + 56px); } }
.kit-toast { background: var(--kit-panel); border-radius: var(--kit-radius); padding: 12px 14px; box-shadow: 0 8px 30px rgba(0,0,0,0.4);
  border-left: 4px solid var(--kit-accent-2); animation: kit-pop .18s ease-out; }
.kit-toast[data-kind="good"] { border-left-color: var(--kit-accent); }
.kit-toast[data-kind="warn"] { border-left-color: var(--kit-warn); }
.kit-toast-actions { display: flex; gap: 8px; margin-top: 8px; justify-content: flex-end; }
.kit-hud { display: flex; gap: 18px; align-items: center; justify-content: center; font: 700 18px var(--kit-font);
  text-shadow: 0 2px 6px rgba(0,0,0,0.6); padding: 6px 70px; max-width: 100%; box-sizing: border-box; flex-wrap: wrap; }
.kit-continue { display: flex; flex-direction: column; gap: 8px; width: min(320px, 100%); }
.kit-banner { position: fixed; left: 50%; top: 42%; transform: translate(-50%, -50%); font: 900 clamp(32px, 8vw, 72px) var(--kit-font);
  text-shadow: 0 4px 20px rgba(0,0,0,0.6); animation: kit-banner 1.4s ease-out forwards; pointer-events: none; z-index: 35; white-space: nowrap; }
.kit-banner[data-still="true"] { animation: none; }
.kit-confetti { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 36; }
.kit-confetti i { position: absolute; top: -12px; width: 8px; height: 14px; border-radius: 2px; animation: kit-fall 2.4s linear forwards; }
.kit-in { animation: kit-pop .28s ease-out both; }
/* A screen drawn again while it shows (kit/ui Screens) doesn't replay its entrance: a game's own entrances check it too. */
.kit-screen[data-redraw="true"].kit-in, .kit-screen[data-redraw="true"] .kit-in { animation: none; }
.kit-corner { position: absolute; display: flex; align-items: center; gap: 8px; }
/* A challenge for another game (kit/challenges): a pill under the HUD. */
.kit-challenge { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; margin-top: 4px; padding: 6px 18px;
  max-width: calc(100% - 150px); box-sizing: border-box; border-radius: 999px; background: var(--kit-panel);
  border: 2px solid var(--kit-accent-2); font: 700 15px var(--kit-font); box-shadow: 0 6px 20px rgba(0,0,0,0.35); }
.kit-challenge small { font-weight: 600; font-size: 13px; color: var(--kit-muted); }
/* People: faces, names, lobby seats, chat (kit/avatar, kit/online). */
.kit-face { display: inline-grid; place-items: center; border-radius: 50%; background: var(--kit-accent-2); color: #04202a;
  font-weight: 800; flex: none; font-size: 0.9em; }
.kit-face[data-face="silhouette"] { background: #3a4150; }
.kit-who { display: inline-flex; align-items: center; gap: 8px; }
.kit-link { background: none; border: 0; padding: 4px 2px; color: inherit; font: inherit; text-decoration: underline; cursor: pointer; }
.kit-seats { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; width: min(320px, 100%); }
.kit-seat { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 12px; border-radius: var(--kit-radius);
  background: rgba(255, 255, 255, 0.05); text-align: left; }
.kit-seat > .kit-btn { min-height: 40px; padding: 6px 12px; }
.kit-seat[data-connected="false"] { opacity: 0.6; }
.kit-seat .kit-tagline { margin: 0 0 0 auto; font-size: 13px; }
.kit-seat[data-due="true"] { box-shadow: inset 0 0 0 2px var(--kit-accent); }
.kit-seat > .kit-seat-remove { margin-left: auto; min-height: 40px; padding: 4px 12px; font-size: 14px; }
/* The room's lobby (kit/online): the code panel, the status line, seat chips, I'm ready!, the rematch panel. */
.kit-lobby { justify-content: flex-start; }
.kit-room-code-panel { display: flex; flex-direction: column; align-items: center; gap: 6px; width: min(360px, 100%);
  box-sizing: border-box; padding: 14px 16px; border-radius: calc(var(--kit-radius) + 6px); background: var(--kit-panel);
  border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 10px 30px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08); }
.kit-room-code-label { font: 700 12px var(--kit-font); letter-spacing: 0.3em; text-transform: uppercase; color: var(--kit-muted); }
.kit-room-code { font: 900 clamp(30px, 10vw, 44px) ui-monospace, Menlo, Consolas, monospace; letter-spacing: 0.28em;
  margin-right: -0.28em; color: var(--kit-accent); text-shadow: 0 0 18px rgba(74, 222, 128, 0.35); }
.kit-room-code-how { margin: 0; font-size: 13px; color: var(--kit-muted); overflow-wrap: anywhere; }
.kit-room-code-buttons { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 4px; }
.kit-room-code-buttons .kit-btn { min-height: 44px; padding: 6px 14px; font-size: 15px; }
.kit-lobby-status { margin: 0; font-weight: 700; font-size: 16px; width: min(360px, 100%); overflow-wrap: anywhere; }
.kit-lobby-status[data-go="true"] { color: var(--kit-accent); }
.kit-lobby-rematch { margin: 0; padding: 4px 12px; border-radius: 999px; background: rgba(56, 214, 255, 0.15);
  color: var(--kit-accent-2); font-weight: 800; font-size: 14px; }
.kit-lobby .kit-seats { width: min(360px, 100%); }
.kit-seat-name { flex: 1; min-width: 0; display: flex; align-items: center; gap: 4px; overflow: hidden; }
.kit-seat-name > span:last-child, .kit-seat-player { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kit-crown { flex: none; font-size: 16px; }
.kit-seat .kit-seat-player { min-height: 40px; padding: 4px 10px; font-size: 16px; background: transparent; border-color: transparent; }
.kit-lobby .kit-btn:disabled { opacity: 0.55; filter: saturate(0.5); cursor: default; }
.kit-chip { flex: none; display: inline-flex; align-items: center; min-height: 26px; padding: 0 10px; border-radius: 999px;
  font: 700 12px var(--kit-font); white-space: nowrap; background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.14); color: var(--kit-muted); }
.kit-seat-chip[data-kind="ready"], .kit-seat-chip[data-kind="auto"] { background: rgba(74, 222, 128, 0.18); border-color: var(--kit-accent); color: var(--kit-accent); }
.kit-seat-chip[data-kind="host"] { color: #ffd23f; border-color: rgba(255, 210, 63, 0.5); }
.kit-seat-chip[data-kind="away"] { color: var(--kit-warn); border-color: rgba(255, 181, 71, 0.5); }
.kit-seat[data-ready="ready"], .kit-seat[data-ready="auto"] { box-shadow: inset 3px 0 0 var(--kit-accent); }
.kit-seat > .kit-seat-host { flex: none; min-height: 36px; padding: 2px 10px; font-size: 13px; }
.kit-btn.kit-ready[aria-pressed="true"] { background: rgba(74, 222, 128, 0.18); color: var(--kit-accent); border-color: var(--kit-accent); }
.kit-pulse { animation: kit-pulse 1.4s cubic-bezier(.2, .9, .3, 1.1) infinite; }
.kit-rematch { display: flex; flex-direction: column; align-items: center; gap: 8px; width: min(360px, 100%); animation: kit-pop .32s ease-out both; }
.kit-rematch-line { margin: 0; font-size: 14px; color: var(--kit-muted); overflow-wrap: anywhere; }
.kit-rematch-line:empty { display: none; }
.kit-rematch[data-closed="true"] .kit-rematch-line { color: var(--kit-warn); }
@keyframes kit-pulse { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.5); }
  50% { transform: scale(1.04) translateY(-2px); box-shadow: 0 0 0 8px rgba(74, 222, 128, 0); } }
@media (prefers-reduced-motion: reduce) { .kit-pulse, .kit-rematch { animation: none; } }
.kit-progress { width: min(260px, 70vw); height: 6px; border-radius: 3px; overflow: hidden; background: rgba(255, 255, 255, 0.12); }
.kit-progress > i { display: block; height: 100%; width: 0; background: var(--kit-accent); transition: width 0.25s ease-out; }
.kit-loading-leave { margin-top: 14px; min-width: 140px; }
.kit-share { display: flex; flex-direction: column; gap: 8px; }
.kit-share-field { width: 100%; box-sizing: border-box; min-height: 44px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.2);
  background: rgba(0,0,0,0.3); color: var(--kit-fg); padding: 0 10px; font: 15px var(--kit-font); }
.kit-friends { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.kit-friend { display: flex; align-items: center; gap: 10px; min-height: 48px; }
.kit-friend-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kit-friend > .kit-btn { min-height: 40px; padding: 4px 14px; }
/* The online choosers (kit/boot): who to play with, games waiting for a player, Join with a code. Text wraps to fit. */
.kit-choose { display: flex; flex-direction: column; gap: 10px; }
.kit-choose-head, .kit-join-label { margin: 8px 0 0; font-size: 14px; font-weight: 700; color: var(--kit-muted); }
.kit-open-text { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow-wrap: anywhere; }
.kit-open-sub { font-size: 13px; color: var(--kit-muted); }
.kit-join-code { display: flex; flex-direction: column; gap: 6px; }
.kit-join-code .kit-btn { min-height: 44px; padding: 6px 16px; }
.kit-looking { display: flex; justify-content: center; padding: 12px 0; }
.kit-spinner { width: 36px; height: 36px; border-radius: 50%; border: 4px solid rgba(255,255,255,0.15);
  border-top-color: var(--kit-accent); animation: kit-spin .8s linear infinite; }
/* An online game the hub runs (kit/turns): status, seats, the game's board, buttons, chat; scrolls on a phone. */
.kit-turns { overflow-y: auto; justify-content: flex-start; padding-top: max(var(--kit-top, 16px), 72px); padding-bottom: 24px; }
.kit-turn-status { font-size: 18px; font-weight: 700; min-height: 1.4em; }
.kit-turns[data-kind="mine"] .kit-turn-status { color: var(--kit-accent); }
.kit-turn-board { display: flex; flex-direction: column; align-items: center; gap: 10px; width: min(420px, 100%); }
.kit-turn-board:empty { display: none; }
.kit-chat { display: flex; flex-direction: column; gap: 8px; width: min(320px, 100%); text-align: left; }
.kit-chat-lines { max-height: 30vh; overflow: auto; }
.kit-chat-lines p { margin: 2px 0; }
.kit-chat-note { color: var(--kit-warn); font-size: 14px; }
.kit-chat-note:empty { display: none; }
.kit-chat-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.kit-chat-chips .kit-btn { min-height: 44px; padding: 6px 12px; font-size: 15px; }
.kit-chat-form { display: flex; gap: 6px; }
.kit-chat-input { flex: 1; min-width: 0; min-height: 44px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.2);
  background: rgba(0,0,0,0.3); color: var(--kit-fg); padding: 0 10px; font: 16px var(--kit-font); }
/* Local play (kit/local): the join sheet and the split-screen views. The game themes both. */
.kit-modal[data-testid="join-sheet"]:not([data-hosted]) .kit-modal-sheet { width: min(640px, 100%); }
.kit-join { display: flex; flex-direction: column; gap: 14px; }
.kit-join-hint { margin: 0; color: var(--kit-muted); }
.kit-join-slots { display: grid; grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); gap: 10px; }
.kit-join-slot { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 10px; min-height: 150px;
  border-radius: var(--kit-radius); border: 2px dashed rgba(255,255,255,0.18); text-align: center; box-sizing: border-box; }
.kit-join-slot[data-state="joined"] { border: 2px solid var(--seat-color); background: color-mix(in srgb, var(--seat-color) 16%, transparent);
  animation: kit-pop 220ms ease-out; }
.kit-join-disc { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; font: 800 24px var(--kit-font);
  background: rgba(255,255,255,0.08); color: var(--kit-muted); }
.kit-join-slot[data-state="joined"] .kit-join-disc { background: var(--seat-color); color: #10131a; }
.kit-join-name { font-weight: 700; }
.kit-join-slot[data-state="open"] .kit-join-name { color: var(--kit-muted); }
.kit-join-device { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--kit-muted); }
.kit-join-buttons { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; }
/* (short buttons: the chip follows the label, so a wide keycap like Enter never covers it) */
html .kit-join .kit-join-buttons > .kit-btn:is(.kit-join-start, .kit-join-back) { flex-wrap: nowrap; padding-left: 18px; padding-right: 14px; }
html .kit-join-buttons .kit-btn > .kit-glyph-on { position: static; transform: none; }
.kit-views { position: absolute; inset: 0; pointer-events: none; }
.kit-view { position: absolute; box-sizing: border-box; overflow: hidden; pointer-events: none; box-shadow: inset 0 0 0 2px var(--seat-color, transparent); }
.kit-view > * { pointer-events: auto; }
.kit-view-standings { box-shadow: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
@media (prefers-reduced-motion: reduce) { .kit-join-slot[data-state="joined"] { animation: none; } }
@keyframes kit-pop { from { opacity: 0; transform: translateY(6px) scale(0.98); } to { opacity: 1; transform: none; } }
@keyframes kit-banner { 0% { opacity: 0; transform: translate(-50%, -50%) scale(0.6); } 20% { opacity: 1; transform: translate(-50%, -50%) scale(1.06); }
  80% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -60%) scale(1); } }
@keyframes kit-fall { to { transform: translateY(110vh) rotate(720deg); } }
@keyframes kit-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .kit-in, .kit-toast, .kit-banner { animation: none; } .kit-spinner { animation-duration: 2.4s; } }
`;
