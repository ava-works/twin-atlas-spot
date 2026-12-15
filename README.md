[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ava-works/twin-atlas-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ava-works/twin-atlas-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

# Twin Atlas — 60 scenes, 10 worlds, 720 differences, 4 modes

A spot-the-difference game drawn entirely in code. Ten illustrated worlds —
Harbor Dawn, Pinewood Village, Desert Bazaar, Snowcap Town, Autumn Orchard,
Sakura Garden, Alpine Lake, Coral Cove, Clockwork City and Neon Night
Market — hold six named scenes each. Every scene paints 74 to 107 props
in three depth rows plus a scatter of small details, then hides exactly 12
differences in its twin: 720 differences across the campaign, one of each of
the 12 mutation kinds per scene (vanished, recoloured, grown, shrunk,
flipped, shifted, striped, re-signed, shaded, doubled, tilted,
re-windowed).

## How it plays

- Two near-identical pictures side by side; click either one to mark a
  difference. Found differences ring in coral on both panels with a check
  badge, particles and a chime that climbs with your combo.
- A big counter shows how many differences remain, with a pip for each one.
- The clock bar drains and turns coral under 30 seconds; a wrong mark costs
  8 seconds and one of five hearts.
- Hints ring one unfound difference in gold on both pictures, for 60 points.
- Difficulty climbs across all 60 scenes: denser scenes, subtler mutations,
  shorter clocks, fewer hints, from Gentle to Master.
- Four modes: Campaign (60 scenes, 180 stars, unlocks), Blitz 90s (chained
  scenes, +18 seconds per clear), Zen (no clock, no hearts) and Daily Twin
  (one seeded scene a day).
- Keyboard play: arrow keys move the ring, Enter marks, Tab swaps panel,
  H hints, P pauses. Progress and stars persist on the machine.

## Source outline

- `game/src/worlds.js` — the ten worlds, sixty scene names, difficulty curve
- `game/src/scene-generator.js` — seeded scene layouts and painted backdrops
- `game/src/prop-painter.js` — forty prop painters, all art drawn in code
- `game/src/difference-forge.js` — the twelve mutation kinds and placement
- `game/src/hunt-engine.js` — marking, combo scoring, hearts, hints, clock
- `game/src/hud.js` — remaining counter, pips, timer bar, banner, results
- `game/src/screens.js` — atlas map, world cards, mode picker
- `game/src/progress.js` — stars, unlocks, saved progress
- `game/src/audio.js` — synthesised chimes, no audio files
- `game/src/main.js` — stage painting, input, modes, screenshot states
- `main.ts` — copies `game/` and `screenshots/` out and writes the dossier

## Run it

Serve `game/` with any static server and open `index.html`, or open the file
directly in desktop Chrome. No network, no build step, no external assets.
