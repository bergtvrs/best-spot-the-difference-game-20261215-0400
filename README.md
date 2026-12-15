# PASAR KEMBAR — Twin Market

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/bergtvrs/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/bergtvrs/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a Nusantara night market and five twin scenes beyond it,
built for the make.fun bounty at
https://make.fun/c/best-spot-the-difference-game-20261215-0400

Two near-identical panels sit side by side. Somewhere between them, things have quietly
changed — a lantern vanished, a stall awning turned purple, a second cat appeared on a
crate, the arch sign now reads something else. Click each difference in **either** panel
before the clock runs out.

## Features, by the numbers

- **6 hand-built twin scenes**, every object drawn in code (no images, no network, offline):
  Pasar Senja (dusk market), Pelabuhan (harbour), Kebun Teh (tea gardens),
  Stasiun Tua (old station), Kampung Nelayan (fishing village), Alun-Alun (town square)
- **72 registered differences** (12 + 14 + 12 + 10 + 12 + 12): objects missing, objects
  added, colours changed, objects shifted, signs relabelled — each one named in the source
- **Dozens of drawn objects per panel**: striped market stalls, boats with sails, a
  lighthouse, a steam train, stilt houses, a fountain, lanterns, people, cats, bicycles,
  crates, barrels, baskets, string lights, gradient skies and textured ground
- **Giant FOUND counter** (`FOUND 7/12 • 5 LEFT`), scene name, timer, score and streak
  always on screen; gold numbered marker rings appear on **both** panels for every find
- **Scoring**: +100 per difference, streak bonus up to +80, time bonus +2/second left
- **3 hints per scene** — a pulsing ring around one still-hidden difference (−30 points)
- **Wrong clicks cost 5 seconds**, shake the panels, stamp a red ✕ and break your streak
- **1–3 stars per scene** (18 total), shown on the six-card level strip / star map,
  saved between visits
- **180 seconds per scene**, win panel with score breakdown, time-up retry
- Full keyboard play: aim reticle with arrow keys, click with Enter

## How to play

- **Click / tap** a difference in either panel (left ORIGINAL or right TWIN)
- **H** — spend a hint · **R** — restart scene · **1–6** — jump to a scene
- **Arrow keys** — move the aim reticle · **Enter / Space** — click where it points
  (Shift + arrows for fine aim)

## Run it

Static files only — serve the folder and open the game:

```sh
node serve.ts          # then open http://localhost:8080
```

`game/index.html` is the entry point; the game lives in `game/src/` (`config.js`,
`random.js`, `scenes.js`, `world.js`, `render.js`, `input.js`, `shots.js`, `main.js`).
Screenshot scenes: `?shot=hunt|harbor|tea|almost&seed=1` stage frozen mid-hunt frames,
and `window.__autopilot()` wins all six scenes by clicking every registered difference
through the player's own click handler.
