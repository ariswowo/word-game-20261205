# Word Web

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ariswowo/word-game-20261205/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ariswowo/word-game-20261205/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

One word hides a whole web. Find every word in it.

A browser word game for make.fun's "Build a Word Game People Want to Play"
bounty. You get one 5-letter word. Hidden inside it is a web of other real
words — all using the same letters. Swap two letters (click two tiles, or type
two letters) to rearrange the word; when the tiles spell a NEW real word, check
it and it joins the web. Rarer letters score more, chains of three words in a
row earn a bonus, and finishing a whole web earns +50 and deals a fresh word.
Three minutes on the clock.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network
request at runtime: the game is plain static files under `game/`, and the word
list (2,552 real English 5-letter words) ships with it in `game/src/words.js`.

## How to play

- **Swap:** click two letter tiles, or type two letters, to swap them.
- **Check:** press Enter (or Space), or click the ✓ Check word button, to see
  whether the tiles spell a new real word.
- **Pause:** P or Escape. **Clear a selection:** Backspace, or click empty space.
- **Score:** a new word scores 10 plus the rarity of its letters (Scrabble
  values: J, Q, X, Z are worth 8–10). Every 3rd word in a row earns +10.
  Finishing a web earns +50 and a fresh word.
- **End:** when the 3 minutes run out, the final web is shown with the words
  you missed, plus your score, words found, webs completed and best chain.

## Screenshots

The three screenshots in `screenshots/` are real renders of this game's own
code, taken in a browser at `?shot=start&seed=1`, `?shot=play&seed=1` and
`?shot=end&seed=1` (see `shots.json`). The first by name is the cover.

## Local check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.
It exits 0 with a valid dossier and no refusals. See `TESTS.md` for the full
local verification.

---

<sub>Entered on [make.fun](https://make.fun/?ref=vhx9ah2d&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
