# Tools (not part of the app build)

Scripts used to make the brand assets. Run from a machine with Python 3, ffmpeg and Playwright (Chromium).

## Logo — `tools/logo`
- `make.py` turns Zen Maru Gothic Black (Fontsource `@fontsource/zen-maru-gothic`, the `latin-900` .woff) into
  SVG outlines, swaps the "j" dot for the tick seal, and writes `logo.svg`, `logo-light.svg`, `icon.svg`,
  `icon-maskable.svg`, `favicon.svg`, `apple.svg` and `logo.json`. Set `ZEN_MARU_WOFF` to that file if it is not under `node_modules`.
- `render_icons.py` renders the PNG icons, `favicon.ico` and `og-default.png` into `public/`.
- `src/lib/logo.ts` holds the same path data the site uses; regenerate it from `logo.json` if the logo changes.

## Ads — `tools/ads`
1. `script.py` — the voiceover script per scene. Generates each line with Kokoro TTS
   (`pip install kokoro-onnx soundfile`; model files `kokoro-v1.0.onnx` and `voices-v1.0.bin` from
   huggingface.co/fastrtc/kokoro-onnx; set `KOKORO_DIR` to their folder) and writes `timing.json`. To use your own recorded
   voice instead, replace the files in `vo/` and update the durations in `timing.json`.
2. `build.py` — builds `out/jukora-ads.html` from `template.html` (the animation, timed from `timing.json`).
   Needs the fonts in `public/fonts`.
3. `render.py <ad> <916|169|45> [cues]` — with `cues` writes the sound-effect cue list; without it renders
   frames to video. Set `GSAP_JS` to a local gsap 3.12.5 `gsap.min.js`.
4. `audio.py <ad> out/<ad>.cues.json` — synthesises the music and sound effects and mixes them with the voice.
5. `finalize.py` — muxes video + audio, writes full-quality copies to `out/final/` and the light web versions,
   posters and captions to `public/ads/`.
