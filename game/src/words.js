// The vault's word list: 48 common English words in three tiers, each with a category and a
// one-line English gloss. The gloss is part of the game, not decoration: several skeletons could
// match another word (LION/LOIN, MOON/MOAN, ROCKET/RACKET, LETTER/LITTER), and the gloss is what
// rules the other reading out. Every word here was picked so that no other word in this list
// shares its skeleton; `node test-words.mjs` (outside the shipped game) verifies that.
// Rules for the list: only A E I O U count as vowels (Y is always a consonant), every word holds
// at least one vowel, no proper nouns, no hyphens, no word without a vowel (RHYTHM, MYTH).
// `alts` lists other words that fit both the skeleton AND the gloss; none of the 48 has one.
export const WORDS = [
  // Tier 1: 4-5 letters, 1-2 blanks.
  { word: 'APPLE', tier: 1, category: 'FRUIT', gloss: 'Keeps the doctor away, so they say', alts: [] },
  { word: 'MELON', tier: 1, category: 'FRUIT', gloss: 'Big round fruit, green outside, sweet inside', alts: [] },
  { word: 'CLOUD', tier: 1, category: 'SKY', gloss: 'White fluff that floats and brings rain', alts: [] },
  { word: 'DANCE', tier: 1, category: 'MOVE', gloss: 'Move your feet to the music', alts: [] },
  { word: 'EAGLE', tier: 1, category: 'BIRD', gloss: 'A bird of prey with very sharp eyes', alts: [] },
  { word: 'LEMON', tier: 1, category: 'FRUIT', gloss: 'A sour yellow fruit for lemonade', alts: [] },
  { word: 'TABLE', tier: 1, category: 'HOME', gloss: 'You eat dinner at it', alts: [] },
  { word: 'JUICE', tier: 1, category: 'DRINK', gloss: 'Squeezed from oranges or apples', alts: [] },
  { word: 'KITE', tier: 1, category: 'TOY', gloss: 'Flies in the wind on a string', alts: [] },
  { word: 'LION', tier: 1, category: 'ANIMAL', gloss: 'King of the jungle, with a big mane', alts: [] },
  { word: 'MOON', tier: 1, category: 'SKY', gloss: 'It shines in the night sky', alts: [] },
  { word: 'NEST', tier: 1, category: 'BIRD', gloss: 'A bird builds its home from twigs', alts: [] },
  { word: 'OCEAN', tier: 1, category: 'WATER', gloss: 'A huge body of salt water', alts: [] },
  { word: 'PIANO', tier: 1, category: 'MUSIC', gloss: 'A big instrument with black and white keys', alts: [] },
  { word: 'QUEEN', tier: 1, category: 'ROYAL', gloss: 'She wears a crown and rules a kingdom', alts: [] },
  { word: 'TIGER', tier: 1, category: 'ANIMAL', gloss: 'A big striped cat', alts: [] },
  // Tier 2: 6-7 letters, 2-3 blanks.
  { word: 'BANANA', tier: 2, category: 'FRUIT', gloss: 'A yellow fruit monkeys love', alts: [] },
  { word: 'CAMERA', tier: 2, category: 'TECH', gloss: 'It takes photographs', alts: [] },
  { word: 'DOCTOR', tier: 2, category: 'PEOPLE', gloss: 'They help you when you are sick', alts: [] },
  { word: 'FRIEND', tier: 2, category: 'PEOPLE', gloss: 'Someone you like and trust', alts: [] },
  { word: 'GUITAR', tier: 2, category: 'MUSIC', gloss: 'Six strings you strum', alts: [] },
  { word: 'HAMMER', tier: 2, category: 'TOOL', gloss: 'A tool for hitting nails', alts: [] },
  { word: 'ISLAND', tier: 2, category: 'PLACE', gloss: 'Land with water all around it', alts: [] },
  { word: 'JUNGLE', tier: 2, category: 'PLACE', gloss: 'A thick hot forest full of wild life', alts: [] },
  { word: 'KITCHEN', tier: 2, category: 'HOME', gloss: 'The room where meals are cooked', alts: [] },
  { word: 'LETTER', tier: 2, category: 'MAIL', gloss: 'You mail it in an envelope', alts: [] },
  { word: 'MARKET', tier: 2, category: 'PLACE', gloss: 'Stalls where people buy and sell food', alts: [] },
  { word: 'NUMBER', tier: 2, category: 'MATH', gloss: 'Seven is one, and so is forty-two', alts: [] },
  { word: 'ORANGE', tier: 2, category: 'FRUIT', gloss: 'Round, orange, and full of juice', alts: [] },
  { word: 'PENCIL', tier: 2, category: 'SCHOOL', gloss: 'You write with it and can erase it', alts: [] },
  { word: 'ROCKET', tier: 2, category: 'SPACE', gloss: 'It blasts off into space', alts: [] },
  { word: 'SCHOOL', tier: 2, category: 'PLACE', gloss: 'Children go there to learn', alts: [] },
  { word: 'TURTLE', tier: 2, category: 'ANIMAL', gloss: 'Slow, with a hard shell on its back', alts: [] },
  { word: 'WINDOW', tier: 2, category: 'HOME', gloss: 'Glass you look through to see outside', alts: [] },
  // Tier 3: 8+ letters, 3-5 blanks.
  { word: 'ADVENTURE', tier: 3, category: 'STORY', gloss: 'An exciting journey into the unknown', alts: [] },
  { word: 'BUTTERFLY', tier: 3, category: 'ANIMAL', gloss: 'A caterpillar grows up into this', alts: [] },
  { word: 'COMPUTER', tier: 3, category: 'TECH', gloss: 'It runs programs and plays games', alts: [] },
  { word: 'DINOSAUR', tier: 3, category: 'ANIMAL', gloss: 'A giant lizard from long ago', alts: [] },
  { word: 'ELEPHANT', tier: 3, category: 'ANIMAL', gloss: 'The biggest land animal, with a trunk', alts: [] },
  { word: 'FIREWORKS', tier: 3, category: 'PARTY', gloss: 'Bright bursts of light in the night sky', alts: [] },
  { word: 'HOSPITAL', tier: 3, category: 'PLACE', gloss: 'Sick people go here to get better', alts: [] },
  { word: 'KEYBOARD', tier: 3, category: 'TECH', gloss: 'Its keys type the letters you read', alts: [] },
  { word: 'MOUNTAIN', tier: 3, category: 'PLACE', gloss: 'A very tall hill you can climb', alts: [] },
  { word: 'NOTEBOOK', tier: 3, category: 'SCHOOL', gloss: 'Paper pages bound together for notes', alts: [] },
  { word: 'SANDWICH', tier: 3, category: 'FOOD', gloss: 'Bread with a filling in the middle', alts: [] },
  { word: 'TELEPHONE', tier: 3, category: 'TECH', gloss: 'You talk into it to call a friend', alts: [] },
  { word: 'WATERFALL', tier: 3, category: 'PLACE', gloss: 'A river falling off a cliff', alts: [] },
  { word: 'CHOCOLATE', tier: 3, category: 'FOOD', gloss: 'Sweet, brown, and made from cocoa', alts: [] },
];

const VOWEL_SET = new Set(['A', 'E', 'I', 'O', 'U']);

/** Is this letter a vowel? Y is a consonant here, always. */
export function isVowel(letter) {
  return VOWEL_SET.has(letter);
}

/** The consonant skeleton of a word: vowels become '_', consonants stay. */
export function skeleton(word) {
  return [...word].map((ch) => (isVowel(ch) ? '_' : ch)).join('');
}

/** Positions of the blanks (the vowels), left to right. */
export function blankPositions(word) {
  const positions = [];
  for (let i = 0; i < word.length; i += 1) if (isVowel(word[i])) positions.push(i);
  return positions;
}

/** Words of one tier, in list order. */
export function wordsOfTier(tier) {
  return WORDS.filter((entry) => entry.tier === tier);
}
