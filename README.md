# SNIPE LIST — Black Friday deal finder

149 real Black Friday deals price-checked today (28 Nov 2026), each with its store, sale price, usual price, discount, an honest verdict (true low / strong / routine / weak / price unverified), the source feed and the time it was checked. Search, filters (category, store, minimum discount, verdict), deal-score sorting and per-store comparison on deal detail.

Built as an entry for [make.fun's Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/dewarizha-byte/makefun-snipe-list/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/dewarizha-byte/makefun-snipe-list/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

## Run

Any static server with `app/` at its root (e.g. `node serve.ts`), then open the served root. No build step, no network requests: vanilla ES modules, deals live in `app/data/deals.js`.

- `main.ts` hands the entry in (copies `app/` + `screenshots/` and writes the dossier).
- `makefun.mjs` (kit CLI) bundles and submits.
