# LETTER ECHO

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/to-rubot/letter-echo/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/to-rubot/letter-echo/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Chain the echo. Find every hidden word.** LETTER ECHO is an original
word game for the desktop browser, built for make.fun's
**u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01**
("Build a Word Game People Want to Play"). One mother word of seven
letters hides a fixed list of ordinary English words — 16 to 31 of them,
depending on the mother. You have 90 seconds to find as many as you can.
It is plain JavaScript and DOM — no build step, no dependencies, no
network: serve `game/` with any static file server and play offline.

## The twist: the Echo Chain

Finding words is the game; *chaining* them is the sport. Every word you
find leaves an **echo letter** — its last letter, lit up in gold on the
banner and on the rack. Find a word that **starts with the echo letter**
and its points **double**, and the chain grows by one. Any other word
still scores, but the chain resets to zero. So the board is never just
"what words are left?" — it is "what word can I find *that starts with
S*?" The echo turns a word hunt into a route-planning puzzle that
changes with every word you play.

- **Points by length:** 3 letters = 30 · 4 = 50 · 5 = 80 · 6 = 120 ·
  7 = 200, doubled on an echo.
- **The jackpot:** the mother word itself pays its points **+100**.
- **Hints cost 40** and reveal one hidden word as a pattern — its length
  and first letter, shown as a dashed slot on the board. Never the word.
- **Readable feedback, no traps:** a word already found says so, a word
  that needs letters the mother does not hold says so, and the board
  always shows how many words are still hiding, grouped by length.

## The mothers

Eight mother words, each with its own hidden list, each list checked by
a script against the mother's letter counts before the game shipped:
LETTERS (16) · GARDENS (31) · COUNTER (25) · DIAMOND (20) ·
HARVEST (31) · PLASTIC (30) · JOURNEY (16) · BLANKET (24).
Every replay deals a new mother, so the hunt never repeats twice in a
row — and a round is short enough that "one more mother" is always
tempting.

## Controls

| Action | Input |
|---|---|
| Type a word | Physical keyboard, or click the letter tiles |
| Submit | Enter, or the Enter button |
| Delete a letter | Backspace |
| Clear the word | Esc, or Clear |
| Stir the tiles | Shuffle |
| Buy a hint (−40) | Hint button |
| End the round early | Finish |

## Layout

- `game/index.html` — the page: start screen with the full how-to-play,
  the play screen, the end screen.
- `game/src/words.js` — the eight mothers and their hidden-word lists.
- `game/src/game.js` — the rules only: scoring, the echo chain, hints,
  seeded racks. No DOM.
- `game/src/main.js` — the screen: rendering, the clock, keyboard and
  tiles, and the deterministic `?shot=start|play|end&seed=1` scenes the
  screenshots in `screenshots/` were taken from.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes the dossier with `vendor/makefun-game.ts`.
- `serve.ts` — a tiny local static server: `node serve.ts`, then open
  http://localhost:8080.

## Screenshots

1. `1-play.jpg` — mid-round: six words found, an echo chain running,
   a hint pattern open on the board, the next echo word half-typed.
2. `2-start.jpg` — the title and the whole how-to-play, echo rule included.
3. `3-end.jpg` — the round-over screen: score, best chain, rating, and
   the words that stayed hidden.
