# Tiffle's Library

A one-page list of every book Dad owns, so nobody buys him a duplicate. Sort by title or author, search, and add, edit or remove books.

- **Site:** Astro, built to static files (`src/pages/index.astro`, `src/styles/`).
- **API:** Vercel serverless functions in `api/books`.
- **Database:** Neon Postgres. Neon's free plan does not pause or delete projects for inactivity. The database sleeps after a few minutes of no use and wakes on the next visit.
- **Seed:** `db/seed.sql` holds the 110 books from the original spreadsheet.
- **Editing:** anyone with the link can read the list. Writes need the shared `EDIT_CODE` secret, entered once per browser.

## Deploy (free, one time)

1. In Vercel, choose Add New Project and import this repo. The Astro preset is detected, so keep the defaults and deploy.
2. In the project, open Storage, add a Neon Postgres database, and connect it to the project. This adds `DATABASE_URL` to the project's environment variables.
3. In Settings, Environment Variables, add `EDIT_CODE` with the family code. Redeploy so it applies.
4. Create the table and load the books once, from your computer. Copy `DATABASE_URL` from the Vercel environment variables, then run:

   ```sh
   npm install
   DATABASE_URL="postgres://..." npm run db:setup
   ```

   Or paste `db/schema.sql`, then `db/seed.sql`, into the Neon SQL editor. Running it twice never duplicates the books.

## Run and test locally

```sh
npm install
npm test                      # API tests against an in-memory Postgres
npm run build && node test/server.js   # the real site and API at http://localhost:8788, edit code "letmein"
```

`npm run dev` serves the page design only. For the API against a real Neon database, use `vercel dev`.
