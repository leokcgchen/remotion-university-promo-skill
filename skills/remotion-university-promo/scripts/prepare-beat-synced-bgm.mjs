#!/usr/bin/env node
/**
 * Real-Audio Beat-Locked BGM Extender & Frame-Accurate Envelope Generator for Remotion
 *
 * Extracts clean 48kHz stereo PCM from a reference video/audio file, detects exact BPM & beat phase,
 * extends cleanly on true musical downbeats with 22ms equal-power sin/cos crossfades, and generates
 * a TypeScript `beats.ts` module containing BEAT_FRAMES, AUDIO_ENVELOPE, AUDIO_BASS, and beatPulse().
 *
 * Usage:
 *   node scripts/prepare-beat-synced-bgm.mjs \
 *     --input ./ref.mp4 \
 *     --out-wav public/audio/anthem.wav \
 *     --out-ts src/data/beats.ts \
 *     --extend-beats 8 \
 *     --loop-beat 41 \
 *     --seam-mp3 temp/seam_check.mp3
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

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
const INPUT = args.input;
const OUT_WAV = path.resolve(args['out-wav'] || 'public/audio/anthem.wav');
const OUT_TS = path.resolve(args['out-ts'] || 'src/data/beats.ts');
const EXTEND_BEATS = Number(args['extend-beats'] ?? 0); // 0, 8 (2 bars), 16 (4 bars), 32 (8 bars)
const LOOP_BEAT = Number(args['loop-beat'] ?? 41); // Pick a TRUE musical downbeat!
const SEAM_MP3 = args['seam-mp3'] ? path.resolve(args['seam-mp3']) : null;
const FPS = Number(args.fps ?? 60);
const FFMPEG = args.ffmpeg || 'ffmpeg';

if (!INPUT || !fs.existsSync(INPUT)) {
  console.error('Missing --input <path-to-reference-video-or-audio>');
  process.exit(1);
}

fs.mkdirSync(path.dirname(OUT_WAV), { recursive: true });
fs.mkdirSync(path.dirname(OUT_TS), { recursive: true });

const RAW_WAV = `${OUT_WAV}.tmp_raw.wav`;
execFileSync(FFMPEG, ['-y', '-v', 'error', '-i', INPUT, '-vn', '-ac', '2', '-ar', '48000', '-sample_fmt', 's16', RAW_WAV]);

const raw = fs.readFileSync(RAW_WAV);
const SR = raw.readUInt32LE(24);
const dataIdx = raw.indexOf(Buffer.from('data'));
const dataOff = dataIdx + 8;
const dataLen = raw.readUInt32LE(dataIdx + 4);
const totalIn = Math.floor(dataLen / 4);

const inL = new Float64Array(totalIn);
const inR = new Float64Array(totalIn);
for (let i = 0; i < totalIn; i++) {
  inL[i] = raw.readInt16LE(dataOff + i * 4) / 32768;
  inR[i] = raw.readInt16LE(dataOff + i * 4 + 2) / 32768;
}

// 1. Detect exact BPM & beat phase on 1ms onset flux grid (supports 115..128 BPM range)
const win = Math.floor(SR / 1000);
const nMs = Math.floor(totalIn / win);
const eng = new Float64Array(nMs);
for (let i = 0; i < nMs; i++) {
  let s = 0;
  for (let k = 0; k < win; k++) {
    const m = 0.5 * (inL[i * win + k] + inR[i * win + k]);
    s += m * m;
  }
  eng[i] = Math.sqrt(s / win);
}
const flux = new Float64Array(nMs);
for (let i = 1; i < nMs; i++) flux[i] = Math.max(0, eng[i] - eng[i - 1]);

let bestBeatMs = 500.0;
let bestAuto = -1;
for (let b = 468; b <= 522; b += 0.25) {
  let sc = 0;
  const l1 = Math.round(b), l2 = Math.round(b * 2), l4 = Math.round(b * 4), l8 = Math.round(b * 8);
  for (let i = 2500; i < nMs - 5500 - l8; i += 2) {
    sc += flux[i] * (flux[i + l1] + flux[i + l2] + flux[i + l4] + flux[i + l8]);
  }
  if (sc > bestAuto) { bestAuto = sc; bestBeatMs = b; }
}

let bestPhase = 0;
let bestPhaseSc = -1;
for (let ph = 0; ph < bestBeatMs; ph += 1) {
  let sc = 0;
  for (let t = 2500 + ph; t < nMs - 4000; t += bestBeatMs) {
    const idx = Math.round(t);
    let localMax = 0;
    for (let d = -10; d <= 10; d++) {
      if (idx + d >= 0 && idx + d < nMs && flux[idx + d] > localMax) localMax = flux[idx + d];
    }
    sc += localMax;
  }
  if (sc > bestPhaseSc) { bestPhaseSc = sc; bestPhase = ph; }
}

const firstBeatMs = bestPhase % bestBeatMs;
const exactBPM = 60000 / bestBeatMs;
console.log(`Source: ${(totalIn / SR).toFixed(3)}s | BPM=${exactBPM.toFixed(3)} | firstBeatMs=${firstBeatMs.toFixed(1)}`);

// 2. Optional downbeat-aligned equal-power loop extension
let outL = inL;
let outR = inR;
let outLen = totalIn;
let sLoopEnd = 0;
let seg3Start = 0;

if (EXTEND_BEATS > 0) {
  const phraseSamp = Math.round(((EXTEND_BEATS * bestBeatMs) / 1000) * SR);
  const sLoopStart = Math.round(((firstBeatMs + LOOP_BEAT * bestBeatMs) / 1000) * SR);
  sLoopEnd = sLoopStart + phraseSamp;
  if (sLoopEnd >= totalIn) {
    throw new Error(`Loop window exceeds input duration (loopBeat=${LOOP_BEAT}, extendBeats=${EXTEND_BEATS})`);
  }
  const xfade = Math.round(0.022 * SR); // 22ms equal-power crossfade
  outLen = totalIn + phraseSamp;
  outL = new Float64Array(outLen);
  outR = new Float64Array(outLen);

  for (let i = 0; i < sLoopEnd; i++) {
    outL[i] = inL[i];
    outR[i] = inR[i];
  }
  for (let i = 0; i < phraseSamp; i++) {
    const dst = sLoopEnd + i;
    if (i < xfade && sLoopEnd + i < totalIn) {
      const u = i / xfade;
      const gIn = Math.sin((u * Math.PI) / 2);
      const gOut = Math.cos((u * Math.PI) / 2);
      outL[dst] = inL[sLoopEnd + i] * gOut + inL[sLoopStart + i] * gIn;
      outR[dst] = inR[sLoopEnd + i] * gOut + inR[sLoopStart + i] * gIn;
    } else {
      outL[dst] = inL[sLoopStart + i];
      outR[dst] = inR[sLoopStart + i];
    }
  }
  seg3Start = sLoopEnd + phraseSamp;
  for (let i = 0; i < totalIn - sLoopEnd; i++) {
    const dst = seg3Start + i;
    if (i < xfade) {
      const u = i / xfade;
      const gIn = Math.sin((u * Math.PI) / 2);
      const gOut = Math.cos((u * Math.PI) / 2);
      outL[dst] = inL[sLoopEnd - xfade + i] * gOut + inL[sLoopEnd + i] * gIn;
      outR[dst] = inR[sLoopEnd - xfade + i] * gOut + inR[sLoopEnd + i] * gIn;
    } else {
      outL[dst] = inL[sLoopEnd + i];
      outR[dst] = inR[sLoopEnd + i];
    }
  }
}

// Gentle 0.35s fade-out tail
const fadeSamples = Math.round(0.35 * SR);
for (let i = 0; i < fadeSamples; i++) {
  const idx = outLen - fadeSamples + i;
  const g = 1 - i / fadeSamples;
  outL[idx] *= g;
  outR[idx] *= g;
}

function writeStereoWav(filePath, L, R, start, len) {
  const dataBytes = len * 4;
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0);
  hdr.writeUInt32LE(36 + dataBytes, 4);
  hdr.write('WAVE', 8);
  hdr.write('fmt ', 12);
  hdr.writeUInt32LE(16, 16);
  hdr.writeUInt16LE(1, 20);
  hdr.writeUInt16LE(2, 22);
  hdr.writeUInt32LE(SR, 24);
  hdr.writeUInt32LE(SR * 4, 28);
  hdr.writeUInt16LE(4, 32);
  hdr.writeUInt16LE(16, 34);
  hdr.write('data', 36);
  hdr.writeUInt32LE(dataBytes, 40);
  const pcm = Buffer.alloc(dataBytes);
  for (let i = 0; i < len; i++) {
    const l = Math.max(-1, Math.min(1, L[start + i]));
    const r = Math.max(-1, Math.min(1, R[start + i]));
    pcm.writeInt16LE(Math.round(l * 32767), i * 4);
    pcm.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
  }
  fs.writeFileSync(filePath, Buffer.concat([hdr, pcm]));
}

writeStereoWav(OUT_WAV, outL, outR, 0, outLen);
fs.unlinkSync(RAW_WAV);

// Optional ear-test MP3 snippet centered on both splice seams
if (SEAM_MP3 && EXTEND_BEATS > 0) {
  fs.mkdirSync(path.dirname(SEAM_MP3), { recursive: true });
  const c0 = Math.max(0, sLoopEnd - Math.round(2.5 * SR));
  const c1 = Math.min(outLen, seg3Start + Math.round(2.5 * SR));
  const tmpSeamWav = `${SEAM_MP3}.tmp.wav`;
  writeStereoWav(tmpSeamWav, outL, outR, c0, c1 - c0);
  execFileSync(FFMPEG, ['-y', '-v', 'error', '-i', tmpSeamWav, '-c:a', 'libmp3lame', '-b:a', '192k', SEAM_MP3]);
  fs.unlinkSync(tmpSeamWav);
  console.log(`Wrote ear-test splice preview: ${SEAM_MP3}`);
}

// 3. Compute exact per-frame RMS, sub-bass energy, and peak-aligned BEAT_FRAMES
const totalVideoFrames = Math.floor((outLen / SR) * FPS);
const spf = SR / FPS;
const rmsArr = new Float64Array(totalVideoFrames);
const bassArr = new Float64Array(totalVideoFrames);
let lpState = 0;
const lpAlpha = 0.025;
for (let f = 0; f < totalVideoFrames; f++) {
  const s0 = f * spf;
  let sumSq = 0, bassSq = 0;
  for (let k = 0; k < spf; k++) {
    const m = 0.5 * (outL[s0 + k] + outR[s0 + k]);
    sumSq += m * m;
    lpState += (m - lpState) * lpAlpha;
    bassSq += lpState * lpState;
  }
  rmsArr[f] = Math.sqrt(sumSq / spf);
  bassArr[f] = Math.sqrt(bassSq / spf);
}

const maxRms = Math.max(...rmsArr);
const maxBass = Math.max(...bassArr);
const envelope = Array.from(rmsArr, (v) => Number((v / maxRms).toFixed(3)));
const bassEnv = Array.from(bassArr, (v) => Number((v / maxBass).toFixed(3)));

const beatFrames = [];
const totalDurMs = (outLen / SR) * 1000;
for (let b = 0; ; b++) {
  const tMs = firstBeatMs + b * bestBeatMs;
  if (tMs >= totalDurMs - 100) break;
  const approxF = Math.round((tMs / 1000) * FPS);
  let bestF = approxF, bestScore = -1;
  for (let d = -2; d <= 2; d++) {
    const cf = approxF + d;
    if (cf > 0 && cf < totalVideoFrames) {
      const onset = Math.max(0, bassEnv[cf] - bassEnv[cf - 1] * 0.7) + envelope[cf] * 0.35;
      if (onset > bestScore) { bestScore = onset; bestF = cf; }
    }
  }
  beatFrames.push(bestF);
}

// Report high-energy drop & low-energy breakdown beats to help pick exact Act boundaries!
console.log(`Final BGM: ${(outLen / SR).toFixed(3)}s = ${totalVideoFrames} frames @ ${FPS}fps, ${beatFrames.length} beats`);
for (let i = 0; i < beatFrames.length; i++) {
  const f = beatFrames[i];
  if (i <= 8 || i >= beatFrames.length - 14 || i % 8 === 0) {
    console.log(`  beat[${String(i).padStart(3)}] -> frame ${String(f).padStart(4)} (${(f / FPS).toFixed(2)}s) env=${envelope[f]} bass=${bassEnv[f]}`);
  }
}

const tsOut = `// AUTO-GENERATED by scripts/prepare-beat-synced-bgm.mjs
// Duration: ${(outLen / SR).toFixed(3)}s (${totalVideoFrames} frames @ ${FPS}fps, BPM=${exactBPM.toFixed(2)})

export const FPS = ${FPS};
export const BPM = ${Number(exactBPM.toFixed(2))};
export const TOTAL_FRAMES = ${totalVideoFrames};

export const BEAT_FRAMES: number[] = ${JSON.stringify(beatFrames)};
export const AUDIO_ENVELOPE: number[] = ${JSON.stringify(envelope)};
export const AUDIO_BASS: number[] = ${JSON.stringify(bassEnv)};

/** Returns 0..1 crisp pulse triggered by nearest preceding detected audio beat peak */
export function beatPulse(globalFrame: number, decay = 0.24): number {
  let dist = 999;
  for (let i = 0; i < BEAT_FRAMES.length; i++) {
    const d = globalFrame - BEAT_FRAMES[i];
    if (d >= 0 && d < dist) dist = d;
    if (d < 0) break;
  }
  const idx = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(globalFrame)));
  const bBoost = AUDIO_BASS[idx] ?? 0.5;
  if (dist > 45) return bBoost * 0.25;
  return Math.exp(-dist * decay) * (0.5 + 0.5 * bBoost);
}
`;

fs.writeFileSync(OUT_TS, tsOut, 'utf8');
console.log(`Wrote ${OUT_WAV} and ${OUT_TS}`);
