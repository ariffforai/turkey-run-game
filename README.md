# Gobble's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ariffforai/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ariffforai/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for the [turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01): Thanksgiving is coming, and Gobble the turkey is on the menu. Outrun the farmer from the farmyard, through the barn, into the kitchen — and reach the feast table as a guest, not the dinner.

## How to play

Serve `game/` with any static server and open `game/index.html` in desktop Chrome. It plays offline — no network request, no build step.

```sh
node serve.ts   # then open http://localhost:8080
```

- **SPACE / CLICK** — jump (press again mid-air for a double jump)
- **DOWN** — duck, and hide behind hay bales while the farmer searches
- **R** — restart &nbsp;•&nbsp; **M** — mute

## The game

- **The chase:** the farmer runs behind you and closes in every time you get hurt. Lose all 3 lives — or let him catch you — and it's Thanksgiving dinner.
- **The hazards:** glowing ovens to jump, carving knives to dodge, fences to clear. Corn is worth 50 points; hiding in the hay buys breathing room and 25 points.
- **The stages:** the farmyard (dawn, fences and barns), the barn (lanterns, tighter spawns), the kitchen (chequered tiles, ovens everywhere) — and the feast table at 2,000 m. Reach it and Gobble escapes.
- **The feel:** responsive jumps, a double jump, screen flash and a thud when you're hit, "!" when the farmer closes in and "?" while he searches the hay, and a WebAudio soundtrack — gobbles, sizzles and a banjo-ish pluck loop, all synthesised, no audio files.

## Layout

- `game/index.html` — the page; `game/src/main.js` boots the loop
- `game/src/config.js` — tuning, stages and the autumn palette
- `game/src/game.js` — states, turkey physics, the farmer's chase, HUD and end screens
- `game/src/world.js` — spawning, scrolling, obstacles and collisions
- `game/src/art.js` — every picture in the game, drawn in canvas code
- `game/src/audio.js` — WebAudio sound effects and music, no files
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — deterministic staged scenes for the screenshots
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game's own code

All art is drawn in code — no borrowed images, no libraries, no network.
