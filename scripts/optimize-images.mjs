#!/usr/bin/env node
/**
 * Image optimizer for the SÚBITO site.
 *
 * For every raster asset actually referenced by the app it:
 *   1) backs up the pristine original once  → .image-originals/  (deterministic re-runs)
 *   2) re-encodes the original in its own format (lighter fallback, same filename)
 *   3) emits a modern .webp next to it (primary source via <picture>/image-set)
 *
 * Serving stays byte-compatible: <img> tags are wrapped in <picture> by
 * generate.mjs, and the big CSS backgrounds use image-set() — both with the
 * original jpg/png as fallback, so nothing breaks on older browsers.
 *
 * Usage (from subito-next/):  node scripts/optimize-images.mjs [--avif]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const BACKUP = path.join(ROOT, '.image-originals');
const WITH_AVIF = process.argv.includes('--avif');

// --- discover which /assets/* files the app actually references ---
function scanRefs() {
  const roots = [path.join(ROOT, 'src/legacy'), path.join(ROOT, 'src/components'), path.join(ROOT, 'public/shared')];
  const files = [];
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    for (const f of fs.readdirSync(r)) files.push(path.join(r, f));
  }
  const set = new Set();
  const re = /\/assets\/[A-Za-z0-9._/-]+\.(?:jpe?g|png)/gi;
  for (const f of files) {
    if (!fs.statSync(f).isFile()) continue;
    const txt = fs.readFileSync(f, 'utf8');
    for (const m of txt.match(re) || []) set.add(m);
  }
  return [...set].sort();
}

const kb = (n) => (n / 1024).toFixed(1).padStart(7) + ' KB';
const used = scanRefs();

let totOrig = 0,
  totFallback = 0,
  totWebp = 0;
const rows = [];

for (const ref of used) {
  const rel = ref.replace(/^\//, ''); // assets/xxx.jpg
  const servePath = path.join(PUBLIC, rel);
  if (!fs.existsSync(servePath)) {
    console.warn(`! missing: ${ref}`);
    continue;
  }
  const backupPath = path.join(BACKUP, rel);
  // 1) back up pristine original once
  if (!fs.existsSync(backupPath)) {
    fs.mkdirSync(path.dirname(backupPath), { recursive: true });
    fs.copyFileSync(servePath, backupPath);
  }
  const ext = path.extname(rel).toLowerCase();
  const src = sharp(backupPath, { failOn: 'none' });
  const origSize = fs.statSync(backupPath).size;

  // 2) re-encode fallback in the same format (from pristine source)
  let fallbackBuf;
  if (ext === '.png') {
    fallbackBuf = await src.clone().png({ compressionLevel: 9, effort: 10 }).toBuffer(); // lossless
  } else {
    fallbackBuf = await src.clone().jpeg({ quality: 80, mozjpeg: true, progressive: true }).toBuffer();
  }
  // only overwrite if we actually saved bytes
  if (fallbackBuf.length < origSize) fs.writeFileSync(servePath, fallbackBuf);
  const fallbackSize = fs.statSync(servePath).size;

  // 3) webp (and optional avif) from pristine source
  const webpPath = servePath.replace(/\.(jpe?g|png)$/i, '.webp');
  const webpBuf = await src.clone().webp({ quality: 74, effort: 6 }).toBuffer();
  fs.writeFileSync(webpPath, webpBuf);
  if (WITH_AVIF) {
    const avifBuf = await src.clone().avif({ quality: 50, effort: 4 }).toBuffer();
    fs.writeFileSync(servePath.replace(/\.(jpe?g|png)$/i, '.avif'), avifBuf);
  }

  totOrig += origSize;
  totFallback += fallbackSize;
  totWebp += webpBuf.length;
  rows.push([rel, origSize, fallbackSize, webpBuf.length]);
}

rows.sort((a, b) => b[1] - a[1]);
console.log('file'.padEnd(34), 'orig'.padStart(10), 'fallback'.padStart(11), 'webp'.padStart(10));
for (const [f, o, fb, w] of rows) {
  console.log(f.padEnd(34), kb(o), kb(fb), kb(w));
}
console.log('-'.repeat(70));
console.log(
  `TOTAL (${rows.length} files):  orig ${(totOrig / 1024 / 1024).toFixed(2)}MB` +
    `  →  fallback ${(totFallback / 1024 / 1024).toFixed(2)}MB` +
    `  |  webp ${(totWebp / 1024 / 1024).toFixed(2)}MB` +
    `  (${Math.round((1 - totWebp / totOrig) * 100)}% smaller in modern browsers)`
);
