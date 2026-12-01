[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/roseszy/arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/roseszy/arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

# Lantern of Karang Senja

An original arcade game for the [make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

**The story:** Nara, keeper of the lighthouse of Karang Senja, must hold its light
through the longest night of the year. Shadow wisps, darters, splitters and brutes
swarm in from the dark to smother the lamp before dawn. Five Nights stand between
Nara and sunrise — dawn is the deadline.

**How to play:** move with WASD / arrow keys, aim with the mouse, hold click or
Space to fire bolts of light. Shadows that reach the lamp eat one of its 3 flames;
shadows that touch Nara cost a flame too. Lose all 3 flames and the light goes out.

**Systems inside:** 5 Nights with escalating spawn patterns and enemy mixes;
4 enemy kinds (Wisp, Darter, Splitter, Brute) with distinct movement and attacks;
combo multiplier up to x8; near-miss bonus and daring close-range bonus; 3 perks
(Spread Lantern, Shield Ring, Slow Tide) plus a rare +1 Flame drop; particles,
screen shake and hit-stop; synthesised WebAudio SFX and music (no audio files);
pause, mute and instant restart; best score saved in localStorage; endless
nights after the dawn breaks.

**Play it:** open `game/index.html` in a desktop browser — static files only,
no build step, no network requests.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `js/` modules)
- `game/js/main.js` — state machine, frame loop, collisions, scoring
- `game/js/enemies.js` — the four shadow kinds and their movement
- `game/js/waves.js` — the night director: 5 Nights, banners, difficulty curve
- `game/js/player.js` — Nara and her light-skiff
- `game/js/projectiles.js` — light bolts and shadow orbs
- `game/js/powerups.js` — perk drops and their effects
- `game/js/particles.js` — embers, rings, popups, shake, hit-stop
- `game/js/audio.js` — synthesised SFX + music (WebAudio, no files)
- `game/js/render.js` — the painted night: sky, sea, lighthouse, lamp beam
- `game/js/hud.js` — HUD, title, pause, dawn and game-over screens
- `game/js/input.js` — keyboard + mouse state
- `game/js/world.js` — constants, palette, helpers
- `game/js/storage.js` — best score in localStorage
- `screenshots/` — real renders of the game in a desktop browser
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

## License

MIT — see [LICENSE](LICENSE).
