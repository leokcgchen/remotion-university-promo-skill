---
name: remotion-university-promo
description: >-
  End-to-end production workflow for creating high-energy, beat-synced university
  or institutional promotional videos and matching 3:4 / 4:3 covers using Remotion,
  real-audio waveform beat detection, official vector brand assets, architectural
  photo-to-blueprint splits, and max-bitrate H.264 rendering. Use when the user
  asks to create a university promo video, tech-aesthetic institution showcase,
  Remotion beat-synced motion graphics video, or matching vertical/landscape video
  covers, or references viral Claude/Tsinghua-style promo videos.
---

# Remotion University Promo Production Skill

Produces 1080p 60fps beat-synced university promotional videos (~40–48s, 120 BPM) and matching 3:4 / 4:3 ultra-HD covers using Remotion, verified official media assets, and real-audio waveform synchronization.

## Core Principles (Non-Negotiable)

1. **Zero Fabrication (Strict Factual Integrity)**: Never invent campus landmarks, road names, festivals, rankings, or degree programs. Every college name, major, landmark, and event must be verified against official university portals, official WeChat accounts, or authoritative news reports.
2. **Equal College Dignity**: Never arbitrarily merge independent schools/colleges into invented categories. Query the official list of secondary colleges and present every teaching college at equal hierarchy.
3. **Formal Brand Naming**: Use the institution's full formal Chinese name in official contexts (avoid casual abbreviations mixed with formal titles, and never invent unofficial slogans like adding color words into discipline-cluster names).
4. **Real Beat-Locked Audio**: Never rely on dry synthesized loops when an authentic high-energy reference track exists. Extract real 48 kHz stereo audio, align loops to true musical downbeats (4/4 bar structure), **ear-test every splice seam**, and generate frame-accurate `BEAT_FRAMES`, `AUDIO_ENVELOPE`, and `AUDIO_BASS` arrays.
5. **Visual & Audio Self-Verification**: Never deliver a render unseen. Bundle once, audit keyframes across every act, then transcode a lightweight proxy to watch and listen end-to-end before delivery.
6. **Non-Overwrite Versioning & Clean Storage**: Never overwrite earlier master renders. Store outputs, source code, and temporary/audit files inside one unified non-system-drive workspace (e.g., `D:/<ProjectName>/`) with clean numbered folders.

---

## Standard 7-Phase Production Workflow

Copy and track this checklist for every project:

```text
Production Checklist:
- [ ] Phase 1: Reference deconstruction & brand/fact audit
- [ ] Phase 2: Media harvesting & visual verification (zero watermarks, zero mix-ups)
- [ ] Phase 3: Beat-locked BGM preparation & ear-test of splice seams
- [ ] Phase 4: Reusable data generation (emblem particles, world map, building line-art)
- [ ] Phase 5: 9-Act Remotion implementation & tight beat-locked pacing
- [ ] Phase 6: Single-bundle keyframe audit -> max-bitrate render -> full watch+listen QC
- [ ] Phase 7: Matching 3:4 & 4:3 covers + unified disk archival & temp cleanup
```

### Phase 1: Reference Deconstruction & Fact Audit

1. Obtain reference video files directly when possible (browser playback alone misses fast cuts; inspect exact frames and waveform peaks locally).
2. Extract official VI assets:
   - Official brand primary hex color directly from official vector SVG emblem.
   - Official vector emblem (white + brand-color variants) and official calligraphy title (4× sharpened transparent PNG).
   - Verified official list of all colleges, flagship majors, doctoral programs, global partners, campus buildings, and cultural brands.
3. Align with the user on any poetic lines, color tone, and preferred output path before heavy rendering.

### Phase 2: Authentic Media Collection & Visual Gate

1. Search official university websites, official WeChat articles, university news agencies, and mainstream education press—not just the homepage.
2. **Mandatory Visual Gate**: Visually inspect every downloaded photo before placing it in `public/assets/selected/`. Reject watermarked photos, mismatched buildings, low-resolution thumbnails, or off-campus stock photos.
3. Keep `public/audio/` limited to the single active WAV file so Remotion bundling stays fast and lean.

### Phase 3: Real-Audio Beat Sync & Downbeat Splicing

Run the beat-sync script:

```bash
node scripts/prepare-beat-synced-bgm.mjs \
  --input <reference_video_or_audio> \
  --out-wav public/audio/anthem.wav \
  --out-ts src/data/beats.ts \
  --extend-beats 8 \
  --loop-beat 41
```

Critical rules:
- Locate the track's **true musical Bar 1 Beat 1** (often the first major bass drop, e.g., `beat[5]` at `env=1.0`, NOT `beat[0]`), and count 4-beat bars from that downbeat.
- Only extend by musically valid multiples (2 bars = `+8 beats`, 4 bars = `+16 beats`, or 8 bars = `+32 beats`) starting on a true downbeat with equal-power (`sin`/`cos`) 22 ms crossfades.
- Export an 8-second MP3 snippet around the splice seams and **listen to verify zero harmonic jump** before locking the timeline.

### Phase 4: Signature Visual Asset Generators

Run these pre-built helpers to eliminate crude hand-drawn SVGs:

1. **Official Emblem Particle Coordinates** (for Act 3 constellation-to-emblem morph):
   ```bash
   node scripts/sample-svg-emblem-particles.mjs --svg public/assets/selected/emblem.svg --out src/data/emblemPoints.ts
   ```
2. **Authentic Natural Earth Vector World Map** (requires `d3-geo`, `topojson-client`, `world-atlas`):
   ```bash
   node scripts/generate-world-map-paths.mjs --out src/data/worldMapPaths.ts
   ```
3. **Pixel-Exact Brand-Colored Architectural Blueprint Twins** (for `2/3 Real Photo × 1/3 Line-Art`):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/generate-arch-blueprint.ps1 -InputDir public/assets/selected -HexColor "#0081CC"
   ```

### Phase 5: High-Energy 9-Act Architecture (~43–45s @ 60fps, 120 BPM)

Avoid sluggish static holds. Every transition should lock to `BEAT_FRAMES`:

| Act | Duration (60fps) | Signature Visual & Rhythm Spec |
|---|---:|---|
| **Act 1: Opening Montage** | 2.7s (163f / 5b) | 3 accelerating real campus shots slamming directly into the #1 bass drop |
| **Act 2: Identity & News Flash** | 4.0s (240f / 8b) | Formal search console (1.1s) -> 10 rapid pinned-center flashes (`10f` each) -> Full-bleed brand calligraphy lockup |
| **Act 3: Colleges -> Emblem Morph** | 5.0s (300f / 10b) | All independent colleges at equal rank + twinkling majors -> 284-dot swirl morph into exact official SVG emblem silhouette -> Shockwave reveal |
| **Act 4: Global Network Map** | 4.0s (240f / 8b) | Full-bleed 2-column layout (zero bottom whitespace): 5 cards + KPI strip left, Natural Earth vector map + animated arcs + 6-continent bar right |
| **Act 5: Split-Flap Milestones** | 3.5s (210f / 7b) | 5 mechanical 3D split-flap cards (`42f` / 0.70s each) + ascending staircase |
| **Act 6: Photo × Blueprint** | 4.0s (240f / 8b) | 3 landmark buildings (`80f` each): `2/3` real photo seamlessly sliced into `1/3` pixel-exact brand-colored line-art (identical Ken Burns transform on both layers) |
| **Act 7: Fluorescent History Rail** | 6.0s (360f / 12b) | Glowing brand-color pulse cursor moving left->right + reverse starlight warp streaks; **1 milestone per beat (`30f`)** alternating above/below -> dramatic zoom-out panorama landing beam at center `y=540` |
| **Act 8: Campus Culture & Collage** | 7.0s (420f / 14b) | Tight full-frame 3-activity deck (`flex: 1`, `10px` gap, embedded photo strip) + 3-photo Gallery Plugin (`60f` each) -> enlarged 3-column cinema collage (`30f` per spotlight) -> Day×Night torn-paper split -> vertical aurora wipe |
| **Act 9: Motto Slams & Bright Starry Finale** | 6.8s (409f / 14b) | 4 beat-locked motto slams (`30f` each) -> music breakdown -> **bright brand-colored starry twilight** (high-contrast white diamond stars + shooting stars + real campus skyline) + emblem/calligraphy + character-by-character closing blessing |

### Phase 6: Single-Bundle Audit & Maximum-Bitrate Render

1. Type-check first: `npx tsc --noEmit` (on Windows PowerShell with restricted execution policy, call `./node_modules/.bin/tsc.cmd --noEmit`).
2. **Bundle once** to a unified temp folder and reuse the bundle for all audit stills AND final render (saves ~15s per still):
   ```bash
   ./node_modules/.bin/remotion.cmd bundle src/index.ts --out-dir="<TEMP_DIR>/_bundle"
   ```
3. Render 10–12 key transition stills (`remotion still <bundle> ...`) and visually inspect EVERY critical frame (emblem morph, map alignment, fluorescent beam strike, flex container bottoms, final starry brightness).
4. Render the maximum-bitrate master using lossless PNG frame piping:
   ```bash
   ./node_modules/.bin/remotion.cmd render "<TEMP_DIR>/_bundle" MainPromo "<OUT_DIR>/promo-maxbitrate-1080p60.mp4" \
     --codec=h264 --crf=8 --x264-preset=slow --pixel-format=yuv420p \
     --image-format=png --audio-codec=aac --audio-bitrate=320k --concurrency=50%
   ```
5. Probe output streams with `ffmpeg -i` (expect ~27–32 Mbps video + ~320 kbps 48 kHz stereo AAC), delete `_bundle`, transcode a lightweight 540p review proxy, and **watch + listen end-to-end**.

### Phase 7: Matching 3:4 & 4:3 Covers & Unified Archival

1. Register `<Still>` compositions in `src/Root.tsx` (`1800×2400` for 3:4 vertical; `2400×1800` for 4:3 landscape) using the exact same verified assets to guarantee zero AI text garbling or emblem distortion.
2. For minimalist cinema covers (often preferred by users over busy posters):
   - Use two distinct iconic campus landmark photos (e.g., sunset arch vertical vs twilight arch horizontal) with a subtle dark translucent scrim (`brightness(0.75) saturate(0.84)` + dark gradient overlay).
   - Keep **only 3 elements**: white official vector emblem, official white calligraphy title (or serif title), and white uppercase English university name—all with crisp multi-layered dark edge shadows.
3. Export both lossless `.png` and `quality=96` `.jpg`.
4. Consolidate all final videos, covers, project source, and temp files under **one unified non-system-drive folder** (`01-成片视频/`, `02-视频封面/`, `03-视频工程源码/`, `99-临时文件/`) and clear all intermediate/temp caches on the system drive.

---

## Reference Documentation

Read these companion references on demand for deeper detail:

- Full chronological case study & v1-to-v7 production log: [references/production-log.md](references/production-log.md)
- Copy-paste prompt playbook (kickoff, refinement, pacing, covers, cleanup): [references/prompt-playbook.md](references/prompt-playbook.md)
- Critical technical & creative pitfalls checklist: [references/pitfalls-and-rules.md](references/pitfalls-and-rules.md)
