// TRENCHBOUND — The Drowned Deck: hand-in program (Node 22, stdlib only).
// Copies game/ and screenshots/ beside this file into the output directory and
// writes dossier.json with the vendored make.fun library, so the judge reads
// exactly the screenshots and source outline of the game in this repository.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Guard: refuse to hand in a trench with no cover screenshot — the judge's
// first criterion reads the screenshots, so an empty folder must fail loudly
// here rather than silently in the grader.
import { readdirSync } from 'node:fs';
const shotsDir = join(here, 'screenshots');
const shotCount = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((n) => /\.(png|jpe?g)$/i.test(n)).length
  : 0;
if (shotCount < 3 || shotCount > 4) {
  console.error('TRENCHBOUND: screenshots/ must hold 3 or 4 images, found ' + shotCount);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('TRENCHBOUND — The Drowned Deck: dossier written to', join(out, 'dossier.json'),
  'with', shotCount, 'screenshots (cover first by name)');
