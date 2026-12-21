# clockmakers-last-room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/1233-cmd/clockmakers-last-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/1233-cmd/clockmakers-last-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Last Room** — a complete point-and-click escape room in a single
lamplit frame, built for the make.fun escape room bounty. You wake in a clockmaker's
study locked three ways: a keypad drawer, a dial safe hidden behind a painting, and a
door with three symbol rings and a crystal keyhole. Every clue is hidden in plain
sight — a tower clock frozen at 7:24, three numbered book spines, sun/moon/star carved
into a picture frame. Inventory, hints, timer, synthesized sound effects, no assets,
no network: pure canvas vector art that plays offline.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Click objects to examine them, click an inventory item to hold it, then click where to
use it. `H` for a hint, `Esc` to close a close-up, digits type into the keypad.

## Layout

- `game/` — the playable game (static files, zero dependencies)
  - `game/src/main.js` — state, puzzle chain, input
  - `game/src/render.js` — all canvas drawing: room, overlays, inventory
  - `game/src/audio.js` — WebAudio sound effects synthesized in code
- `screenshots/` — real browser captures of the game (`?shot=cover|keypad|safe|win`)
- `main.ts` — Node 22 entrypoint that copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, copied unchanged

## Run the entrypoint

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
