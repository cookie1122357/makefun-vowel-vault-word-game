// The screenshot scenes behind ?shot=cover|play|win. Each one plays the real rules forward
// from a fresh world, steered by an autopilot that knows the word and guesses its vowels in
// order, so every frame is what a short real game looks like and the same seed always gives
// the same frame. The cover stops mid-word on a tier-2 word with one vowel already restored
// and one strike on the board; the play scene stops deep in tier 3 with a high combo; the win
// scene plays all 24 words to the vault-cleared end.
import { STEP } from './config.js';
import { SCREEN_PLAY, SCREEN_WIN } from './render.js';

/** Guess the next blank correctly, or deliberately miss once (for the cover's strike). */
function autopilot(world, missOnce) {
  const state = world.state;
  if (state.word === null || state.inputLocked) return;
  const target = state.word.word[state.blanks[state.nextBlank]];
  if (missOnce && state.strikes === 0 && state.nextBlank === 1) {
    // A wrong vowel that is not the answer, so the cover shows one ✗.
    const wrong = ['A', 'E', 'I', 'O', 'U'].find((v) => v !== target);
    world.guess(wrong);
    return;
  }
  world.guess(target);
}

/**
 * Play forward until `stop(state)` is true, guessing every `guessEvery` seconds of game time.
 * Returns the events seen, so the caller knows whether the run ended on the way.
 */
function playUntil(world, stop, guessEvery, missOnce) {
  let clock = 0;
  let events = 0;
  for (let step = 0; step < 60 * 600; step += 1) {
    clock += STEP;
    if (clock >= guessEvery) {
      clock = 0;
      autopilot(world, missOnce);
    }
    events |= world.step(STEP);
    if (stop(world.state) || world.state.over || world.state.won) break;
  }
  return events;
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'win') {
    playUntil(world, (state) => state.won, 0.25, false);
    return { screen: SCREEN_WIN, best: world.state.score };
  }
  if (name === 'play') {
    // Deep in tier 3 (word 12+), combo high, a long word half restored.
    playUntil(world, (state) => state.cleared >= 12 && state.nextBlank >= 2, 0.25, false);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  // Cover: a tier-2 word, first vowel restored, one strike, timer about half gone.
  playUntil(world, (state) => state.cleared >= 4 && state.nextBlank >= 1 && state.strikes >= 1, 0.25, true);
  // Burn the timer to about half so the bar reads mid-game.
  for (let step = 0; step < 60 * 6; step += 1) world.step(STEP);
  return { screen: SCREEN_PLAY, best: world.state.score };
}
