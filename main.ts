// The World in One Day — Friday 4 December 2026 (make.fun: news-image-20261204)
//
// This entry's picture is the entry.png that sits beside this file in the repository:
// a drawn broadsheet summing up the world's news of Friday 4 December 2026 — 25 dated,
// sourced stories in 13 drawn scenes, a numbered world map, a 12-story brief column and a
// date-check strip. The program's whole job is to deliver those exact bytes to the grader:
// it copies entry.png to /output/entry.png and then re-reads the copy to confirm it is a
// whole PNG inside the gate's limits (at most 1 MiB, at most 1024x1024 pixels).
//
// Run it outside the grader's container with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The verification report goes to stderr, so stdout stays clean for the harness.

import { copyFileSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';

const source = new URL('./entry.png', import.meta.url);
const target = join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png');

copyFileSync(source, target);

// Confirm the delivered bytes: PNG signature, IHDR dimensions, and the size cap.
const bytes = statSync(target).size;
const fd = openSync(target, 'r');
const head = Buffer.alloc(24);
readSync(fd, head, 0, 24, 0);
closeSync(fd);

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = PNG_MAGIC.every((v, i) => head[i] === v) && head.toString('ascii', 12, 16) === 'IHDR';
if (!isPng) {
  console.error('entry.png: not a PNG (bad signature or missing IHDR)');
} else {
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (bytes > 1_048_576) console.error(`entry.png: ${bytes} bytes, over the 1 MiB gate cap`);
  if (width > 1024 || height > 1024) console.error(`entry.png: ${width}x${height}, over the 1024x1024 gate cap`);
  if (bytes <= 1_048_576 && width <= 1024 && height <= 1024) {
    console.error(`entry.png: delivered ${bytes} bytes, ${width}x${height} — within the gate`);
  }
}
