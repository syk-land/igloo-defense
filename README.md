# Pengu Pop: Igloo Squad (팽구 팝: 이글루 수비대)

36-stage 2D polar line defense game featuring 6 Penguin units, 18 enemy units across 3 tribes (Seals, Snow Cats, Polar Bears), unique Boss AoE skills, Tactical Drops, Boss Breaks, Arctic Blessings, Hard Mode, Endless Survival, and Boss Rush.

## Live URL

- **Production**: https://igloo-defense.web.app/

## Project Structure

- `index.html`, `style.css`, `game.js` — Responsive fullscreen UI, canvas renderer, and core game loop
- `data.js` — 36 stages, 24 unit definitions, 18 boss skills, relics, blessings, and economy formulas
- `i18n.js` — Bilingual KO / EN localization and dynamic manifest switching
- `ads.js` — Rewarded ad adapter (AdMob / Apps-in-Toss / H5 Portal / local preview)
- `audio.js` — Multi-bar procedural Web Audio BGM and combat SFX
- `vfx.js` — Multi-phase skill VFX sprites and afterimages
- `syk-pulse.js` — Privacy-respecting opt-out telemetry with local QA/native guard
- `manifest.json`, `manifest.en.json`, `sw.js` — Bilingual PWA manifests and app-shell service worker

## Deploy

```bash
firebase deploy --only hosting --project agy-web-9f33e
```
