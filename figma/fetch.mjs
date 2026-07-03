#!/usr/bin/env node
/**
 * Figma cache/condenser — pulls design data from the Figma REST API ONCE,
 * stores the heavy raw JSON on disk (never in the model's context), and emits
 * a tiny "simplified" tree + a text outline that are cheap to read.
 *
 * Why: reading design context straight from an MCP dumps 100k–300k-token JSON
 * into the conversation on every call. Here the raw JSON stays in a file; the
 * model only ever reads the condensed views it actually needs. Same idea as the
 * Framelink MCP, but fully local, cached, and headless (just needs a token).
 *
 * Token: create a Figma personal access token (Figma → Settings → Security →
 * Personal access tokens, scope "File content: read") and either:
 *   - put it in  subito-next/figma/.token   (gitignored), or
 *   - export FIGMA_TOKEN=...
 *
 * Usage (from subito-next/):
 *   node figma/fetch.mjs pages                 # list top-level pages (cheap)
 *   node figma/fetch.mjs file [depth]          # whole file (default depth 4)
 *   node figma/fetch.mjs node <id> [depth]     # one frame/node subtree
 *   node figma/fetch.mjs image <id> [id...]    # render nodes to PNG @2x
 * Node ids may be written 0-1 or 0:1 (both accepted).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const CACHE = path.join(ROOT, 'cache');
const DIRS = {
  raw: path.join(CACHE, 'raw'),
  simplified: path.join(CACHE, 'simplified'),
  outline: path.join(CACHE, 'outline'),
  images: path.join(CACHE, 'images'),
};
for (const d of Object.values(DIRS)) fs.mkdirSync(d, { recursive: true });

const FILE_KEY = process.env.FIGMA_FILE_KEY || 'EDkJ3gRygFK9YczwBa7RFQ';

function token() {
  if (process.env.FIGMA_TOKEN) return process.env.FIGMA_TOKEN.trim();
  const f = path.join(ROOT, '.token');
  if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8').trim();
  console.error(
    'No Figma token. Put it in subito-next/figma/.token or set FIGMA_TOKEN=...\n' +
      'Get one at Figma → Settings → Security → Personal access tokens (File content: read).'
  );
  process.exit(1);
}

const normId = (id) => id.replace(/-/g, ':');

async function api(url) {
  const res = await fetch(url, { headers: { 'X-Figma-Token': token() } });
  if (!res.ok) {
    console.error(`Figma API ${res.status} ${res.statusText} for ${url}`);
    console.error(await res.text());
    process.exit(1);
  }
  return res.json();
}

// ---- condenser -------------------------------------------------------------
const hex = (c) =>
  '#' + ['r', 'g', 'b'].map((k) => Math.round((c[k] ?? 0) * 255).toString(16).padStart(2, '0')).join('');

function solidFill(fills) {
  if (!Array.isArray(fills)) return;
  const s = fills.find((f) => f.type === 'SOLID' && f.visible !== false);
  if (!s) {
    const g = fills.find((f) => /GRADIENT/.test(f.type || '') && f.visible !== false);
    return g ? g.type.toLowerCase() : undefined;
  }
  const a = s.opacity ?? 1;
  return hex(s.color) + (a < 1 ? ` @${a.toFixed(2)}` : '');
}

function simplify(n) {
  const o = { id: n.id, name: n.name, type: n.type };
  const b = n.absoluteBoundingBox;
  if (b) o.box = [Math.round(b.width), Math.round(b.height)];
  if (typeof n.characters === 'string') o.text = n.characters;
  if (n.style) {
    const s = n.style;
    o.font = `${s.fontFamily || ''} ${s.fontWeight || ''}/${Math.round(s.fontSize || 0)}`.trim();
    if (s.textAlignHorizontal && s.textAlignHorizontal !== 'LEFT') o.align = s.textAlignHorizontal;
  }
  const fill = solidFill(n.fills);
  if (fill) o.fill = fill;
  if (n.cornerRadius) o.radius = n.cornerRadius;
  if (n.layoutMode && n.layoutMode !== 'NONE') {
    o.layout = n.layoutMode + (n.itemSpacing ? ` gap${n.itemSpacing}` : '');
    if (n.paddingLeft || n.paddingTop) o.pad = [n.paddingTop || 0, n.paddingRight || 0, n.paddingBottom || 0, n.paddingLeft || 0];
  }
  if (Array.isArray(n.children) && n.children.length) o.children = n.children.map(simplify);
  return o;
}

function outline(n, depth = 0) {
  const pad = '  '.repeat(depth);
  const size = n.box ? ` [${n.box[0]}x${n.box[1]}]` : '';
  const txt = n.text ? `  "${n.text.replace(/\s+/g, ' ').slice(0, 60)}"` : '';
  const fill = n.fill ? `  ${n.fill}` : '';
  let s = `${pad}${n.type} · ${n.name}${size}${fill}${txt}  (${n.id})\n`;
  for (const c of n.children || []) s += outline(c, depth + 1);
  return s;
}

function persist(label, rawObj, nodes) {
  const safe = label.replace(/[^a-z0-9_-]/gi, '_');
  fs.writeFileSync(path.join(DIRS.raw, `${safe}.json`), JSON.stringify(rawObj));
  const simp = nodes.map(simplify);
  fs.writeFileSync(path.join(DIRS.simplified, `${safe}.json`), JSON.stringify(simp, null, 1));
  fs.writeFileSync(path.join(DIRS.outline, `${safe}.txt`), simp.map((n) => outline(n)).join('\n'));
  const rawKB = (fs.statSync(path.join(DIRS.raw, `${safe}.json`)).size / 1024) | 0;
  const simKB = (fs.statSync(path.join(DIRS.simplified, `${safe}.json`)).size / 1024) | 0;
  console.log(`✓ ${safe}: raw ${rawKB}KB (on disk) → simplified ${simKB}KB, outline written`);
  console.log(`  read:  figma/cache/outline/${safe}.txt   or   figma/cache/simplified/${safe}.json`);
}

// ---- commands --------------------------------------------------------------
const [cmd, ...args] = process.argv.slice(2);

if (cmd === 'pages') {
  const data = await api(`https://api.figma.com/v1/files/${FILE_KEY}?depth=1`);
  const pages = (data.document.children || []).map((p) => ({ id: p.id, name: p.name }));
  fs.writeFileSync(path.join(CACHE, 'pages.json'), JSON.stringify(pages, null, 2));
  console.log(`File: ${data.name}\nPages (${pages.length}):`);
  for (const p of pages) console.log(`  ${p.id}\t${p.name}`);
} else if (cmd === 'file') {
  const depth = args[0] || 4;
  const data = await api(`https://api.figma.com/v1/files/${FILE_KEY}?depth=${depth}`);
  persist(`file_d${depth}`, data, data.document.children || [data.document]);
} else if (cmd === 'node') {
  const id = normId(args[0] || '');
  const depth = args[1] || 6;
  if (!id) { console.error('usage: node figma/fetch.mjs node <id> [depth]'); process.exit(1); }
  const data = await api(`https://api.figma.com/v1/files/${FILE_KEY}/nodes?ids=${encodeURIComponent(id)}&depth=${depth}`);
  const nodes = Object.values(data.nodes).map((n) => n.document);
  persist(`node_${id}`, data, nodes);
} else if (cmd === 'image') {
  const ids = args.map(normId);
  if (!ids.length) { console.error('usage: node figma/fetch.mjs image <id> [id...]'); process.exit(1); }
  const data = await api(
    `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(ids.join(','))}&format=png&scale=2`
  );
  for (const [id, url] of Object.entries(data.images)) {
    if (!url) { console.log(`· ${id}: no render`); continue; }
    const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
    const out = path.join(DIRS.images, `${id.replace(/[:;]/g, '_')}.png`);
    fs.writeFileSync(out, buf);
    console.log(`✓ image ${id} → figma/cache/images/${path.basename(out)} (${(buf.length / 1024) | 0}KB)`);
  }
} else {
  console.log('commands: pages | file [depth] | node <id> [depth] | image <id> [id...]');
}
