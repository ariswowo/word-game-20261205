// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds of play in one game: three minutes. */
export const GAME_SECONDS = 180;

/** A new word scores 10 plus the rarity of its letters (Scrabble values). */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8,
  K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1,
  U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** Every third word in a row (a chain of 3, 6, 9, ...) earns this bonus. */
export const CHAIN_BONUS = 10;
/** Finishing a whole web (every word in it found) earns this, and deals a fresh word. */
export const WEB_BONUS = 50;

export const PALETTE = {
  backdrop: '#14161d',
  panel: '#1e222c',
  tile: '#2a2f3d',
  tileSelected: '#3d4457',
  node: '#252b38',
  nodeFound: '#2f5d3a',
  nodeMissed: '#1c1f27',
  edge: '#3a4152',
  edgeFound: '#e8b64c',
  gold: '#e8b64c',
  goldDim: '#8a6d2f',
  good: '#5fbf7a',
  bad: '#e5534b',
  text: '#f2f0e8',
  muted: '#9aa0ae',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-web.best';

/** The letter tiles the player rearranges: five 80px squares, 12px apart. */
export const TILES = { x: 416, y: 480, size: 80, gap: 12 };
/** The button that checks the word the tiles spell. */
export const CHECK = { x: 530, y: 580, width: 220, height: 48 };
/** The web of words: its centre and the ring the other words sit on. */
export const WEB = { x: 640, y: 255, radius: 150 };
