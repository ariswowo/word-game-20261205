// Keyboard and pointer input. One-shot presses (start or restart, check, pause) are
// queued as bit flags and taken once by the loop, so a press between two frames is never
// lost and never counted twice. Letter keys and tile taps go straight to the game: type
// a letter to pick the tile holding it, tap two tiles to swap them.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_CHECK = 4;

const CONFIRM = new Set(['Enter', ' ']);
const PAUSE = new Set(['p', 'P', 'Escape']);

export function createInput(canvas, renderer, handlers) {
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.key)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.key)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (event.key === 'Backspace') {
      if (!event.repeat) handlers.onClearSelection();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      if (!event.repeat) handlers.onLetter(event.key.toLowerCase());
    } else return;
    event.preventDefault();
  });
  // A key released while the tab is hidden never sends keyup: nothing here is held.
  window.addEventListener('blur', () => {});

  canvas.addEventListener('pointerdown', (event) => {
    const point = renderer.toLogical(event.clientX, event.clientY);
    const tile = renderer.tileAt(point.x, point.y);
    if (tile !== -1) {
      handlers.onTile(tile);
      return;
    }
    if (renderer.checkAt(point.x, point.y)) {
      actions |= ACTION_CHECK;
      return;
    }
    // A tap on empty space: the game decides what it means (start, or clear a selection).
    handlers.onCanvasClick();
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
