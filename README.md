# Vowel Vault

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/cookie1122357/makefun-vowel-vault-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/cookie1122357/makefun-vowel-vault-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Vowel Vault — a small, complete, original word game: the Vowel Thief stole every vowel, and each word arrives as a consonant skeleton (C_M P_T_R) with a category and a one-line clue. Restore the vowels in order to clear the word. 48 words in three tiers, 24 words a run, 3 lives, a per-word timer, strikes, a combo multiplier, and a vault-cleared win. No assets: every pixel is drawn in code and every sound is synthesized with WebAudio.

## How to play

1. A word appears with its vowels blanked out. Read the category and the clue — the clue is what rules out other words that share the skeleton.
2. Fill the blanks in order: click a vowel, or press A E I O U.
3. Right vowel: +10. Wrong vowel: a strike (−5, then −10).
4. 3 strikes, or the timer running out, costs 1 life. You have 3.
5. Clear a word: +40, a time bonus, +20 if perfect, times your combo (up to ×2.0).
6. Clear all 24 words to empty the vault and win.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Click or press A E I O U to guess, SPACE to start, P to pause.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
