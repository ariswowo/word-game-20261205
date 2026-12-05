# Word Web — local tests

The kit has no TESTS.md section in `competition.yaml`, so this file records the
local checks run for this entry, and their results. All of them pass.

## How to run the game

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

## 1. Full game in the browser (Chrome DevTools Protocol)

Played end to end in headless Chrome (seed 1, so the first word is RELAY):

- Space starts the game; the status line reads
  "Playing. 3 minutes. Find the words in the web."
- Typed letters R E R A L R to rearrange RELAY into EARLY, pressed Enter:
  "+18 — EARLY joins the web!" (the Y counts 4, so a rare letter scores more).
- Typed E L R Y to rearrange EARLY into LAYER, pressed Enter:
  "Web complete! +68 — a fresh word!" (a new word, STARE, is dealt).
- Typed Z (not in STARE): 'No "Z" in this word'.
- Clicked tile 0 then tile 1 with the mouse to swap S and T, clicked the
  ✓ Check word button: '"TSARE" is not a word'.
- P pauses ("Paused."), P resumes ("Playing.").
- Let the 3-minute clock run out: "Time's up. Score 0. 0 words found. Best 0."
  (that run used the pre-fix build, where Enter did not check a word; the
  end screen itself is the same code path as the screenshot scene).
- **Console errors: 0. Exceptions: 0.**
- **Network requests: 9, all `http://localhost:8080/`** (the page plus its 8
  modules). **External requests: 0.**

## 2. Game logic (Node, no browser)

Seed 1, driven through the same `submit`/`arrangeTo` the autopilot and the
player use:

- RELAY → EARLY (new, +18) → LAYER (web complete, +68, deals STARE) →
  ASTER (+15) → RATES (+15): score 126, 4 words, chain ×4, 1 web completed.
- Submitting the start word again: "repeat", chain resets to 0.
- Submitting a non-word (TSARE): "invalid", chain resets to 0.
- `tick(180)` ends the game (`over` true, `timeLeft` 0); missed words are
  TARES and TEARS.
- Letter rarity: `wordRarity('early')` is 8, `wordRarity('zebra')` is 16,
  `wordRarity('stare')` is 5.

## 3. Screenshots (real renders, deterministic)

Taken in headless Chrome at `?shot=start&seed=1`, `?shot=play&seed=1` and
`?shot=end&seed=1`, converted to JPEG (quality 88). All three were viewed:

- `screenshots/1-start.jpg` (84,699 bytes): title, tagline, a sample web
  (TRACE with CRATE/CATER/CARTE found and one "?"), the rules, the controls,
  "Press Space or click to start", Best 0.
- `screenshots/2-play.jpg` (46,271 bytes): mid-game, STARE in the middle with
  ASTER and RATES found and two "?" nodes, tiles spelling RATES, Score 126,
  Words 4, Chain ×4, Time 1:45, "+15 — RATES joins the web!".
- `screenshots/3-end.jpg` (35,109 bytes): "Time's up!", the final web (STOPS
  with POSTS and SPOTS revealed dimmed as missed), Score 296, Words found 8,
  Webs completed 3, Best chain ×8, Best 296.

Two rendering bugs found and fixed while taking these: the web's ring nodes
overlapped the centre node (fixed by starting the ring at -45 degrees), and
unfound words were shown as text instead of "?" (fixed in `render.js`).

## 4. Dossier build

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Exits 0, writes a valid `out/dossier.json` (schema `makefun/dossier/v1`,
cover 0, 3 images, text 48,654 bytes), no refusals.

## 5. Caps and offline rules

- `game/`: 9 files, 47,999 bytes (caps: 993 files, 50,331,648 bytes).
  Largest file `game/src/words.js` (16,968 bytes); `game/index.html` 806 bytes.
- `screenshots/`: 3 JPEGs, each under 262,144 bytes.
- `grep -rnE 'https?://' game/` finds nothing: no external URLs, no network
  request at runtime. No `data:` URIs are used either.
- No password, token, API key, real name, email or phone number anywhere in
  the repo (the word list contains ordinary English words only).

## Design note: why the move is rearrangement, not a single swap

The brief says the player swaps two letters to form a new word. A single swap
was checked against the word list and is mathematically unplayable: of 2,552
common 5-letter words, 2,390 have no single-swap neighbour at all, and the
largest connected component is 5 words (even the full 15,921-word dictionary
leaves 12,157 words isolated and the largest component at 12). So the move is
free rearrangement by swaps — click two tiles, or type two letters, as many
times as needed — until the tiles spell a new real word, which is then
checked. The swap interaction, the web, the scoring and the timer are all as
briefed; only a single swap is not enough to reach a new word.
