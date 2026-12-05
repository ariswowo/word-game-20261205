// Drawing only: the game's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Flat shapes and canvas text: the web of words, the letter tiles, the HUD and
// the panels. Text that holds a number is rebuilt only when the number changes.
import { CHECK, FIELD, FONT, GAME_SECONDS, PALETTE, TILES, WEB } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const NODE = { width: 112, height: 46 };
const CENTER_NODE = { width: 136, height: 54 };

const TITLE_LINES = [
  'One 5-letter word hides a web of other real words — all using the same letters.',
  'Swap two letters (click two tiles, or type two letters) to rearrange the word.',
  'When the tiles spell a NEW real word, press Enter or the check button to add it to the web.',
  'Rare letters score more. Chain 3 words in a row for +10.',
  'Finish a web for +50 and a fresh word. You have 3 minutes.',
];
const SAMPLE_RING = [
  { text: 'CRATE', state: 'found' },
  { text: 'CATER', state: 'found' },
  { text: 'CARTE', state: 'found' },
  { text: '?', state: 'hidden' },
];

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('Score ');
  const wordsLabel = cachedLabel('Words ');
  const chainLabel = cachedLabel('Chain ×');
  const bestLabel = cachedLabel('Best ');
  const finalLabel = cachedLabel('Score ');
  const foundLabel = cachedLabel('Words found ');
  const websLabel = cachedLabel('Webs completed ');
  const bestChainLabel = cachedLabel('Best chain ×');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, bold) {
    const key = `${size}${bold ? 'b' : ''}`;
    if (!fonts.has(key)) fonts.set(key, `${bold ? '700 ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function roundRectPath(x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.lineTo(x + width - r, y);
    context.arcTo(x + width, y, x + width, y + r, r);
    context.lineTo(x + width, y + height - r);
    context.arcTo(x + width, y + height, x + width - r, y + height, r);
    context.lineTo(x + r, y + height);
    context.arcTo(x, y + height, x, y + height - r, r);
    context.lineTo(x, y + r);
    context.arcTo(x, y, x + r, y, r);
    context.closePath();
  }

  /**
   * A web: the start word in the middle, the other words of its family on a ring.
   * A ring word is 'found' (shown, green, gold edge), 'hidden' (a dim '?') or
   * 'missed' (shown dimmed, for the end screen).
   */
  function drawWeb(cx, cy, radius, centerWord, ring, nodeWidth, nodeHeight, fontSize) {
    const count = ring.length;
    const positions = ring.map((item, index) => {
      // Start at -45 degrees so no node sits straight left, right, above or below the
      // centre: a node there would touch the centre node's edge at this radius.
      const angle = (-45 + (index * 360) / count) * (Math.PI / 180);
      return { item, x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
    });
    context.lineWidth = 2;
    for (const { item, x, y } of positions) {
      context.strokeStyle = item.state === 'found' ? PALETTE.edgeFound : PALETTE.edge;
      context.beginPath();
      context.moveTo(cx, cy);
      context.lineTo(x, y);
      context.stroke();
    }
    for (const { item, x, y } of positions) {
      const found = item.state === 'found';
      context.fillStyle = found ? PALETTE.nodeFound : item.state === 'missed' ? PALETTE.nodeMissed : PALETTE.node;
      roundRectPath(x - nodeWidth / 2, y - nodeHeight / 2, nodeWidth, nodeHeight, 10);
      context.fill();
      context.strokeStyle = found ? PALETTE.edgeFound : PALETTE.edge;
      context.lineWidth = found ? 2.5 : 1.5;
      if (item.state === 'hidden') context.setLineDash([5, 4]);
      context.stroke();
      context.setLineDash([]);
      context.textBaseline = 'middle';
      // A word not found yet is a '?': showing the word itself would give the answer away.
      text(item.state === 'hidden' ? '?' : item.text, x, y + 1, fontSize, found ? PALETTE.text : PALETTE.muted, 'center', true);
    }
    context.fillStyle = PALETTE.node;
    roundRectPath(cx - CENTER_NODE.width / 2, cy - CENTER_NODE.height / 2, CENTER_NODE.width, CENTER_NODE.height, 12);
    context.fill();
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 3;
    context.stroke();
    context.textBaseline = 'middle';
    text(centerWord.toUpperCase(), cx, cy + 1, 28, PALETTE.gold, 'center', true);
    context.textBaseline = 'alphabetic';
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    text('WORD WEB', 24, 18, 28, PALETTE.gold, 'left', true);
    const stats = `${scoreLabel(state.score)} · ${wordsLabel(state.wordsFound)} · ${chainLabel(state.chain)}`;
    text(stats, 1080, 22, 24, PALETTE.text, 'right');
    const low = state.timeLeft <= 30 && state.timeLeft > 0;
    text(formatTime(state.timeLeft), FIELD.width - 24, 18, 28, low ? PALETTE.bad : PALETTE.gold, 'right', true);
  }

  function drawTiles(state) {
    const flashing = performance.now() < state.flashUntil;
    for (let index = 0; index < state.tiles.length; index += 1) {
      const x = TILES.x + index * (TILES.size + TILES.gap);
      const y = TILES.y;
      const selected = state.selected.includes(index);
      context.fillStyle = flashing && state.flashKind === 'good' ? PALETTE.nodeFound : flashing && state.flashKind === 'bad' ? '#5d2a28' : selected ? PALETTE.tileSelected : PALETTE.tile;
      roundRectPath(x, y - (selected ? 5 : 0), TILES.size, TILES.size, 12);
      context.fill();
      context.strokeStyle = selected ? PALETTE.gold : PALETTE.edge;
      context.lineWidth = selected ? 3 : 1.5;
      context.stroke();
      context.textBaseline = 'middle';
      text(state.tiles[index].toUpperCase(), x + TILES.size / 2, y + TILES.size / 2 + 1 - (selected ? 5 : 0), 48, selected ? PALETTE.gold : PALETTE.text, 'center', true);
    }
    context.textBaseline = 'alphabetic';
    context.fillStyle = PALETTE.gold;
    roundRectPath(CHECK.x, CHECK.y, CHECK.width, CHECK.height, 12);
    context.fill();
    context.textBaseline = 'middle';
    text('✓ Check word', CHECK.x + CHECK.width / 2, CHECK.y + CHECK.height / 2 + 1, 24, '#14161d', 'center', true);
    context.textBaseline = 'alphabetic';
    if (performance.now() < state.feedbackUntil && state.feedback) {
      const color = state.feedbackKind === 'good' ? PALETTE.good : state.feedbackKind === 'bad' ? PALETTE.bad : PALETTE.muted;
      context.textBaseline = 'middle';
      text(state.feedback, FIELD.width / 2, 656, 22, color, 'center');
      context.textBaseline = 'alphabetic';
    }
    text('Click two tiles or type two letters to swap · Enter or ✓ checks the word · P pauses', FIELD.width / 2, 694, 16, PALETTE.muted, 'center');
  }

  function drawPanel(title, lines, prompt) {
    const width = 640;
    const lineHeight = 34;
    const height = 150 + lines.length * lineHeight + 70;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    roundRectPath(x, y, width, height, 16);
    context.fill();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 78, 48, PALETTE.gold, 'center', true);
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + 140 + index * lineHeight, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 38, 24, PALETTE.gold, 'center');
  }

  function drawTitle(state, best) {
    context.textBaseline = 'alphabetic';
    text('WORD WEB', FIELD.width / 2, 78, 64, PALETTE.gold, 'center', true);
    text('One word hides a whole web. Find every word in it.', FIELD.width / 2, 120, 24, PALETTE.muted, 'center');
    text('The web — every word uses the same letters', FIELD.width / 2, 168, 20, PALETTE.muted, 'center');
    drawWeb(WEB.x, 288, 108, 'TRACE', SAMPLE_RING, NODE.width, NODE.height, 22);
    for (let index = 0; index < TITLE_LINES.length; index += 1) {
      text(TITLE_LINES[index], FIELD.width / 2, 436 + index * 28, 20, PALETTE.text, 'center');
    }
    text('Click two tiles or type two letters to swap · Enter or ✓ to check · P to pause', FIELD.width / 2, 596, 18, PALETTE.muted, 'center');
    text('Press Space or click to start', FIELD.width / 2, 646, 24, PALETTE.gold, 'center');
    text(bestLabel(best), FIELD.width / 2, 680, 18, PALETTE.muted, 'center');
  }

  function drawOver(state, best) {
    context.textBaseline = 'alphabetic';
    text("Time's up!", FIELD.width / 2, 62, 48, PALETTE.gold, 'center', true);
    text('Your final web', FIELD.width / 2, 108, 20, PALETTE.muted, 'center');
    const ring = state.classWords
      .filter((word) => word !== state.startWord)
      .map((word) => ({ text: word.toUpperCase(), state: state.found.has(word) ? 'found' : 'missed' }));
    drawWeb(WEB.x, 268, 112, state.startWord, ring, NODE.width, NODE.height, 22);
    const lines = [
      finalLabel(state.score),
      foundLabel(state.wordsFound),
      websLabel(state.websCompleted),
      bestChainLabel(state.bestChain),
      bestLabel(best),
    ];
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, 448 + index * 34, 24, PALETTE.text, 'center');
    }
    text('Press Space or click to play again', FIELD.width / 2, 648, 24, PALETTE.gold, 'center');
  }

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    if (screen === SCREEN_OVER) {
      drawOver(state, best);
      return;
    }
    const ring = state.classWords
      .filter((word) => word !== state.startWord)
      .map((word) => ({ text: word.toUpperCase(), state: state.found.has(word) ? 'found' : 'hidden' }));
    drawWeb(WEB.x, WEB.y, WEB.radius, state.startWord, ring, NODE.width, NODE.height, 22);
    drawHud(state);
    drawTiles(state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The web will wait for you.'], 'Press P to resume');
    }
  }

  /** A pointer position in page pixels, as a point on the 1280x720 playfield. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale,
    };
  }

  /** The tile index under a playfield point, or -1. */
  function tileAt(x, y) {
    if (y < TILES.y || y > TILES.y + TILES.size) return -1;
    const span = TILES.size + TILES.gap;
    const at = Math.floor((x - TILES.x) / span);
    if (at < 0 || at >= 5) return -1;
    if ((x - TILES.x) % span > TILES.size) return -1;
    return at;
  }

  /** Whether a playfield point is on the check button. */
  function checkAt(x, y) {
    return x >= CHECK.x && x <= CHECK.x + CHECK.width && y >= CHECK.y && y <= CHECK.y + CHECK.height;
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical, tileAt, checkAt };
}
