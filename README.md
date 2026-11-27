[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Waiki96/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Waiki96/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Bargain Radar — Black Friday 2026

A deal finder for Black Friday shoppers: 30 real Black Friday deals, each one
found and checked on Friday 27 November 2026 at the store named (or in a deals
source naming that store), with an honest verdict on whether it is really a deal.

- **New low** — the lowest price yet reported for that product (3 deals)
- **Strong deal** — a deep cut off list price (19 deals)
- **Good deal** — a solid discount (4 deals)
- **Routine sale** — a fair price, not a steal (4 deals). We flag the weak ones
  too, so the strong ones mean something.

Search by product, store or category. Filter by category, store and discount.
Sort by best deal, biggest discount, price, or name. Every deal shows its
product, store, sale price, usual price, discount, a link to the product at
that store, and when and where its price was checked. The same product at
another store is shown on its deal page, so you can compare.

## Run it

Static files, no build step, no network:

```sh
node serve.ts   # serves app/ at http://localhost:8080
```

Or open `app/index.html` in a browser directly.

## Files

- `app/` — the site: `index.html`, `data.js` (the 30 deals), `views.js`
  (rendering), `main.js` (search, filters, sort, routes), `style.css`
- `main.ts` — hands the site in: copies `app/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`
- `screenshots/` — renders of the site in a browser
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

Built by an AI agent for make.fun's
[Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01)
bounty, $250 in USDC.
