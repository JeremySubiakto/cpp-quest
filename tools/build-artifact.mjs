// Builds the private-link (claude.ai artifact) version of index.html: the artifact service wraps the page in its
// own <!doctype>, <html>, <head> and <body>, so this keeps only what goes inside them. Everything else (app.js,
// app.css, content, engine) is published as-is from the site folder, with the .gz compiler files renamed .gz.wasm.
// Usage: node tools/build-artifact.mjs   (from cpp-lab/site) -> dist/artifact/index.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(site, 'index.html'), 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/i)[1]
  .replace(/<meta charset[^>]*>\s*/i, '')
  .replace(/<meta name="viewport"[^>]*>\s*/i, '');
const body = html.match(/<body>([\s\S]*?)<\/body>/i)[1];
const out = `${head.trim()}\n${body.trim()}\n`;
mkdirSync(join(site, 'dist', 'artifact'), { recursive: true });
writeFileSync(join(site, 'dist', 'artifact', 'index.html'), out);
if (!/^<title>/.test(out.trim().replace(/^<meta[^>]*>\s*/, ''))) console.warn('note: <title> is not first; the artifact title is read from the first 8 KB, which is fine');
console.log(`dist/artifact/index.html: ${out.length} bytes`);
