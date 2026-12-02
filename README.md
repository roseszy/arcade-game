[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/roseszy/arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/roseszy/arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

# Lantern of Karang Senja

An original arcade game for the [make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

**The story:** Nara, keeper of the lighthouse of Karang Senja, must hold its light
through the longest night of the year. Shadow wisps, darters, splitters, brutes
and leeches swarm in from the dark to smother the lamp before dawn — and on Night 5
the Tide King himself rises from the tide. Five Nights stand between
Nara and sunrise — dawn is the deadline.

**How to play:** move with WASD / arrow keys, aim with the mouse, hold click or
Space to fire bolts of light. Shadows that reach the lamp eat one of its 3 flames;
shadows that touch Nara cost a flame too. Lose all 3 flames and the light goes out.

**Systems inside:** 5 Nights with escalating spawn patterns and enemy mixes;
6 enemy kinds (Wisp, Darter, Splitter, Brute, Leech — which hunts Nara herself —
and the Night 5 boss, the Tide King, who fans shadow orbs and summons wisps);
combo multiplier up to x8; near-miss bonus and daring close-range bonus; 4 perks
(Spread Lantern, Shield Ring, Slow Tide, Piercing Light — bolts that punch through)
plus a rare +1 Flame drop, and every Leech kill drops a perk; on-screen hints teach
the first 10 seconds; particles,
screen shake and hit-stop; synthesised WebAudio SFX and music (no audio files);
pause, mute and instant restart; best score saved in localStorage; endless
nights after the dawn breaks.

**Presentation:** the HUD keeps score, flames, night and the Tide King's health
bar in one band across the top, readable at a glance; the night is painted in
layers — drifting clouds, fog on the sea line, moonlight on the water and the
lamp beam's light pool sliding across the waves.

**Play it:** open `game/index.html` in a desktop browser — static files only,
no build step, no network requests.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `js/` modules)
- `game/js/main.js` — state machine, frame loop, collisions, scoring
- `game/js/enemies.js` — the six shadow kinds and their movement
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
