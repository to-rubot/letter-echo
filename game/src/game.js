// LETTER ECHO — the rules, with no DOM in sight.
//
// One round: a mother word of seven letters, 90 seconds, and a hidden list
// of words spelled from those letters. Type a word and submit it:
//   - on the list and new  -> it scores by length and joins the board
//   - on the list, already found -> a gentle "already found", no penalty
//   - not on the list -> a shake and a "not hidden here", no penalty
//
// The twist is the Echo Chain. After every word you find, its LAST letter
// becomes the echo letter. Find a word that STARTS with the echo letter and
// its points double, and the chain grows by one. Any other word still
// scores, but the chain resets to zero — so the best players hunt by the
// echo, not by the alphabet. Finding the mother word itself pays a jackpot.
//
// Points by length: 3 letters 30, 4 letters 50, 5 letters 80,
// 6 letters 120, 7 letters 200, plus a 100-point jackpot on the mother.
// A hint costs 40 points and reveals one hidden word as a pattern
// (its length and first letter), never the whole word.

import { MOTHERS } from './words.js';

export const ROUND_SECONDS = 90;
export const HINT_COST = 40;
export const JACKPOT_BONUS = 100;

export const POINTS_BY_LENGTH = { 3: 30, 4: 50, 5: 80, 6: 120, 7: 200 };

/** A tiny deterministic PRNG so a seed always deals the same round. */
export function rngFromSeed(seed) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** The mother dealt for a seed: the same seed, the same mother, always. */
export function motherForSeed(seed) {
  const rng = rngFromSeed(seed);
  return MOTHERS[Math.floor(rng() * MOTHERS.length)];
}

/** Fisher–Yates shuffle of a letter array, driven by the given rng. */
export function shuffledLetters(word, rng) {
  const letters = word.split('');
  for (let i = letters.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  // Never deal the mother word itself face-up; one swap fixes any accident.
  if (letters.join('') === word && letters.length > 1) {
    [letters[0], letters[1]] = [letters[1], letters[0]];
  }
  return letters;
}

/** Can `guess` be spelled from the mother's letters, counts respected? */
export function spellable(motherWord, guess) {
  const pool = {};
  for (const ch of motherWord.toLowerCase()) pool[ch] = (pool[ch] || 0) + 1;
  for (const ch of guess) {
    if (!pool[ch]) return false;
    pool[ch] -= 1;
  }
  return true;
}

/**
 * A fresh round state. `found` keeps the words in the order they were
 * found, because the echo letter is the last letter of the latest one.
 */
export function createRound(mother, seed) {
  const rng = rngFromSeed(seed * 7919 + 13);
  return {
    mother,
    seed,
    rack: shuffledLetters(mother.word, rng),
    found: [],
    score: 0,
    chain: 0,
    bestChain: 0,
    echoLetter: null,
    hintsUsed: 0,
    revealed: [], // patterns handed out by hints: { length, first }
    secondsLeft: ROUND_SECONDS,
    over: false,
  };
}

/** The words of this mother that are still hidden. */
export function hiddenWords(round) {
  const found = new Set(round.found);
  return round.mother.answers.filter((w) => !found.has(w));
}

/**
 * Submit a guess. Returns a result object the screen renders:
 * { kind: 'found'|'echo'|'jackpot', word, points, ... } on a score,
 * { kind: 'already'|'unknown'|'short'|'unspellable', word } otherwise.
 */
export function submitGuess(round, rawGuess) {
  const word = String(rawGuess || '').trim().toLowerCase();
  if (round.over) return { kind: 'over', word };
  if (word.length < 3) return { kind: 'short', word };
  if (!spellable(round.mother.word, word)) return { kind: 'unspellable', word };
  if (!round.mother.answers.includes(word)) return { kind: 'unknown', word };
  if (round.found.includes(word)) return { kind: 'already', word };

  const isMother = word === round.mother.word.toLowerCase();
  const isEcho = round.echoLetter !== null && word[0] === round.echoLetter;
  let points = POINTS_BY_LENGTH[word.length] || 30;
  if (isEcho) points *= 2;
  if (isMother) points += JACKPOT_BONUS;

  round.found.push(word);
  round.score += points;
  round.chain = isEcho ? round.chain + 1 : 0;
  round.bestChain = Math.max(round.bestChain, round.chain);
  round.echoLetter = word[word.length - 1];
  if (hiddenWords(round).length === 0) round.over = true;

  return {
    kind: isMother ? 'jackpot' : isEcho ? 'echo' : 'found',
    word,
    points,
    chain: round.chain,
    echoLetter: round.echoLetter,
  };
}

/**
 * Buy a hint: reveal the pattern (length + first letter) of the shortest
 * hidden word not already revealed. Costs HINT_COST points, never taking
 * the score below zero. Returns the pattern, or null when none is left
 * or the round is over.
 */
export function buyHint(round) {
  if (round.over) return null;
  const revealedKeys = new Set(round.revealed.map((r) => `${r.first}:${r.length}`));
  const candidates = hiddenWords(round)
    .filter((w) => !revealedKeys.has(`${w[0]}:${w.length}`))
    .sort((a, b) => a.length - b.length || a.localeCompare(b));
  if (candidates.length === 0) return null;
  const word = candidates[0];
  const pattern = { length: word.length, first: word[0] };
  round.revealed.push(pattern);
  round.hintsUsed += 1;
  round.score = Math.max(0, round.score - HINT_COST);
  return pattern;
}

/** A one-line rating for the end screen, by share of words found. */
export function ratingFor(round) {
  const total = round.mother.answers.length;
  const share = total === 0 ? 0 : round.found.length / total;
  if (share >= 1) return 'S · Echo Master — every hidden word found';
  if (share >= 0.75) return 'A · Word Weaver';
  if (share >= 0.55) return 'B · Chain Keeper';
  if (share >= 0.35) return 'C · Letter Hunter';
  if (share >= 0.15) return 'D · Warming Up';
  return 'E · First Echoes';
}
