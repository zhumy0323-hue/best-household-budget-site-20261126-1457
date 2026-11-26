# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zhumy0323-hue/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zhumy0323-hue/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger is a household budget keeper for the Linden family that runs entirely offline in the browser: a live monthly dashboard, a transactions ledger you can add to, edit and delete, per-category budget limits with over-budget warnings, savings goals you can contribute to, and October-vs-November reports with hand-drawn charts — all saved in localStorage, no account, no network.

## Run it

```sh
node main.ts
```

With `MAKEFUN_OUTPUT_DIR` set (or `/output` by default) the program copies `app/` and `screenshots/` into the output directory and writes `dossier.json` there. To look at the site itself, serve `app/` with any static server and open `index.html` — it needs no build step and no network access.

## What is inside

- `app/` — the site: `index.html`, `style.css`, `app.js` (routing, rendering, charts) and `data.js` (the Linden household's October and November 2026 demo books).
- `screenshots/` — four real renders of the site: dashboard, transactions, reports, and the dashboard at phone size.
- `main.ts` — the entry program (Node 22, standard library only) that hands the site in.
- `vendor/makefun-frontend.ts` — the make.fun library, copied from the kit unchanged.
