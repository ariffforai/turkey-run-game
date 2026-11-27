// Gobble's Great Escape — the entry program (Node 22, standard library
// only). It hands the game in: it copies game/ and screenshots/ from beside
// this file into /output and writes /output/dossier.json, the summary the
// judge reads, using the vendored make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program runs twice in the grader and both runs must write the same
// bytes, so it copies and writes deterministically and nothing else.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate refuses an entry with the wrong screenshot count or an
// oversized screenshot, so check the hand-in before writing the dossier
// and fail loudly here instead of at grading time.
const screenshotDir = join(here, 'screenshots');
const screenshotNames = existsSync(screenshotDir)
  ? readdirSync(screenshotDir).filter((name) => !name.startsWith('.')).sort()
  : [];
if (screenshotNames.length < 3 || screenshotNames.length > 4) {
  throw new Error(`need 3 or 4 screenshots, found ${screenshotNames.length}`);
}
for (const name of screenshotNames) {
  const size = statSync(join(screenshotDir, name)).size;
  if (size > 262144) throw new Error(`screenshot ${name} is ${size} bytes, over the 256 KiB cap`);
}
if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('game/index.html is missing');
}

// Start from a clean output directory so a stale file from an earlier run
// can never leak into this entry. Clear the directory's CONTENTS only and
// never remove the directory itself: in the grader /output is a mounted
// volume, and removing the mount point fails with EBUSY (exit 1).
if (!existsSync(out)) mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) {
  rmSync(join(out, name), { recursive: true, force: true });
}
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files in game/ or
// 48 MiB of game files in all, or a path under game/ over 1000 bytes).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

console.log(`Gobble's Great Escape handed in to ${out}`);
