# Box-office mogul

A film studio strategy game: a solo season against seven computer studios, or online leagues of up to 8 people with computers in the empty seats. Coins are demo only: never bought, never cashed out. All films, directors and studios are fictional.

- `public/engine.js`: the rules, shared by browser and server. `move()` checks every choice a person makes.
- `public/index.html`: the game page
- `api/league.js`: the league server; `_rules.js` runs leagues and hides secrets, `_store.js` keeps them in Postgres

Online leagues need a Postgres database in `DATABASE_URL`. The table is created on first use.

## Test locally

Start Postgres and run `npm install`, then `DATABASE_URL=postgres://... node tests/dev-server.js`. In a second terminal run `node tests/rules.js`, `node tests/api.js`, `node tests/engine.js 0 human`, `node tests/ui.js` and `node tests/online.js` (the last two need Playwright).
