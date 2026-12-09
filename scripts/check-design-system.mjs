#!/usr/bin/env node
/* global process, console */
// Design system guard for the Inovix ATS frontend.
// Fails (exit 1) when the source breaks the system's token rule:
//   - index.css: raw colours (#hex, rgb(), hsl(), oklch()) or px values
//     outside the :root token blocks and @media queries
//   - .tsx/.ts: inline style={{ }} props, raw colours, or emoji icons
// Run: npm run check:design
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const problems = [];

const COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\(/;
const PX = /(?<![\w-])\d*\.?\d+px\b/;
const EMOJI = /\p{Extended_Pictographic}/u;
const CHECKMARKS = /[✓✔✕✖✗✘]/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function checkCss(file) {
  const lines = readFileSync(file, 'utf8').split('\n');
  let depth = 0;
  let inToken = false;
  let tokenDepth = 0;
  let inComment = false;
  lines.forEach((raw, i) => {
    let line = raw;
    // strip comments
    if (inComment) {
      const end = line.indexOf('*/');
      if (end === -1) return;
      line = line.slice(end + 2);
      inComment = false;
    }
    line = line.replace(/\/\*.*?\*\//g, '');
    const start = line.indexOf('/*');
    if (start !== -1) {
      line = line.slice(0, start);
      inComment = true;
    }
    const trimmed = line.trim();
    const isMedia = trimmed.startsWith('@media') || trimmed.startsWith('@supports');
    const opensToken = /^:root\b/.test(trimmed) || (inToken === false && /^:root(\[|,|\s|\{)/.test(trimmed));
    if (!inToken && opensToken) {
      inToken = true;
      tokenDepth = depth;
    }
    const isTokenDecl = /^--[\w-]+\s*:/.test(trimmed);
    if (!inToken && !isMedia && !isTokenDecl) {
      if (COLOR.test(line)) problems.push(`${relative(root, file)}:${i + 1} raw colour: ${raw.trim()}`);
      if (PX.test(line)) problems.push(`${relative(root, file)}:${i + 1} raw px value: ${raw.trim()}`);
    }
    for (const ch of line) {
      if (ch === '{') depth++;
      if (ch === '}') {
        depth--;
        if (inToken && depth === tokenDepth) inToken = false;
      }
    }
  });
}

function checkTs(file) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((raw, i) => {
    const code = raw.replace(/\/\/.*$/, '');
    const where = `${relative(root, file)}:${i + 1}`;
    if (/\bstyle=\{/.test(code)) problems.push(`${where} inline style prop: ${raw.trim()}`);
    if (COLOR.test(code)) problems.push(`${where} raw colour: ${raw.trim()}`);
    if (EMOJI.test(code) || CHECKMARKS.test(code)) problems.push(`${where} emoji used as an icon (use lucide-react): ${raw.trim()}`);
    if (/<svg\b/.test(code)) problems.push(`${where} hand-made SVG (use lucide-react): ${raw.trim()}`);
  });
}

for (const file of walk(join(root, 'src'))) {
  if (file.endsWith('.css')) checkCss(file);
  else if (/\.(tsx?|jsx?)$/.test(file)) checkTs(file);
}

if (problems.length) {
  console.error(`Design system check failed (${problems.length} issue${problems.length === 1 ? '' : 's'}):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log('Design system check passed: no raw colours, raw px, inline styles, emoji or hand-made SVGs outside the token blocks.');
