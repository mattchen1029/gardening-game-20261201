# gardening-game-20261201

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/mattchen1029/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/mattchen1029/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunpatch Garden** — a 2D gardening game. You inherit a patch of grass and
three seasons to turn it into a market garden: till beds with the hoe, plant
radish, carrot, sunflower and pumpkin seeds, water them every day with the
can, pull the weeds that sprout overnight, and harvest ripe crops into your
basket. Sell at the market and earn 400 coins before the Harvest Festival on
Day 21. Every crop pays double in its favourite season, rain waters all beds
for free, and a crop left dry two days in a row withers — so the real game is
choosing what to plant now against what the season rewards.

The whole game is hand-written canvas 2D with tiny WebAudio synth sounds —
no libraries, no assets, no network. The season calendar, seed shop, harvest
basket and festival goal are always on screen.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## How to play

- **Hoe (1)** — till an empty grass bed so it can be planted; hoe weeds and withered crops away.
- **Seeds (2–5)** — plant radish, carrot, sunflower or pumpkin on a tilled bed. Seeds cost coins.
- **Watering can (6)** — water planted beds daily or crops stall; the can holds 8 waters, refill at the well (or press R).
- **Harvest basket (7)** — pick ripe crops, then SELL ALL in the basket panel.
- **Space** — end the day. Rain waters everything for free.
- **Goal** — earn 400 coins by the Harvest Festival on Day 21.

## Entry

Built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).
