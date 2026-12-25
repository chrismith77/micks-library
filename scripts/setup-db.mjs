// One-time setup: creates the books table and loads the starting list if it is empty.
// Usage: DATABASE_URL="postgres://..." npm run db:setup
import { readFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL to your Neon connection string first.');
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);
const file = (name) => readFileSync(new URL(`../db/${name}`, import.meta.url), 'utf8');

await sql.query(file('schema.sql'));
const [{ count }] = await sql`SELECT count(*)::int AS count FROM books`;
if (count === 0) {
  await sql.query(file('seed.sql'));
  console.log('Created the table and added the starting books.');
} else {
  console.log(`The table already has ${count} books, so nothing was added.`);
}
