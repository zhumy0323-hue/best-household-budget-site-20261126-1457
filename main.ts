// Hearth & Ledger — the entry program for the "Make the best household
// budget site" competition (Node 22, standard library only).
//
// The site itself is plain static files in app/ beside this file: an
// index.html the browser opens directly, its CSS and its JavaScript, with
// the household's demo figures in data.js. Nothing it loads comes from the
// network, and there is no build step.
//
// This program hands the site in. It copies app/ and screenshots/ into the
// output directory and writes dossier.json there, using the vendored make.fun
// library — vendor/makefun-frontend.ts is copied from the kit unchanged, and
// the scorer requires dossier.json to be byte for byte what that library
// writes, so this file does not second-guess its output. Run it from the
// repository root, where app/ and screenshots/ live beside it.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader's container MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });

mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the rest refuse an entry the scorer would refuse — more than 4
// screenshots or one over 256 KiB, more than 993 files and directories in
// app/, or more than 16 MiB of app files (app/ counts beside /output's own
// 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`Hearth & Ledger handed in to ${out}`);
