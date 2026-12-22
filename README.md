# THE SLUICE HOUSE — spin 3 wheels, drain 4 flooded chambers, escape up the stairs

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/nnt94/sluice-house-makefun/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/nnt94/sluice-house-makefun/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

The canal keeper locked the sluice house and went home. The river did
not. Water is climbing the stairs, four chambers are flooded to the
knees, and the only way out is the iron stair door at the top — held
shut by water pressure until every chamber is drained.

The whole house fits in one frame: four flooded chambers in a row,
three great sluice wheels, a brass tide gauge with a trembling needle,
a pressure door, and a keeper's bench of tools. Spin the wheels in the
order the gauge chart shows, read the falling water in each chamber,
fish the crank handle out of Chamber 2, oil the seized third wheel,
drop the pressure, and climb out before the stairs drown.

Everything is drawn in code on one canvas: rising animated water with
foam and reflections, turning spoked wheels, a live gauge needle,
bubbles, dripping pipes and a cat asleep on the dry beam. A WebAudio
synth gurgles, creaks and clanks. No image files, no libraries, no
network.

## How to play

- **Mouse** — click chambers, wheels, tools and the gauge to inspect,
  take and use them.
- **1–6** select an inventory item, then click where to use it.
- **H** hint, **R** reset, **M** sound, **Tab / Enter** cycle and
  trigger hotspots.
- Drain all **4 chambers** with the **3 sluice wheels**, then open
  the stair door and escape.

Open `game/index.html` in a desktop browser — it plays offline from
its own files. `main.ts` (Node 22) writes `game/`, `screenshots/`
and `dossier.json` to the output directory for the make.fun harness.
