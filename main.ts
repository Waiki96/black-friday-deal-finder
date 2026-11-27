// Bargain Radar — the hand-in program (Node 22, standard library only).
// The site is the plain static files in app/ next to this file: open
// app/index.html in a browser and it works, with no build step and no
// network. This program copies app/ and screenshots/ into the output
// directory and writes dossier.json there, the summary the judge reads
// (the screenshots, the first load's files and bytes, and the source),
// using the vendored make.fun library. vendor/makefun-frontend.ts is the
// kit's copy, unchanged: the scorer rebuilds the dossier with its own
// copy and compares the two byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(root, "app"), join(outDir, "app"), { recursive: true });

const shotsDir = join(outDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), shotsDir, { recursive: true });
}

// The gate's caps, as the kit states them: at most 4 screenshots, each at
// most 256 KiB; at most 993 files and directories in app/ and 16 MiB of
// app files in all; the dossier's text at most 160 KiB.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
