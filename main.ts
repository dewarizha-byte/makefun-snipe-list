// SNIPE LIST — hand-in program (Node 22, standard library only).
//
// The entry itself is the app/ folder next to this file: a static deal-finder
// site a browser opens directly at app/index.html. It is plain ES modules plus
// CSS with no build step, its deal data lives in app/data/deals.js, and nothing
// it runs, styles or displays is fetched from the network — system fonts and
// inline SVG only. Every deal links out to its store page with a normal <a>.
//
// What this file does is hand the entry in. It first checks the hand-in rules
// itself (app/index.html present; 3-4 screenshots, each at most 256 KiB, long
// side at most 1280 px, short side at least 360 px — measured by parsing the
// JPEG/PNG headers directly, no image library), then copies app/ and
// screenshots/ into the output directory and writes dossier.json there — the
// summary the scorer reads — using buildDossier from vendor/makefun-frontend.ts.
// That vendored file must stay byte for byte as delivered: the scorer rebuilds
// the dossier with its own copy and requires an exact match.
//
// Run locally:  node serve.ts  →  http://localhost:8080
// Hand in:      MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// ---- image header parsing --------------------------------------------------
// Returns {w, h} for a JPEG (scanned Start-Of-Frame segment) or PNG (IHDR).

function imageSize(file) {
  const b = readFileSync(file);
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      const isSOF = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSOF) return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8] };
      i += 2 + ((b[i + 2] << 8) | b[i + 3]);
    }
    throw new Error(`${file}: unreadable JPEG header`);
  }
  if (b[0] === 0x89 && b[1] === 0x50) {
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  }
  throw new Error(`${file}: not a JPEG or PNG`);
}

// ---- hand-in guard ---------------------------------------------------------

function guard() {
  if (!existsSync(join(here, 'app', 'index.html'))) {
    throw new Error('hand-in guard: app/index.html is missing');
  }
  const dir = join(here, 'screenshots');
  const files = readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort();
  if (files.length < 3 || files.length > 4) {
    throw new Error(`hand-in guard: expected 3-4 screenshots, found ${files.length}`);
  }
  for (const f of files) {
    const path = join(dir, f);
    const bytes = statSync(path).size;
    if (bytes > 256 * 1024) throw new Error(`hand-in guard: ${f} is ${bytes} bytes (cap 256 KiB)`);
    const { w, h } = imageSize(path);
    const long = Math.max(w, h);
    const short = Math.min(w, h);
    if (long > 1280) throw new Error(`hand-in guard: ${f} is ${w}x${h} (long side cap 1280)`);
    if (short < 360) throw new Error(`hand-in guard: ${f} is ${w}x${h} (short side floor 360)`);
    console.log(`guard ok: ${f} ${w}x${h} ${(bytes / 1024).toFixed(0)} KiB`);
  }
}

guard();

// ---- copy and dossier ------------------------------------------------------

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Caps the scorer itself enforces: at most 4 screenshots of 256 KiB each, and
// an app/ tree under 993 entries and 16 MiB. Anything over would be refused.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
console.log(`handed in to ${out}`);
