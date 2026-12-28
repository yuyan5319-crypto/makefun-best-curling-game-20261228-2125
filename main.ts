// Frostfern Curling hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the kit's vendored buildDossier, byte for byte as the gate rebuilds it.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

// Fail loudly here rather than in the gate if the hand-in is incomplete:
// the page must exist and the maker must have left 3 or 4 screenshots.
if (!existsSync(join(outputDir, 'game', 'index.html'))) {
  console.error('frostfern: game/index.html missing from the hand-in');
  process.exit(1);
}
const shots = readdirSync(join(outputDir, 'screenshots')).filter((n) => !n.startsWith('.'));
if (shots.length < 3 || shots.length > 4) {
  console.error(`frostfern: expected 3 or 4 screenshots, found ${shots.length}`);
  process.exit(1);
}
console.log(`frostfern: handing in game/ with ${shots.length} screenshots (${shots.sort().join(', ')})`);

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`frostfern: wrote dossier.json (${dossier.length} bytes) to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`frostfern: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
