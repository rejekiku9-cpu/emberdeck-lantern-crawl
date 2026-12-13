# EMBERDECK

A make.fun competition entry: **best-roguelike-deckbuilder-game** — a lantern-lit card crawl, pure HTML5 (canvas + ES modules, zero dependencies, zero network).

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rejekiku9-cpu/emberdeck-lantern-crawl/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rejekiku9-cpu/emberdeck-lantern-crawl/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

## The game

EMBERDECK is a roguelike deckbuilder in the Slay-the-Spire vein, rendered entirely on a 2D canvas:

- **Map crawl** — climb 8 floors of a branching lantern-lit map: combats, elites, treasure, rest sites, a shop and a boss.
- **Card combat** — energy-based turns, Block, Weak/Vulnerable, Poison, enemy intent telegraphs and floating damage numbers.
- **Deckbuilding** — pick 1 of 3 reward cards after each fight, buy cards at the shop, upgrade at rest sites (Smith).
- **Relics** — treasure nodes grant run-altering relics.
- **Procedural everything** — seeded RNG generates the map, enemy pools and shop stock every run.

Controls: `Enter` start · number keys `1`–`5` play cards · `E` end turn · click map nodes / reward cards / shop items · `R` rest / restart · `Q` leave shop.

## Run

No build step, no dependencies:

```
node serve.ts        # serves game/ on http://localhost:8080
```

or open `game/index.html` directly, or `MAKEFUN_OUTPUT_DIR=out node main.ts` to produce the make.fun dossier.

## Screenshots

Real gameplay captures in `screenshots/`: combat with enemy intent + damage numbers, the map, a card reward, the shop.

## License

MIT — see [LICENSE](LICENSE).
