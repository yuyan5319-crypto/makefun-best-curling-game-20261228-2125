# Frostfern Curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/yuyan5319-crypto/makefun-best-curling-game-20261228-2125/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/yuyan5319-crypto/makefun-best-curling-game-20261228-2125/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

A complete top-down curling match at the Moonpetal Rink. You skip **Frostfern**
(teal, Wren Halloway) against **Emberwick** (ember red, Tomas Emberwick) over
4 ends, 8 stones each per end, with the hammer (last stone) passing to whoever
did not score the previous end — and staying put on a blank.

## How to play

- **Mouse** aims the delivery line; the dotted ghost previews the curling path.
- **A / D** (or ← / →) sets the handle: how much, and which way, the stone curls
  as it slows. ↑ / ↓ nudges the line.
- **Hold SPACE** (or mouse button) to charge weight, **release** to deliver.
  Guard weight is light, draw weight reaches the house, take-out weight crashes
  a stone out of it.
- **Sweep** while your stone slides — hold SPACE, mouse, or **S**. The brushes
  polish the ice ahead of the stone: it carries farther and its curl
  straightens, leaving a glossy brush trail. Tomas sweeps his own light draws.
- Stones that stop short of the hog line untouched are hogged out; stones
  through the back line leave play. Closest stone scores, one per stone inside
  the opponent's best. **R** restarts the match.

Tomas reads the house: he takes out exposed shot stones, freezes onto guarded
ones, guards his own, and draws for two when behind with the hammer.

## Run it

Static files, no build step, no network: serve `game/` with any static server
(`node serve.ts`, then open http://localhost:8080) in desktop Chrome.
Sound is generated with WebAudio — stone rumble, brush swish, granite clack.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to the output and writes `dossier.json`.

Original theme, art, names and sounds; vanilla JavaScript + Canvas, no libraries.
