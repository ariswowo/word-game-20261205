// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh game for a fixed number of words, steered by a simple autopilot
// (take the next unfound word in the web, rearrange the tiles to spell it, check it),
// so the frame is what a short game really looks like and the same seed always gives
// the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Words the play scene finds before the frame is taken, and the clock it shows. */
const PLAY_WORDS = 4;
const PLAY_SECONDS_LEFT = 105;
/** Words the end scene finds before time is called. */
const END_WORDS = 8;

/** Find the next unfound word in the web: rearrange the tiles to spell it and check it. */
function findWord(game) {
  const state = game.state;
  const target = state.classWords.find((word) => word !== state.startWord && !state.found.has(word));
  if (!target) return false;
  game.arrangeTo(target);
  game.submit();
  return true;
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  game.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const words = name === 'end' ? END_WORDS : PLAY_WORDS;
  for (let count = 0; count < words; count += 1) {
    if (!findWord(game)) break;
  }
  if (name === 'end') {
    game.state.timeLeft = 0;
    game.state.over = true;
    return { screen: SCREEN_OVER, best: game.state.score };
  }
  game.state.timeLeft = PLAY_SECONDS_LEFT;
  return { screen: SCREEN_PLAY, best: game.state.score };
}
