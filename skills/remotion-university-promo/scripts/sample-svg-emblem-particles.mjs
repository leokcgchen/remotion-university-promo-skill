#!/usr/bin/env node
/**
 * Official SVG Emblem Particle Coordinate Sampler
 *
 * Parses vector <path d="..."> elements from ANY official university SVG emblem and resamples
 * evenly-spaced particle targets in normalized [-1, 1] x [-1, 1] space for Remotion particle-morph effects.
 *
 * Usage:
 *   node scripts/sample-svg-emblem-particles.mjs \
 *     --svg public/assets/selected/emblem.svg \
 *     --out src/data/emblemPoints.ts \
 *     --count 280 \
 *     --preview temp/emblem_preview.svg
 */
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      args[k] = v;
    }
  }
  return args;
}

const args = parseArgs(process.argv);
const SVG_PATH = path.resolve(args.svg || 'public/assets/selected/emblem.svg');
const OUT_TS = path.resolve(args.out || 'src/data/emblemPoints.ts');
const TOTAL_COUNT = Number(args.count ?? 280);
const PREVIEW_SVG = args.preview ? path.resolve(args.preview) : null;

if (!fs.existsSync(SVG_PATH)) {
  console.error(`SVG file not found: ${SVG_PATH}`);
  process.exit(1);
}

const svg = fs.readFileSync(SVG_PATH, 'utf8');

// Extract all <path ... d="..." /> entries
const pathMatches = [...svg.matchAll(/<path\b[^>]*\bd="([^"]+)"[^>]*>/g)];
if (pathMatches.length === 0) {
  console.error('No <path d="..."> elements found in SVG.');
  process.exit(1);
}

// Flattened polyline parser supporting M,m,L,l,H,h,V,v,C,c,Q,q,Z,z
function parsePathToPolylines(d) {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g) || [];
  let i = 0;
  let cmd = '';
  let cx = 0, cy = 0, sx = 0, sy = 0;
  const polys = [];
  let cur = [];

  const num = () => parseFloat(tokens[i++]);
  const isNum = () => i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i]);
  const pushPt = (x, y) => cur.push([x, y]);

  function cubic(x0, y0, x1, y1, x2, y2, x3, y3, steps = 12) {
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, u = 1 - t;
      pushPt(
        u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
        u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3
      );
    }
  }

  function quad(x0, y0, x1, y1, x2, y2, steps = 10) {
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, u = 1 - t;
      pushPt(u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2);
    }
  }

  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) cmd = tokens[i++];
    switch (cmd) {
      case 'M':
        if (cur.length > 1) polys.push(cur);
        cx = num(); cy = num(); sx = cx; sy = cy; cur = [[cx, cy]]; cmd = 'L'; break;
      case 'm':
        if (cur.length > 1) polys.push(cur);
        cx += num(); cy += num(); sx = cx; sy = cy; cur = [[cx, cy]]; cmd = 'l'; break;
      case 'L': while (isNum()) { cx = num(); cy = num(); pushPt(cx, cy); } break;
      case 'l': while (isNum()) { cx += num(); cy += num(); pushPt(cx, cy); } break;
      case 'H': while (isNum()) { cx = num(); pushPt(cx, cy); } break;
      case 'h': while (isNum()) { cx += num(); pushPt(cx, cy); } break;
      case 'V': while (isNum()) { cy = num(); pushPt(cx, cy); } break;
      case 'v': while (isNum()) { cy += num(); pushPt(cx, cy); } break;
      case 'C':
        while (isNum()) {
          const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x3 = num(), y3 = num();
          cubic(cx, cy, x1, y1, x2, y2, x3, y3); cx = x3; cy = y3;
        }
        break;
      case 'c':
        while (isNum()) {
          const x1 = cx + num(), y1 = cy + num(), x2 = cx + num(), y2 = cy + num(), x3 = cx + num(), y3 = cy + num();
          cubic(cx, cy, x1, y1, x2, y2, x3, y3); cx = x3; cy = y3;
        }
        break;
      case 'Q':
        while (isNum()) {
          const x1 = num(), y1 = num(), x2 = num(), y2 = num();
          quad(cx, cy, x1, y1, x2, y2); cx = x2; cy = y2;
        }
        break;
      case 'q':
        while (isNum()) {
          const x1 = cx + num(), y1 = cy + num(), x2 = cx + num(), y2 = cy + num();
          quad(cx, cy, x1, y1, x2, y2); cx = x2; cy = y2;
        }
        break;
      case 'Z':
      case 'z':
        pushPt(sx, sy); cx = sx; cy = sy;
        if (cur.length > 1) polys.push(cur);
        cur = []; break;
      default:
        i++; break;
    }
  }
  if (cur.length > 1) polys.push(cur);
  return polys;
}

const allPolys = [];
for (const m of pathMatches) {
  allPolys.push(...parsePathToPolylines(m[1]));
}

// Compute bounding box automatically so ANY SVG emblem normalizes cleanly into [-1, 1]
let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
const segs = [];
let totalLen = 0;

for (const poly of allPolys) {
  for (let k = 0; k < poly.length; k++) {
    const [x, y] = poly[k];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (k < poly.length - 1) {
      const [x1, y1] = poly[k + 1];
      const len = Math.hypot(x1 - x, y1 - y);
      if (len > 1e-4) {
        segs.push({ x0: x, y0: y, x1, y1, len, acc: totalLen });
        totalLen += len;
      }
    }
  }
}

const cx = (minX + maxX) / 2;
const cy = (minY + maxY) / 2;
const radius = Math.max(maxX - minX, maxY - minY) / 2 || 1;

const points = [];
for (let n = 0; n < TOTAL_COUNT; n++) {
  const target = (n / TOTAL_COUNT) * totalLen;
  let lo = 0, hi = segs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (segs[mid].acc <= target) lo = mid;
    else hi = mid - 1;
  }
  const s = segs[lo];
  const t = Math.max(0, Math.min(1, (target - s.acc) / s.len));
  const rx = s.x0 + (s.x1 - s.x0) * t;
  const ry = s.y0 + (s.y1 - s.y0) * t;
  const nx = Number(((rx - cx) / radius).toFixed(4));
  const ny = Number(((ry - cy) / radius).toFixed(4));
  const distNorm = Math.hypot(nx, ny);
  const group = distNorm > 0.82 ? 'ring' : distNorm > 0.45 ? 'mid' : 'core';
  points.push({ nx, ny, group });
}

fs.mkdirSync(path.dirname(OUT_TS), { recursive: true });
const tsContent = `// AUTO-GENERATED by scripts/sample-svg-emblem-particles.mjs
// Normalized [-1, 1] coordinates sampled evenly along official emblem SVG contours.

export interface EmblemParticleTarget {
  nx: number;
  ny: number;
  group: 'ring' | 'mid' | 'core';
}

export const EMBLEM_PARTICLES: EmblemParticleTarget[] = ${JSON.stringify(points)};
`;
fs.writeFileSync(OUT_TS, tsContent, 'utf8');
console.log(`Sampled ${points.length} exact particle targets -> ${OUT_TS}`);

if (PREVIEW_SVG) {
  fs.mkdirSync(path.dirname(PREVIEW_SVG), { recursive: true });
  const svgOut = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <rect width="600" height="600" fill="#04152D"/>
  ${points
    .map((p) => {
      const px = (300 + p.nx * 240).toFixed(1);
      const py = (300 + p.ny * 240).toFixed(1);
      const fill = p.group === 'core' ? '#FEF08A' : p.group === 'mid' ? '#FFFFFF' : '#38BDF8';
      return `<circle cx="${px}" cy="${py}" r="3.2" fill="${fill}"/>`;
    })
    .join('\n  ')}
</svg>`;
  fs.writeFileSync(PREVIEW_SVG, svgOut, 'utf8');
  console.log(`Wrote visual verification preview -> ${PREVIEW_SVG}`);
}
