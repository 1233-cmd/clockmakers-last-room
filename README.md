# clockmakers-last-room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/1233-cmd/clockmakers-last-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/1233-cmd/clockmakers-last-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Milk Frog's Midnight Store** — a complete point-and-click escape room in
one bright frame, built for the make.fun escape room bounty. Midnight, the
cheeriest convenience store in town, and its front door has just locked itself.
Tuantuan, the yellow milk-frog clerk in black glasses and headphones, smiles
from behind the counter while you chain three locks before sunrise: a register
keypad whose code hides in plain sight on the shelf price tags (ordered by
Tuantuan's shopping list), a fridge with three icon dials (the member card
remembers star → moon → melon), and a brass key frozen in ice that only the
microwave can free. Inventory, lock tracker, hints, timer, synthesized sound
effects, no assets, no network: pure canvas vector art that plays offline.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Click objects to examine them, click an inventory item to hold it, then click
where to use it. Talk to Tuantuan for nudges. `H` for a hint, `Esc` to close a
close-up, digits type into the keypad, `1`–`3` turn the fridge dials.

## Layout

- `game/` — the playable game (static files, zero dependencies)
  - `game/src/main.js` — state, puzzle chain, input
  - `game/src/render.js` — all canvas drawing: store, Tuantuan, overlays, inventory
  - `game/src/audio.js` — WebAudio sound effects synthesized in code
- `screenshots/` — real browser captures of the game (`?shot=cover|keypad|dial|win`)
- `main.ts` — Node 22 entrypoint that copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, copied unchanged

## Run the entrypoint

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
