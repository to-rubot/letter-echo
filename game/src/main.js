// LETTER ECHO — the screen: DOM wiring, the clock, and the shot scenes.
//
// Screens: start (title + how to play), play (rack, guess, board), end
// (score, rating, the words that stayed hidden). All rules live in
// game.js; this file only draws state and forwards clicks and keys.
//
// Shot scenes for the maker's screenshots: ?shot=start|play|end&seed=1
// stages a deterministic frame by playing the real rules forward — the
// play scene really submits words through submitGuess, so what the
// screenshot shows is what a player earns.

import {
  ROUND_SECONDS, HINT_COST, createRound, submitGuess, buyHint,
  hiddenWords, motherForSeed, ratingFor, rngFromSeed, shuffledLetters,
} from './game.js';
import { MOTHERS } from './words.js';

const TILE_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1,
  m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8,
  y: 4, z: 10,
};

const $ = (id) => document.getElementById(id);
const screens = { start: $('screen-start'), play: $('screen-play'), end: $('screen-end') };

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const baseSeed = Number(params.get('seed') || '1') || 1;

let round = null;
let guess = '';
let timerId = null;
let deadline = 0;
let nextSeed = baseSeed;

function show(name) {
  for (const key of Object.keys(screens)) screens[key].hidden = key !== name;
}

/* ---------------- round lifecycle ---------------- */

function startRound(seed) {
  const mother = motherForSeed(seed);
  round = createRound(mother, seed);
  guess = '';
  show('play');
  renderAll();
  startClock();
}

function startClock() {
  stopClock();
  if (shot) { renderHud(); return; } // shot scenes hold a frozen clock
  deadline = performance.now() + round.secondsLeft * 1000;
  timerId = setInterval(() => {
    round.secondsLeft = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
    renderHud();
    if (round.secondsLeft <= 0) finishRound();
  }, 200);
}

function stopClock() {
  if (timerId !== null) clearInterval(timerId);
  timerId = null;
}

function finishRound() {
  if (!round || round.over && screens.end.hidden === false) return;
  round.over = true;
  stopClock();
  renderEnd();
  show('end');
}

/* ---------------- rendering ---------------- */

function renderAll() {
  renderHud();
  renderEcho();
  renderRack();
  renderGuess();
  renderBoard();
  $('mother-word').textContent = round.mother.word;
  $('mother-note').textContent =
    `— ${round.mother.answers.length} words are hidden in these letters.`;
}

function renderHud() {
  if (!round) return;
  $('hud-time').textContent = String(round.secondsLeft);
  $('hud-time').classList.toggle('low', round.secondsLeft <= 15);
  $('hud-score').textContent = String(round.score);
  $('hud-found').textContent = `${round.found.length} / ${round.mother.answers.length}`;
  $('hud-chain').textContent = `×${round.chain}`;
}

function renderEcho() {
  const banner = $('echo-banner');
  if (!round || round.echoLetter === null) {
    banner.innerHTML = 'Find any word to light the first echo.';
    return;
  }
  banner.innerHTML =
    `Echo letter: <b>${round.echoLetter.toUpperCase()}</b> — a word starting with ` +
    `<b>${round.echoLetter.toUpperCase()}</b> scores <b>DOUBLE</b>. Chain so far: ×${round.chain}`;
}

function letterUsage() {
  const used = {};
  for (const ch of guess) used[ch] = (used[ch] || 0) + 1;
  return used;
}

function renderRack() {
  const rack = $('rack');
  rack.textContent = '';
  const used = letterUsage();
  const seen = {};
  for (const letter of round.rack) {
    const lower = letter.toLowerCase();
    seen[lower] = (seen[lower] || 0) + 1;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    if (seen[lower] <= (used[lower] || 0)) tile.classList.add('used');
    if (round.echoLetter === lower && guess.length === 0) tile.classList.add('echo');
    tile.innerHTML = `${letter}<small>${TILE_VALUES[lower] || 1}</small>`;
    tile.addEventListener('click', () => addLetter(lower));
    rack.appendChild(tile);
  }
}

function renderGuess() {
  const el = $('guess');
  el.textContent = guess.toUpperCase();
}

function renderBoard() {
  const board = $('board');
  board.textContent = '';
  const byLength = [...round.mother.answers].sort(
    (a, b) => a.length - b.length || a.localeCompare(b),
  );
  for (const word of byLength) {
    const slot = document.createElement('span');
    if (round.found.includes(word)) {
      slot.className = 'slot found';
      slot.textContent = word;
    } else {
      const hinted = round.revealed.some(
        (r) => r.length === word.length && r.first === word[0],
      );
      slot.className = hinted ? 'slot hinted' : 'slot';
      slot.textContent = hinted
        ? `${word[0]}${'·'.repeat(word.length - 1)}`
        : '·'.repeat(word.length);
    }
    board.appendChild(slot);
  }
  $('board-count').textContent =
    `— ${hiddenWords(round).length} still hiding`;
}

function setMessage(text, kind) {
  const el = $('message');
  el.textContent = text;
  el.className = `message ${kind || ''}`;
}

function renderHintLine() {
  if (!round || round.revealed.length === 0) { $('hint-line').textContent = ''; return; }
  const parts = round.revealed.map(
    (r) => `<b>${r.first.toUpperCase()}${'·'.repeat(r.length - 1)}</b> (${r.length} letters)`,
  );
  $('hint-line').innerHTML = `Hints bought: ${parts.join(' · ')}`;
}

function renderEnd() {
  $('end-score').textContent = String(round.score);
  $('end-found').textContent = `${round.found.length} / ${round.mother.answers.length}`;
  $('end-chain').textContent = `×${round.bestChain}`;
  $('end-rating').textContent = ratingFor(round);
  $('end-words').textContent = round.found.length > 0
    ? `You found: ${round.found.join(' · ')}`
    : 'No words found this time — the letters kept their secrets.';
  const missed = hiddenWords(round);
  $('end-missed').textContent = missed.length > 0
    ? `Still hidden in ${round.mother.word}: ${missed.join(' · ')}`
    : `Nothing stayed hidden — ${round.mother.word} gave up every word.`;
}

/* ---------------- input ---------------- */

function addLetter(lower) {
  if (!round || round.over) return;
  const pool = {};
  for (const ch of round.mother.word.toLowerCase()) pool[ch] = (pool[ch] || 0) + 1;
  const used = letterUsage();
  if ((used[lower] || 0) >= (pool[lower] || 0)) return;
  if (guess.length >= 7) return;
  guess += lower;
  renderGuess();
  renderRack();
}

function backspace() {
  guess = guess.slice(0, -1);
  renderGuess();
  renderRack();
}

function clearGuess() {
  guess = '';
  renderGuess();
  renderRack();
}

function doSubmit() {
  if (!round || round.over) return;
  const result = submitGuess(round, guess);
  if (result.kind === 'found' || result.kind === 'echo' || result.kind === 'jackpot') {
    if (result.kind === 'jackpot') {
      setMessage(`JACKPOT! ${result.word.toUpperCase()} — the mother word itself! +${result.points}`, 'echo');
    } else if (result.kind === 'echo') {
      setMessage(`ECHO! ${result.word.toUpperCase()} starts with the echo letter — +${result.points} (chain ×${result.chain})`, 'echo');
    } else {
      setMessage(`${result.word.toUpperCase()} — +${result.points}. Its echo letter is ${result.echoLetter.toUpperCase()}.`, 'good');
    }
    clearGuess();
  } else {
    const el = $('guess');
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    const notes = {
      short: 'Words are at least 3 letters.',
      unspellable: `"${result.word.toUpperCase()}" needs letters the mother does not hold.`,
      unknown: `"${result.word.toUpperCase()}" is not hidden in this mother word.`,
      already: `"${result.word.toUpperCase()}" — already found.`,
      over: 'The round is over.',
    };
    setMessage(notes[result.kind] || '', 'bad');
    if (result.kind === 'already') clearGuess();
  }
  renderAll();
  renderHintLine();
  if (round.over) finishRound();
}

function doShuffle() {
  if (!round || round.over) return;
  const rng = rngFromSeed((round.seed + round.found.length + 1) * 31 + guess.length + 7);
  round.rack = shuffledLetters(round.mother.word, rng);
  renderRack();
}

function doHint() {
  if (!round || round.over) return;
  const pattern = buyHint(round);
  if (pattern === null) {
    setMessage('No more hint patterns to reveal.', 'bad');
  } else {
    setMessage(`Hint (−${HINT_COST}): a hidden word starts with ${pattern.first.toUpperCase()} and runs ${pattern.length} letters.`, '');
  }
  renderAll();
  renderHintLine();
}

/* ---------------- wiring ---------------- */

$('btn-start').addEventListener('click', () => { nextSeed = baseSeed; startRound(nextSeed); });
$('btn-again').addEventListener('click', () => { nextSeed += 1; startRound(nextSeed); });
$('btn-submit').addEventListener('click', doSubmit);
$('btn-clear').addEventListener('click', clearGuess);
$('btn-shuffle').addEventListener('click', doShuffle);
$('btn-hint').addEventListener('click', doHint);
$('btn-finish').addEventListener('click', finishRound);

document.addEventListener('keydown', (event) => {
  if (screens.play.hidden) {
    if (event.key === 'Enter' && !screens.start.hidden) { nextSeed = baseSeed; startRound(nextSeed); }
    else if (event.key === 'Enter' && !screens.end.hidden) { nextSeed += 1; startRound(nextSeed); }
    return;
  }
  if (event.key === 'Enter') { event.preventDefault(); doSubmit(); }
  else if (event.key === 'Backspace') { event.preventDefault(); backspace(); }
  else if (event.key === 'Escape') clearGuess();
  else if (/^[a-zA-Z]$/.test(event.key)) addLetter(event.key.toLowerCase());
});

/* ---------------- shot scenes ---------------- */

/** Play the real rules forward: prefer an echo word, else the shortest hidden one. */
function autoPlay(roundState, maxFinds) {
  for (let n = 0; n < maxFinds; n += 1) {
    const hidden = hiddenWords(roundState);
    if (hidden.length === 0) break;
    const echoPick = roundState.echoLetter === null
      ? null
      : hidden.find((w) => w[0] === roundState.echoLetter);
    const pick = echoPick || [...hidden].sort((a, b) => a.length - b.length || a.localeCompare(b))[0];
    submitGuess(roundState, pick);
  }
}

function stageShot() {
  if (shot === 'play' || shot === 'end') {
    const mother = motherForSeed(baseSeed);
    round = createRound(mother, baseSeed);
    show('play');
    if (shot === 'play') {
      autoPlay(round, 6);
      buyHint(round);
      const hidden = hiddenWords(round);
      const next = hidden.find((w) => round.echoLetter !== null && w[0] === round.echoLetter) || hidden[0];
      guess = next ? next.slice(0, 3) : '';
      round.secondsLeft = 57;
      renderAll();
      renderHintLine();
      setMessage(
        round.chain > 0
          ? `Echo chain running at ×${round.chain} — the gold letter doubles the next word that starts with it.`
          : 'Six words found — the board fills in as you play.',
        'echo',
      );
    } else {
      autoPlay(round, Math.ceil(mother.answers.length * 0.6));
      round.secondsLeft = 0;
      round.over = true;
      renderEnd();
      show('end');
    }
    return;
  }
  show('start');
}

stageShot();
