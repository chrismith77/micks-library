# Mick's Library

A one-page list of every book Dad owns, so nobody buys him a duplicate. Sort by title or author, search, and add, edit or remove books.

- **Site:** Astro, built to static files (`src/pages/index.astro`, `src/styles/`).
- **API:** Cloudflare Pages Functions in `functions/api/books`.
- **Database:** Cloudflare D1 (SQLite). Unlike Supabase's free tier, D1 never pauses for inactivity, so a list that is rarely updated stays online.
- **Seed:** `migrations/0002_seed.sql` holds the 110 books from the original spreadsheet.
- **Editing:** anyone with the link can read the list. Writes need the shared `EDIT_CODE` secret, entered once per browser.

## Deploy (free, one time)

1. In the Cloudflare dashboard, create a free account, then run `npx wrangler login` locally.
2. Create the database: `npx wrangler d1 create micks-library`. Paste the printed `database_id` into `wrangler.toml`.
3. Load the schema and books: `npm run db:remote`.
4. In Cloudflare, go to Workers & Pages, create a Pages project connected to this repo with build command `npm run build` and output directory `dist`.
5. In that project's settings, bind the D1 database to the variable name `DB` (Production), and add a secret named `EDIT_CODE` with the family code.
6. Redeploy once so the binding and secret apply.

## Run locally

```sh
npm install
echo 'EDIT_CODE=letmein' > .dev.vars   # already git-ignored
npm run db:local
npm run cf:dev                          # http://localhost:8788
```

`npm run dev` serves the page only; the API needs `npm run cf:dev`.
