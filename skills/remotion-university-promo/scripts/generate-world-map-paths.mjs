#!/usr/bin/env node
/**
 * Natural Earth 110m Vector World Map Generator (d3-geo + topojson-client + world-atlas)
 *
 * Replaces crude hand-drawn world maps with publication-grade Natural Earth SVG paths
 * and projects exact [lon, lat] partner coordinates for Remotion global route animations.
 *
 * Prerequisites:
 *   npm install d3-geo topojson-client world-atlas
 *
 * Usage:
 *   node scripts/generate-world-map-paths.mjs --out src/data/worldMapPaths.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import * as topojson from 'topojson-client';

const outArgIdx = process.argv.indexOf('--out');
const OUT_TS = path.resolve(outArgIdx !== -1 ? process.argv[outArgIdx + 1] : 'src/data/worldMapPaths.ts');

const worldTopo = JSON.parse(
  fs.readFileSync(path.resolve('node_modules/world-atlas/countries-110m.json'), 'utf8')
);

const countries = topojson.feature(worldTopo, worldTopo.objects.countries);
const land = topojson.feature(worldTopo, worldTopo.objects.land);

const WIDTH = 1340;
const HEIGHT = 760;

// Slight eastward rotation (-12 deg) frames Americas (left), Europe/Africa (center), Asia (right-center), Oceania (bottom-right)
const projection = geoNaturalEarth1()
  .rotate([-12, 0])
  .fitExtent(
    [
      [18, 18],
      [WIDTH - 18, HEIGHT - 18],
    ],
    { type: 'Sphere' }
  );

const pathGen = geoPath(projection);
const spherePath = pathGen({ type: 'Sphere' }) || '';
const graticulePath = pathGen(geoGraticule10()) || '';
const landPath = pathGen(land) || '';
const chinaFeature = countries.features.find((f) => String(f.id) === '156');
const chinaPath = chinaFeature ? pathGen(chinaFeature) || '' : '';
const bordersMesh = topojson.mesh(worldTopo, worldTopo.objects.countries, (a, b) => a !== b);
const bordersPath = pathGen(bordersMesh) || '';

function proj(lon, lat) {
  const pt = projection([lon, lat]);
  return [Number(pt[0].toFixed(1)), Number(pt[1].toFixed(1))];
}

// Customize these verified partner nodes for your university / institution
const GLOBAL_NODES = [
  { id: 'origin', zh: '大学正式全称', coordLabel: '31.05°N · 121.21°E', region: 'ORIGIN', lon: 121.21, lat: 31.05, isOrigin: true },
  { id: 'geneva', zh: '日内瓦 · 国际组织', region: 'EUROPE', lon: 6.14, lat: 46.2, primary: true, launchBeat: 1 },
  { id: 'oxford', zh: '牛津 / 伦敦', region: 'EUROPE', lon: -1.25, lat: 51.75, launchBeat: 3 },
  { id: 'northamerica', zh: '美国合作名校', region: 'AMERICAS', lon: -96.5, lat: 41.8, primary: true, launchBeat: 2 },
  { id: 'saopaulo', zh: '巴西 · 圣保罗', region: 'AMERICAS', lon: -46.63, lat: -23.55, launchBeat: 5 },
  { id: 'nairobi', zh: '非洲 · 东非合作', region: 'AFRICA', lon: 36.82, lat: -1.29, primary: true, launchBeat: 3 },
  { id: 'melbourne', zh: '澳大利亚 · 墨尔本', region: 'OCEANIA', lon: 144.96, lat: -37.81, primary: true, launchBeat: 2 },
  { id: 'singapore', zh: '新加坡 · 东盟', region: 'ASIA', lon: 103.82, lat: 1.35, launchBeat: 3 },
  { id: 'tokyo', zh: '东京 · 首尔', region: 'ASIA', lon: 139.69, lat: 35.68, launchBeat: 4 },
].map((n) => {
  const [x, y] = proj(n.lon, n.lat);
  return { ...n, x, y };
});

const compactPath = (d) => d.replace(/(\d+\.\d{2,})/g, (m) => Number(m).toFixed(1));

const tsOut = `// AUTO-GENERATED from Natural Earth 110m (world-atlas) via d3-geo geoNaturalEarth1
export const MAP_WIDTH = ${WIDTH};
export const MAP_HEIGHT = ${HEIGHT};

export const WORLD_SPHERE_PATH = ${JSON.stringify(compactPath(spherePath))};
export const WORLD_GRATICULE_PATH = ${JSON.stringify(compactPath(graticulePath))};
export const WORLD_LAND_PATH = ${JSON.stringify(compactPath(landPath))};
export const WORLD_BORDERS_PATH = ${JSON.stringify(compactPath(bordersPath))};
export const CHINA_HIGHLIGHT_PATH = ${JSON.stringify(compactPath(chinaPath))};

export interface GlobalMapNode {
  id: string;
  zh: string;
  coordLabel?: string;
  region: string;
  lon: number;
  lat: number;
  x: number;
  y: number;
  isOrigin?: boolean;
  primary?: boolean;
  launchBeat?: number;
}

export const GLOBAL_MAP_NODES: GlobalMapNode[] = ${JSON.stringify(GLOBAL_NODES, null, 2)};
`;

fs.mkdirSync(path.dirname(OUT_TS), { recursive: true });
fs.writeFileSync(OUT_TS, tsOut, 'utf8');
console.log(`Generated ${OUT_TS} (${(tsOut.length / 1024).toFixed(1)} KB)`);
