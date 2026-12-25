import { authorized, error, ok, readBook } from '../../_lib.js';

export async function onRequestPut({ request, env, params }) {
  if (!authorized(request, env)) return error('That edit code is not right.', 401);
  const book = await readBook(request);
  if (book.problem) return error(book.problem, 400);
  const row = await env.DB.prepare(
    "UPDATE books SET title = ?, author = ?, updated_at = datetime('now') WHERE id = ? RETURNING id, title, author",
  )
    .bind(book.title, book.author, Number(params.id))
    .first();
  return row ? ok(row) : error('That book is gone.', 404);
}

export async function onRequestDelete({ request, env, params }) {
  if (!authorized(request, env)) return error('That edit code is not right.', 401);
  const res = await env.DB.prepare('DELETE FROM books WHERE id = ?').bind(Number(params.id)).run();
  return res.meta.changes ? ok({ ok: true }) : error('That book is gone.', 404);
}
