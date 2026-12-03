// Keyboard and mouse, with no game rules in it: key presses queue vowel guesses and actions,
// clicks queue a vowel when they land on one of the buttons the renderer registered.
import { VOWELS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas, toLogical) {
  const queuedGuesses = [];
  let queuedActions = 0;
  // Button hit areas, registered by the renderer each frame: { letter, x, y, w, h } in logical px.
  let buttons = [];

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key.toUpperCase();
    if (VOWELS.includes(key)) {
      queuedGuesses.push(key);
      event.preventDefault();
    } else if (key === ' ' || key === 'ENTER') {
      queuedActions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (key === 'P' || key === 'ESCAPE') {
      queuedActions |= ACTION_PAUSE;
    }
  }

  function onPointerDown(event) {
    const point = toLogical(event.clientX, event.clientY);
    for (const button of buttons) {
      if (point.x >= button.x && point.x <= button.x + button.w && point.y >= button.y && point.y <= button.y + button.h) {
        queuedGuesses.push(button.letter);
        return;
      }
    }
    // A click anywhere else is a confirm (start / restart).
    queuedActions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    setButtons(next) {
      buttons = next;
    },
    takeGuesses() {
      return queuedGuesses.splice(0, queuedGuesses.length);
    },
    takeActions() {
      const actions = queuedActions;
      queuedActions = 0;
      return actions;
    },
  };
}
