// LETTER ECHO — the hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ beside this file: plain
// files a desktop browser opens offline, no build step, no network.
// This program hands it in the way the bounty asks: it copies game/ and
// screenshots/ from beside this file into the output directory and
// writes dossier.json there with buildDossier from the vendored
// vendor/makefun-game.ts, under the gate's own caps. The gate rebuilds
// the dossier with the same library and compares the two byte for byte,
// so the caps below mirror the ones the starter kit ships with.
//
// In the grader the output directory is /output; outside it,
// MAKEFUN_OUTPUT_DIR stands in for it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps: at most 4 screenshots of at most 256 KiB each, at
// most 993 files and directories in game/ and 48 MiB of game files in
// all, no path under game/ longer than 1,000 bytes, and the dossier's
// text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output from the entrant, so this line is
  // for the local run above: it names the cap or rule the entry broke,
  // and the exit code marks the hand-in as failed.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
