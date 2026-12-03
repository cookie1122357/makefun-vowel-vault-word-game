// Everything the player sees, drawn on one canvas in a fixed 1280x800 logical area and scaled
// to the window. Four screens: title (with the how-to-play panel), play, paused, and the two
// ends (game over, vault cleared). The renderer also owns the vowel buttons' hit areas, which
// it hands to the input layer every frame.
import { FIELD, FONT, PALETTE, RUN_WORDS, VOWELS } from './config.js';
import { skeleton } from './words.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;
export const SCREEN_WIN = 4;

const TILE = 76;
const TILE_GAP = 10;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = 'center', weight = 600) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let buttons = [];

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || FIELD.width;
    const height = canvas.clientHeight || FIELD.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform((canvas.width / FIELD.width), 0, 0, (canvas.height / FIELD.height), 0, 0);
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawHeart(x, y, size, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 24, size / 24);
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
    ctx.bezierCurveTo(6, -12, 11, -4, 0, 7);
    ctx.closePath();
    ctx.fillStyle = filled ? '#ff5d73' : '#3a4157';
    ctx.fill();
    ctx.restore();
  }

  function drawHud(state, best) {
    // Score, best, lives, combo, word count.
    text(ctx, `SCORE  ${state.score}`, 48, 40, 26, PALETTE.text, 'left', 800);
    text(ctx, `BEST  ${Math.max(best, state.score)}`, 48, 70, 16, PALETTE.muted, 'left', 600);
    for (let i = 0; i < 3; i += 1) drawHeart(1164 + i * 34, 40, 24, i < state.lives);
    const comboText = state.combo >= 2
      ? `  •  COMBO x${[1, 1.15, 1.3, 1.5, 1.8, 2][Math.min(state.combo, 5)].toFixed(2).replace(/0$/, '')}`
      : '';
    text(ctx, `WORD ${Math.min(state.attempted, 24)}/24${comboText}`, 1232, 70, 20, state.combo >= 2 ? PALETTE.gold : PALETTE.text, 'right', 700);
    // Timer bar.
    const frac = state.word === null ? 0 : Math.max(0, state.timeLeft / state.budget);
    ctx.fillStyle = '#10131c';
    roundRect(ctx, 48, 92, 1184, 14, 7);
    ctx.fill();
    ctx.fillStyle = frac < 0.25 ? PALETTE.timerLow : PALETTE.timer;
    if (frac > 0) {
      roundRect(ctx, 48, 92, 1184 * frac, 14, 7);
      ctx.fill();
    }
  }

  function drawWord(state, now) {
    const entry = state.word;
    if (entry === null) return;
    const letters = entry.word.split('');
    const total = letters.length * TILE + (letters.length - 1) * TILE_GAP;
    const startX = (FIELD.width - total) / 2;
    const y = 300;
    for (let i = 0; i < letters.length; i += 1) {
      const x = startX + i * (TILE + TILE_GAP);
      const isBlank = state.blanks.includes(i);
      const blankIndex = state.blanks.indexOf(i);
      const filled = isBlank && blankIndex >= 0 && state.filled[blankIndex] !== null;
      const isCurrent = isBlank && blankIndex === state.nextBlank;
      ctx.fillStyle = isBlank ? PALETTE.blank : PALETTE.tile;
      roundRect(ctx, x, y, TILE, TILE, 12);
      ctx.fill();
      ctx.strokeStyle = isCurrent ? PALETTE.gold : PALETTE.tileEdge;
      ctx.lineWidth = isCurrent ? 3 : 2;
      // The current blank pulses so the eye lands on it.
      if (isCurrent) ctx.globalAlpha = 0.75 + 0.25 * Math.sin(now / 180);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (!isBlank) {
        text(ctx, letters[i], x + TILE / 2, y + TILE / 2 + 2, 44, PALETTE.text, 'center', 800);
      } else if (filled) {
        const wrongFlash = state.feedback === 'wrong' && blankIndex === state.nextBlank;
        text(ctx, state.filled[blankIndex], x + TILE / 2, y + TILE / 2 + 2, 44, PALETTE.green, 'center', 800);
        void wrongFlash;
      } else {
        text(ctx, '_', x + TILE / 2, y + TILE / 2 + 2, 40, PALETTE.muted, 'center', 600);
      }
    }
    // Strikes: three slots, an ✗ appears for each mistake on this word.
    for (let i = 0; i < 3; i += 1) {
      text(ctx, i < state.strikes ? '✗' : '○', 560 + i * 80, 420, 30, i < state.strikes ? PALETTE.red : PALETTE.muted, 'center', 800);
    }
    text(ctx, 'mistakes on this word', 640, 452, 15, PALETTE.muted, 'center', 500);
  }

  function drawClue(state) {
    const entry = state.word;
    if (entry === null) return;
    // Category chip.
    const chip = `  ${entry.category}  `;
    ctx.font = `700 18px ${FONT}`;
    const chipW = ctx.measureText(chip).width + 24;
    ctx.fillStyle = '#3a2f5e';
    roundRect(ctx, (FIELD.width - chipW) / 2, 150, chipW, 34, 17);
    ctx.fill();
    text(ctx, entry.category, FIELD.width / 2, 168, 18, PALETTE.purple, 'center', 800);
    // The gloss: what rules out the other words that share the skeleton.
    text(ctx, entry.gloss, FIELD.width / 2, 220, 22, PALETTE.text, 'center', 500);
    text(ctx, `skeleton: ${skeleton(entry.word)}  —  ${state.blanks.length} vowel${state.blanks.length === 1 ? '' : 's'} missing`, FIELD.width / 2, 252, 16, PALETTE.muted, 'center', 500);
  }

  function drawVowels(state) {
    buttons = [];
    const size = 92;
    const gap = 18;
    const total = VOWELS.length * size + (VOWELS.length - 1) * gap;
    const startX = (FIELD.width - total) / 2;
    const y = 540;
    for (let i = 0; i < VOWELS.length; i += 1) {
      const x = startX + i * (size + gap);
      const locked = state.inputLocked;
      ctx.fillStyle = locked ? '#262c3d' : PALETTE.button;
      roundRect(ctx, x, y, size, size, 14);
      ctx.fill();
      ctx.strokeStyle = PALETTE.buttonEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ctx, VOWELS[i], x + size / 2, y + size / 2 + 2, 40, locked ? PALETTE.muted : PALETTE.text, 'center', 800);
      buttons.push({ letter: VOWELS[i], x, y, w: size, h: size });
    }
    text(ctx, 'click a vowel, or press A E I O U on your keyboard', FIELD.width / 2, y + size + 32, 17, PALETTE.muted, 'center', 500);
  }

  function drawFeedback(state) {
    if (state.feedback === 'correct') {
      text(ctx, '+10', FIELD.width / 2, 500, 30, PALETTE.green, 'center', 800);
    } else if (state.feedback === 'wrong') {
      text(ctx, `✗  −${state.lastCost} points`, FIELD.width / 2, 500, 30, PALETTE.red, 'center', 800);
    } else if (state.feedback === 'word') {
      text(ctx, `WORD CLEARED  +${state.lastGain}`, FIELD.width / 2, 500, 30, PALETTE.gold, 'center', 800);
    }
  }

  function drawTitle(state, best) {
    text(ctx, 'VOWEL VAULT', FIELD.width / 2, 110, 72, PALETTE.gold, 'center', 900);
    text(ctx, 'The Vowel Thief stole every vowel. Put them back!', FIELD.width / 2, 168, 24, PALETTE.text, 'center', 500);
    // A live example of the twist.
    text(ctx, 'C _ M P _ T _ R', FIELD.width / 2, 236, 44, PALETTE.text, 'center', 800);
    text(ctx, 'COMPUTER — a word with its vowels stolen', FIELD.width / 2, 282, 18, PALETTE.muted, 'center', 500);
    panel(290, 330, 700, 300);
    text(ctx, 'HOW TO PLAY', FIELD.width / 2, 366, 22, PALETTE.gold, 'center', 800);
    const lines = [
      '1.  A word appears with its vowels blanked out. Read the clue.',
      '2.  Fill the blanks in order: click a vowel, or press A E I O U.',
      '3.  Right vowel: +10. Wrong vowel: a strike (−5, then −10).',
      '4.  3 strikes or the timer running out costs 1 life. You have 3.',
      '5.  Clear a word: +40, a time bonus, +20 if perfect, times your combo.',
      '6.  Clear all 24 words to empty the vault and win.',
    ];
    lines.forEach((line, i) => text(ctx, line, 330, 406 + i * 36, 18, PALETTE.text, 'left', 500));
    if (best > 0) text(ctx, `Best score: ${best}`, FIELD.width / 2, 668, 20, PALETTE.muted, 'center', 600);
    text(ctx, 'Press SPACE or click to start  •  P to pause', FIELD.width / 2, 716, 20, PALETTE.text, 'center', 700);
    void state;
  }

  function drawEnd(state, best, won) {
    const title = won ? 'VAULT CLEARED!' : 'GAME OVER';
    const color = won ? PALETTE.gold : PALETTE.red;
    text(ctx, title, FIELD.width / 2, 150, 64, color, 'center', 900);
    text(ctx, won ? 'Every vowel is back where it belongs.' : 'The Vowel Thief got away this time.', FIELD.width / 2, 210, 22, PALETTE.text, 'center', 500);
    panel(390, 260, 500, 300);
    const total = state.correctGuesses + state.wrongGuesses;
    const accuracy = total === 0 ? 100 : Math.round((100 * state.correctGuesses) / total);
    const rows = [
      ['Score', String(state.score)],
      ['Best', String(Math.max(best, state.score))],
      ['Words cleared', `${state.cleared} / ${RUN_WORDS}`],
      ['Best combo', `x${[1, 1.15, 1.3, 1.5, 1.8, 2][Math.min(state.bestCombo, 5)].toFixed(2).replace(/0$/, '')}  (${state.bestCombo} in a row)`],
      ['Vowel accuracy', `${accuracy}%  (${state.correctGuesses}/${total})`],
    ];
    rows.forEach(([label, value], i) => {
      text(ctx, label, 430, 300 + i * 52, 20, PALETTE.muted, 'left', 600);
      text(ctx, value, 850, 300 + i * 52, 20, PALETTE.text, 'right', 700);
    });
    text(ctx, 'Press SPACE or click to play again', FIELD.width / 2, 640, 20, PALETTE.text, 'center', 700);
  }

  function draw(state, screen, best, now) {
    fit();
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
    } else if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawHud(state, best);
      drawClue(state);
      drawWord(state, now);
      drawVowels(state);
      drawFeedback(state);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(10, 12, 20, 0.72)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        text(ctx, 'PAUSED', FIELD.width / 2, 360, 56, PALETTE.text, 'center', 900);
        text(ctx, 'Press P or SPACE to keep playing', FIELD.width / 2, 430, 20, PALETTE.muted, 'center', 600);
      }
    } else if (screen === SCREEN_OVER) {
      drawEnd(state, best, false);
    } else if (screen === SCREEN_WIN) {
      drawEnd(state, best, true);
    }
    return buttons;
  }

  return { draw };
}
