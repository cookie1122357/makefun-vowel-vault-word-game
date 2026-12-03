// Every tuning number and colour in one place. The playfield is a fixed 1280x800 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 800 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** A run is 24 words: 4 from tier 1, 6 from tier 2, 14 from tier 3. Clearing tier 3 wins. */
export const RUN_WORDS = 24;
export const TIER_CUTS = [4, 10]; // wordsSolved < 4 -> tier 1; < 10 -> tier 2; else tier 3

export const LIVES = 3;
export const MAX_STRIKES = 3;

/** Points for restoring one vowel correctly. Never multiplied by the combo. */
export const VOWEL_POINTS = 10;
/** Base points for clearing a word, before the time bonus, the perfect bonus and the combo. */
export const WORD_BASE = 40;
/** Time bonus cap, and points per whole second left when a word is cleared. */
export const TIME_BONUS_CAP = 30;
export const TIME_BONUS_PER_SECOND = 2;
/** Bonus for clearing a word with no mistake on it. */
export const PERFECT_BONUS = 20;
/** Score penalty: first mistake on a word costs 5, each later mistake 10. Score never goes below 0. */
export const STRIKE_COST_FIRST = 5;
export const STRIKE_COST_LATER = 10;
/** Combo multiplier by consecutive words cleared (index = streak, capped at the last entry). */
export const COMBO_MULT = [1.0, 1.15, 1.3, 1.5, 1.8, 2.0];

/** Seconds a word allows: 6 + 4.5 per blank, clamped to [10, 26]. */
export function timeBudget(blanks) {
  return Math.min(26, Math.max(10, 6 + 4.5 * blanks));
}

/** How long a guess's feedback shows and input stays locked, in seconds. */
export const FEEDBACK_LOCK = 0.18;

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export const PALETTE = {
  backdrop: '#171a26',
  panel: '#232838',
  panelEdge: '#39415a',
  tile: '#2e3549',
  tileEdge: '#4a5470',
  blank: '#1c2130',
  text: '#f2f4f8',
  muted: '#9aa3b8',
  gold: '#f2c94c',
  green: '#4ade80',
  red: '#f26d6d',
  blue: '#6cb8ff',
  purple: '#c792ea',
  button: '#2e3549',
  buttonEdge: '#5a6488',
  timer: '#4ade80',
  timerLow: '#f26d6d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'vowel-vault.best';
