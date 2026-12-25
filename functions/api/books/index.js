import { authorized, error, ok, readBook } from '../../_lib.js';

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare('SELECT id, title, author FROM books ORDER BY title COLLATE NOCASE').all();
  return ok(results);
}

export async function onRequestPost({ request, env }) {
  if (!authorized(request, env)) return error('That edit code is not right.', 401);
  const book = await readBook(request);
  if (book.problem) return error(book.problem, 400);
  const row = await env.DB.prepare('INSERT INTO books (title, author) VALUES (?, ?) RETURNING id, title, author')
    .bind(book.title, book.author)
    .first();
  return ok(row, 201);
}
