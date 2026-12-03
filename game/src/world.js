// The game's rules and state, with no drawing and no browser in it: dealing words, taking
// vowel guesses, strikes, the per-word timer, score, combo and lives, and the win/lose ends.
// step() advances one fixed step and returns what happened as bit flags, so the caller can
// react (sounds, announcements) without the world knowing about screens.
//
// A run is 24 words: the first 4 from tier 1, the next 6 from tier 2, the last 14 from tier 3.
// When tier 3 runs out the vault is cleared and the player wins. Guesses are taken by guess()
// between steps, so a guess that lands before a step's timeout check counts first: a correct
// last guess and a timeout in the same frame can never cost a life together.
import {
  COMBO_MULT,
  FEEDBACK_LOCK,
  LIVES,
  MAX_STRIKES,
  PERFECT_BONUS,
  RUN_WORDS,
  STRIKE_COST_FIRST,
  STRIKE_COST_LATER,
  TIER_CUTS,
  TIME_BONUS_CAP,
  TIME_BONUS_PER_SECOND,
  VOWEL_POINTS,
  WORD_BASE,
  timeBudget,
} from './config.js';
import { blankPositions, wordsOfTier } from './words.js';
import { shuffle } from './random.js';

export const EVENT_CORRECT = 1;
export const EVENT_WRONG = 2;
export const EVENT_WORD = 4;
export const EVENT_LIFE = 8;
export const EVENT_OVER = 16;
export const EVENT_WIN = 32;

/** Which tier a word belongs to by how many words have been cleared so far. */
export function tierFor(cleared) {
  if (cleared < TIER_CUTS[0]) return 1;
  if (cleared < TIER_CUTS[1]) return 2;
  return 3;
}

export function createWorld(random) {
  const state = {
    score: 0,
    lives: LIVES,
    cleared: 0, // words cleared this run
    attempted: 0, // words dealt this run (cleared + failed)
    combo: 0, // consecutive words cleared, before this word
    bestCombo: 0,
    correctGuesses: 0,
    wrongGuesses: 0,
    // The current word, or null between words.
    word: null,
    blanks: [],
    filled: [],
    nextBlank: 0,
    strikes: 0,
    mistakesThisWord: 0,
    budget: 10,
    timeLeft: 10,
    // Feedback for the last guess: 'correct' | 'wrong' | null, and how long it still shows.
    feedback: null,
    feedbackTime: 0,
    inputLocked: false,
    // Guard so one frame can never cost two lives (timeout and third strike together).
    resolving: false,
    over: false,
    won: false,
    // Points the last cleared word earned, for the floating "+N" in the renderer.
    lastGain: 0,
    // Points the last wrong guess cost.
    lastCost: 0,
  };

  // Three shuffled decks, one per tier; a run draws from the front of each.
  let decks = { 1: [], 2: [], 3: [] };

  function dealWord() {
    const tier = tierFor(state.cleared);
    if (decks[tier].length === 0) {
      // Tier 3 has exactly the words a full run needs; reaching its end is the win.
      if (tier === 3) {
        state.won = true;
        state.word = null;
        return;
      }
      decks[tier] = shuffle(wordsOfTier(tier), random);
    }
    const entry = decks[tier].shift();
    state.word = entry;
    state.blanks = blankPositions(entry.word);
    state.filled = state.blanks.map(() => null);
    state.nextBlank = 0;
    state.strikes = 0;
    state.mistakesThisWord = 0;
    state.budget = timeBudget(state.blanks.length);
    state.timeLeft = state.budget;
    state.feedback = null;
    state.feedbackTime = 0;
    state.inputLocked = false;
    state.resolving = false;
    state.attempted += 1;
  }

  function reset() {
    decks = {
      1: shuffle(wordsOfTier(1), random),
      2: shuffle(wordsOfTier(2), random),
      3: shuffle(wordsOfTier(3), random),
    };
    state.score = 0;
    state.lives = LIVES;
    state.cleared = 0;
    state.attempted = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.correctGuesses = 0;
    state.wrongGuesses = 0;
    state.over = false;
    state.won = false;
    dealWord();
  }

  /** Lose one life; if it was the last, the run ends. Returns true when the run is over. */
  function loseLife() {
    state.lives -= 1;
    if (state.lives <= 0) {
      state.over = true;
      state.word = null;
      return true;
    }
    return false;
  }

  function clearWord() {
    const timeBonus = Math.min(TIME_BONUS_CAP, TIME_BONUS_PER_SECOND * Math.floor(state.timeLeft));
    const perfect = state.mistakesThisWord === 0 ? PERFECT_BONUS : 0;
    const mult = COMBO_MULT[Math.min(state.combo, COMBO_MULT.length - 1)];
    const gain = Math.round((WORD_BASE + timeBonus + perfect) * mult);
    state.score += gain;
    state.cleared += 1;
    state.combo += 1;
    if (state.combo > state.bestCombo) state.bestCombo = state.combo;
    dealWord();
    // dealWord clears the feedback; the cleared-word fanfare is set after it.
    state.lastGain = gain;
    state.feedback = 'word';
    state.feedbackTime = 1.0;
    state.inputLocked = false;
    return state.won ? EVENT_WORD | EVENT_WIN : EVENT_WORD;
  }

  /**
   * Take one vowel guess for the next blank. Ignored while the feedback lock is on, while no
   * word is up, or after the run ended. Returns an event flag (0 when ignored).
   */
  function guess(letter) {
    if (state.over || state.won || state.word === null || state.inputLocked || state.resolving) return 0;
    const target = state.word.word[state.blanks[state.nextBlank]];
    if (letter === target) {
      state.filled[state.nextBlank] = letter;
      state.nextBlank += 1;
      state.score += VOWEL_POINTS;
      state.correctGuesses += 1;
      state.feedback = 'correct';
      state.feedbackTime = FEEDBACK_LOCK;
      state.inputLocked = true;
      if (state.nextBlank >= state.blanks.length) return EVENT_CORRECT | clearWord();
      return EVENT_CORRECT;
    }
    state.wrongGuesses += 1;
    state.strikes += 1;
    state.mistakesThisWord += 1;
    // First mistake on a word steps the combo down one level; later ones reset it.
    if (state.mistakesThisWord === 1) state.combo = Math.max(0, state.combo - 1);
    else state.combo = 0;
    // The third strike costs a life, not more points.
    if (state.strikes < MAX_STRIKES) {
      const cost = state.mistakesThisWord === 1 ? STRIKE_COST_FIRST : STRIKE_COST_LATER;
      state.score = Math.max(0, state.score - cost);
      state.lastCost = cost;
    } else {
      state.lastCost = 0;
    }
    state.feedback = 'wrong';
    state.feedbackTime = FEEDBACK_LOCK;
    state.inputLocked = true;
    if (state.strikes >= MAX_STRIKES) {
      state.resolving = true;
      const ended = loseLife();
      if (ended) return EVENT_WRONG | EVENT_LIFE | EVENT_OVER;
      dealWord();
      // dealWord clears the feedback; the wrong-guess flash is set after it.
      state.feedback = 'wrong';
      state.feedbackTime = FEEDBACK_LOCK;
      state.inputLocked = true;
      return EVENT_WRONG | EVENT_LIFE;
    }
    return EVENT_WRONG;
  }

  /** One fixed step: the feedback lock and the per-word timer. */
  function step(dt) {
    let events = 0;
    if (state.over || state.won || state.word === null) return events;
    if (state.feedbackTime > 0) {
      state.feedbackTime -= dt;
      if (state.feedbackTime <= 0) {
        state.feedback = null;
        state.inputLocked = false;
      }
    }
    state.timeLeft -= dt;
    if (state.timeLeft <= 0 && !state.resolving) {
      state.resolving = true;
      state.timeLeft = 0;
      const ended = loseLife();
      events |= EVENT_LIFE;
      if (ended) events |= EVENT_OVER;
      else dealWord();
    }
    return events;
  }

  reset();
  return { state, reset, guess, step };
}
