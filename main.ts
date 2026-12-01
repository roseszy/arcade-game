// main.ts — the entrypoint: copies game/ and screenshots/ from this repository
// into the output directory and writes /output/dossier.json with buildDossier
// from vendor/makefun-game.ts. Standard library only; deterministic, so two
// runs write byte-identical output.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  const names = readdirSync(srcDir).sort();
  for (const name of names) {
    const src = join(srcDir, name);
    const dest = join(destDir, name);
    const st = statSync(src);
    if (st.isDirectory()) {
      copyTree(src, dest);
    } else if (st.isFile()) {
      cpSync(src, dest);
    }
  }
}

function main(): void {
  const repoRoot = new URL('.', import.meta.url).pathname;
  if (existsSync(OUT)) {
    for (const name of readdirSync(OUT)) {
      rmSync(join(OUT, name), { recursive: true, force: true });
    }
  }
  mkdirSync(OUT, { recursive: true });
  copyTree(join(repoRoot, 'game'), join(OUT, 'game'));
  copyTree(join(repoRoot, 'screenshots'), join(OUT, 'screenshots'));
  const dossier = buildDossier(OUT, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(OUT, 'dossier.json'), dossier);
}

main();
