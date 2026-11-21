---
name: new-game
description: Create a new diffenderfer-games game from dg-template given a game idea. Use when asked to "make a game", "copy/clone dg-template", or given a game idea to build.
argument-hint: <game idea>
---

# New game from dg-template

Game idea: $ARGUMENTS

Treat the idea as the brief. Fill in anything it leaves out with these defaults; the idea always wins.

## Talking to me: hitl

Everything you need from me goes through **hitl** (Human In The Loop; npm `hitloop`, already running as the hub on
port 4199), not chat and not AskUserQuestion. I answer on my phone; what I say is saved in the game's `.hitl/`.

- **Tools**: the `mcp__hitl__*` MCP tools (load them with ToolSearch). Always pass `folder` = the game's repo folder
  (the MCP server started in the session's folder, which is usually not the game) and `from` = the game slug and
  branch. Without the MCP tools, the CLI does the same from the game folder: `npx hitloop --help` lists every
  command; check it rather than guessing flags. `hitl/docs/SKILL.md` is the full guide.
- **Questions** → `add_questions` into a set (`<slug>-brief`, `<slug>-decisions`, one set per topic). Each question
  has a stable `id`, short `question`, `options` each with a `description`, one `recommended`, and `why` it matters.
  Mark only what you can't go on without as `blocking`. Put pictures, mockups and code in `content` (on the question,
  or on an option as its preview): `{image}`, `{html}` (sandboxed mockup), `{mermaid}`, `{code}`, `{file}`, `{link}`.
- **Pictures and work to look at** → `show`. `mode: "review"` asks a verdict per item (looks good / needs changes /
  no) and lets me comment on lines and draw on picture areas; `mode: "show"` is just to look. Items: `image` (a project
  path, https URL or data URL; `before` for a before/after slider), `file` (+ `lines`, or `against: "main"` for its
  changes), `diff`, `md`, `html`, `mermaid`, `link`. Give each item a `note` (what to look at) and an `ask`. Each call
  is a new review; add to one with `to`.
- **Yes or no before something hard to undo** (push, deploy, publish, spending on a pipeline run) → `approve`. Only
  APPROVED counts; refused or "not yet" means don't. A review's push item must itself say yes; an overall "looks
  good" is not approval to push.
- **Links**: send me the link the tool returns, but only the LAN (`192.168.x`) and Tailscale (`100.x`) ones, never
  localhost. `get_link` (or `npx hitloop url <id>` in the game folder) prints them again.
- **Waiting**: never block on me. Keep building whatever doesn't depend on the answer, and run
  `npx hitloop wait --any` (or `--blocking <set>`, `--done <review>`) from the game folder with `run_in_background`;
  it exits, waking you, when I've said something.
- **Reading back**: `news` gives everything new (answers, verdicts, line and picture comments, notes I wrote on
  files). Check it whenever a wait wakes you and before each review round. Apply it, then `ack` answers and verdicts
  and `resolve` comments and notes with a short note saying what you did. Put my words into the plan word for word.
  Before asking anything, check `decisions` in case I already decided it.
- **Notify**: hitl notifies my phone on its own, but still send a PushNotification with the link (step 13).

## Steps

1. **Ask first**: pick the slug and run step 2's `npm run create` first (it takes seconds), so the questions live in
   the game's `.hitl/`. Then check whether the idea answers each of these, and ask everything it leaves open in one
   hitl set `<slug>-brief` (all three blocking), with your recommended answer marked in each:
   - **Online play**: how should it work? Live/realtime, turn-based in a room, race to completion, co-op, or none (see
     the mode list in step 7). A small mermaid flow of the recommended mode helps.
   - **Visual reference**: which existing game(s) should I study for the look, and for what? For example the UI and
     menus, character drawing, animations, particles. Suggest the closest matches you know of, one option each, with
     its cover or a screenshot as the option's `content` image (copy them into the new repo's `.hitl/media/refs/` and
     use that path). Make it `multi` so different games can cover different aspects, with a follow-up text question
     for which aspect each one is for.
   - **Daily challenge**: how should the daily work? Offer 2–3 concrete designs that fit the idea (a seeded puzzle, a
     short timed run, a fixed starting position…), or none if the game doesn't suit one.

   Skip anything the idea already answers, and skip the set entirely if it answers all three. Send the link (and a
   PushNotification), start `npx hitloop wait --blocking <slug>-brief` in the background, and carry on with step 2's
   reading while you wait. Use the answers as part of the brief in every later step.
2. **Setup**: pull latest dg-template from origin and create the game with its `npm run create` (short kebab-case slug). Every dg-template doc (CLAUDE.md, HANDOFF.md, README.md, docs/*) applies and must be followed, including repo setup. **Read them yourself, in your own context; never hand repo research to a subagent or Explore agent.** Summaries drop rules and details, and things get missed. Read every doc that applies in full:
   - CLAUDE.md, HANDOFF.md, README.md and the docs index;
   - look.md, polish.md, devices.md and covers.md;
   - the docs for each feature the game has (skip ones it doesn't, e.g. the live and online docs for a solo game);
   - the hooks and APIs this kind of game uses, at their source;
   - the closest existing game to copy patterns from: its plan, game.md and the files that matter;
   - for each visual reference game from step 1, the files that hold the chosen aspects (UI, character drawing, animation, particles…).

   Write down the hard rules and the commands to run in the plan (step 3) so they survive a `/compact`. For large source files beyond the docs, grep or read ranges. When a command's output spills to a file, grep that file; never Read all of it.
3. **Plan**: write `docs/plans/<slug>.md` covering rules, modes, difficulty, online design, procedural systems, daily challenge, controls per device, visual style (naming the reference games and what each one is the reference for), age range, and cover concept, and how the game meets every item in CLAUDE.md § "What makes a diffenderfer game" (any item it truly can't have, with the reason). Copy my step 1 answers in word for word. Then build it. Beyond step 1, don't stop to ask unless the idea is truly ambiguous; other choices go in the `<slug>-decisions` set (see step 13).
   - **Risky idea?** (new tech, unproven fun, heavy 3D/realtime, big content needs) Plan a series of POCs, each validated with me before building on it: show each POC as a hitl review (screenshots or a short clip, the playtest links as `link` items, and what it proves).
   - **Remakes of a classic** (Space Invaders, Tetris…): keep the rules, but never copy the original's look (no pixel-grid sprites). Everything is drawn: procedurally generated vector art, animated part by part.
   - **Style frame first**: before writing the full renderer, render one close-up of the main characters and pieces in the planned style. Show it as a hitl review (`mode: "review"`), each picture its own item with an `ask`, the reference game's matching shot as a second item for comparison. Keep building the rules while you wait, but don't build the whole renderer on an unseen look. Picture-area comments are the fixes; resolve each one. Later rounds use `before` so I get the slider.
4. **Fun first**: wildly fun and over the top, especially for simple games. Juicy, bright, well-animated visuals, particles, satisfying feedback. Menus, modals, and buttons as stylish as the games with their own themed UI (Dome Dash, Crossfire, Rift Racers; not the older stock-look games like Lingo), or the visual reference games from step 1. The game gets its own named look (the improve-ux skill). When two looks are both plausible, offer them as options in a hitl question with an `html` mockup or a picture each.
5. **Every device**: gamepad, touch (phones and tablets), and desktop (mouse and keyboard) must all be supported wherever possible, following devices.md. Design the controls for all three from the start, not as an afterthought, and test each one. If a device truly can't work for this game, say why in the plan.
6. **Procedural everything**: push hard on procedural generation for whatever applies: levels, puzzles, art, characters, animation, music, sound. Everything comes from a seed. That's what powers daily challenges and replay value.
7. **Modes** (defaults when step 1 left them open):
   - Solo vs computer with multiple difficulty levels.
   - Daily challenge: a seeded run that's the same for everyone and takes just a few minutes. If playing a game to completion takes over 10 minutes, design a quicker daily version (like the shortened dailies of the longer card games). If it takes over an hour of play, the game may not suit dailies; say so in the plan.
   - Online play when it suits the game. Pick one or more:
     - **Race**: everyone solves the same puzzle, first to finish wins (a native diffenderfer-games mode, not car racing).
     - **Co-op**: less common, use when the game naturally fits.
     - **Room-based**: shared game in a room (turn-based, 2–4 players or whatever fits).
     - **Realtime**: live simulation (actual racing, FPS, etc.).
   - **Avatars**: work the players' hub avatars into the game wherever they fit (player pieces, characters, opponents, scoreboards, celebrations).
8. **Bulk work goes through a pipeline**: when lots of similar things need making (e.g. tons of 3D models), build an agent-based pipeline. Run it on a small batch, refine it over a few passes, and report each pass as a hitl review: the contact sheet (and a few close-ups) as images, the time, cost and quality as `md`. Only then do the full run, after an `approve` naming its expected time and cost.
9. **Audience**: set the age range in package.json. If the idea names an age (e.g. a 4-year-old), design controls, text, and difficulty for it.
10. **Cover**: a really good cover using the template's cover script and sizes. If you made more than one candidate, put them in a hitl question (one option per cover, the picture as its `content`).
11. **Review**: run it bound to the LAN, then make one hitl review (`mode: "review"`) holding:
    - both playtest links as `link` items: `http://192.168.50.113:<port>` (local Wi-Fi) and `http://100.114.88.91:<port>` (Tailscale IP; never the ts.net name, which Vite blocks);
    - in-game screenshots as `image` items (menu, each mode, phone and desktop), each with a `note` and an `ask`;
    - the cover;
    - the plan doc as a `file` item.

    Send the link with a PushNotification. Each round: `news`, fix, `resolve`/`ack` with what changed, then add the new shots to the same review (`to`) with `before` set to the old shot. Save a project memory pointing to the plan doc.
12. **Work cheaply** (every turn re-reads the whole context, so context size is the main cost):
    - Write each file once, completely, with Write. Don't heredoc several files in one shell command: quotes and backticks break it.
    - Batch each fix round into one step: edit, check and screenshot together, then look. Avoid look-one-line-then-fix turns.
    - Inspect art close up with a zoom driver and look at the contact sheet; don't re-read single shots you already checked.
    - Read hitl with `news` (only what's new), not by re-reading whole sets or reviews.
    - Hand side work (a review, a cost or log analysis, long waits) to background subagents, but never the reading of docs or code you'll implement from (see step 2).
    - Once the game is built and verified (checks pass, shots look right), bring `docs/game.md` and the plan up to date as the handoff. Then send a PushNotification asking me to run `/compact` before review fixes, deploy and the trailer.
13. **Notify**: ANY time my input is needed, it goes in hitl and you send a PushNotification with the hitl link. Never just wait silently. Ignore the PushNotification's result: it sometimes reports failure when the notification actually went through, so don't retry or report it as failed. This includes:
    - the up-front questions from step 1,
    - the game and cover are ready for review (also after each POC or pipeline pass),
    - there are questions, decisions or blocking issues: collect decisions into the `<slug>-decisions` set, each with a recommended option; non-blocking ones, build on the recommendation and keep going, and switch if my answer differs,
    - it's approved and deployed,
    - asking about the trailer.

    Don't push or deploy until I approve: ask with hitl `approve` ("Push and deploy <game>?", with what it deploys in `details`), and go only on APPROVED.
14. **Trailer**: once it's deployed, ask whether to make a trailer (a hitl `yesno` question). If yes, follow rift-racers `docs/plans/promo-video.md`: film the real game, build a clip gallery for review (the clips as `file` items in a hitl review, so I can give each one a verdict), make cards in the game's look, add music, then cut a main promo and 16:9/9:16 shorts, and show the cuts the same way.
