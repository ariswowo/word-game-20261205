// The game itself, no drawing: one 5-letter word, its web of anagrams, the tiles the
// player rearranges by swapping, the score, the chain and the three-minute clock.
//
// A word is found by rearranging the tiles (swap any two) until they spell a new real
// word, then checking it. Every new word joins the web. Finding every word in the web
// earns a bonus and deals a fresh word, so the web keeps growing until time runs out.
// A single swap almost never lands on a real word (the transposition graph on common
// 5-letter words is nearly empty), so the move is free rearrangement, not one swap.

import { CHAIN_BONUS, GAME_SECONDS, LETTER_VALUES, WEB_BONUS } from './config.js';
import { START_WORDS, WORDS, anagramClass } from './words.js';

/** The rarity of one letter, Scrabble values: rare letters score more. */
export function letterValue(letter) {
  return LETTER_VALUES[letter.toUpperCase()] ?? 1;
}

/** The rarity of a whole word: the sum of its letters. */
export function wordRarity(word) {
  let total = 0;
  for (const letter of word) total += letterValue(letter);
  return total;
}

export function createGame(random) {
  const state = {
    startWord: '',
    tiles: [],
    selected: [],
    found: new Set(),
    classWords: [],
    score: 0,
    chain: 0,
    bestChain: 0,
    wordsFound: 0,
    websCompleted: 0,
    timeLeft: GAME_SECONDS,
    feedback: '',
    feedbackKind: '',
    feedbackUntil: 0,
    flashKind: '',
    flashUntil: 0,
    over: false,
    usedStarts: new Set(),
  };

  /** Deal a fresh start word (one not already used this game) and its web. */
  function dealWord() {
    const unused = START_WORDS.filter((word) => !state.usedStarts.has(word));
    const pool = unused.length > 0 ? unused : START_WORDS;
    if (unused.length === 0) state.usedStarts = new Set();
    const word = pool[Math.floor(random() * pool.length)];
    state.usedStarts.add(word);
    state.startWord = word;
    state.classWords = anagramClass(word);
    state.tiles = [...word];
    state.selected = [];
    state.found = new Set();
  }

  function reset() {
    state.score = 0;
    state.chain = 0;
    state.bestChain = 0;
    state.wordsFound = 0;
    state.websCompleted = 0;
    state.timeLeft = GAME_SECONDS;
    state.feedback = '';
    state.feedbackKind = '';
    state.flashKind = '';
    state.over = false;
    state.usedStarts = new Set();
    dealWord();
  }

  /** The word the tiles spell right now. */
  function currentWord() {
    return state.tiles.join('');
  }

  /** Swap the letters on two tiles and clear the selection. */
  function swapTiles(i, j) {
    if (i === j) {
      state.selected = [];
      return;
    }
    const held = state.tiles[i];
    state.tiles[i] = state.tiles[j];
    state.tiles[j] = held;
    state.selected = [];
  }

  /** Tap a tile: select it, or swap it with the tile already selected. */
  function selectTile(index) {
    const at = state.selected.indexOf(index);
    if (at !== -1) {
      state.selected.splice(at, 1);
      return;
    }
    state.selected.push(index);
    if (state.selected.length === 2) swapTiles(state.selected[0], state.selected[1]);
  }

  /** Type a letter: select the leftmost tile holding it that is not already selected. */
  function selectByLetter(letter) {
    for (let index = 0; index < state.tiles.length; index += 1) {
      if (state.tiles[index] === letter && !state.selected.includes(index)) {
        selectTile(index);
        return true;
      }
    }
    return false;
  }

  /** Rearrange the tiles, by swaps, until they spell `word` (an anagram of the start). */
  function arrangeTo(word) {
    for (let i = 0; i < word.length; i += 1) {
      if (state.tiles[i] === word[i]) continue;
      let j = i + 1;
      while (j < state.tiles.length && state.tiles[j] !== word[i]) j += 1;
      if (j < state.tiles.length) swapTiles(i, j);
    }
  }

  function showFeedback(text, kind) {
    state.feedback = text;
    state.feedbackKind = kind;
    state.feedbackUntil = performance.now() + 2500;
  }

  /** A brief note (a letter that is not in the word): shown, but it is not a guess. */
  function note(text) {
    showFeedback(text, 'info');
  }

  /**
   * Check the word the tiles spell. A new real word joins the web and scores
   * 10 plus its rarity; every third word in a row earns a chain bonus; finding
   * every word in the web earns a bonus and deals a fresh word.
   */
  function submit() {
    const word = currentWord();
    if (word === state.startWord || state.found.has(word)) {
      state.chain = 0;
      showFeedback(`"${word.toUpperCase()}" is already in the web`, 'info');
      return 'repeat';
    }
    if (!WORDS.has(word)) {
      state.chain = 0;
      state.flashKind = 'bad';
      state.flashUntil = performance.now() + 400;
      showFeedback(`"${word.toUpperCase()}" is not a word`, 'bad');
      return 'invalid';
    }
    state.found.add(word);
    state.wordsFound += 1;
    state.chain += 1;
    if (state.chain > state.bestChain) state.bestChain = state.chain;
    let points = 10 + wordRarity(word);
    const bonus = state.chain % 3 === 0 ? CHAIN_BONUS : 0;
    points += bonus;
    state.score += points;
    state.flashKind = 'good';
    state.flashUntil = performance.now() + 400;
    const complete = state.found.size === state.classWords.length - 1;
    if (complete) {
      state.score += WEB_BONUS;
      state.websCompleted += 1;
      showFeedback(`Web complete! +${points + WEB_BONUS} — a fresh word!`, 'good');
      dealWord();
      return 'complete';
    }
    showFeedback(`+${points} — ${word.toUpperCase()} joins the web!${bonus > 0 ? ' Chain +10!' : ''}`, 'good');
    return 'new';
  }

  /** Run the clock down; at zero the game is over. */
  function tick(dt) {
    if (state.over) return;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
    }
  }

  /** The words of this web the player did not find, shown at the end. */
  function missedWords() {
    return state.classWords.filter((word) => word !== state.startWord && !state.found.has(word));
  }

  return { state, reset, dealWord, currentWord, swapTiles, selectTile, selectByLetter, arrangeTo, submit, tick, missedWords, note };
}
