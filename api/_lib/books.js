// Request handlers for the books API. `sql` is a tagged-template query function
// that resolves to an array of rows (the Neon driver's shape).

const send = (res, status, data) => {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(data));
};

// Constant-time-ish comparison of the shared edit code.
function authorized(req, expected) {
  const given = String(req.headers['x-edit-code'] || '');
  if (!expected || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

function readBook(req) {
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== 'object') return { problem: 'Send JSON.' };
  const title = String(body.title ?? '').trim().replace(/\s+/g, ' ');
  const author = String(body.author ?? '').trim().replace(/\s+/g, ' ');
  if (!title) return { problem: 'A title is needed.' };
  if (title.length > 300 || author.length > 200) return { problem: 'That is too long.' };
  return { title, author };
}

export function createHandlers(sql, editCode) {
  const guard = (req, res) => {
    if (authorized(req, editCode)) return true;
    send(res, 401, { error: 'That edit code is not right.' });
    return false;
  };

  return {
    async collection(req, res) {
      if (req.method === 'GET') {
        return send(res, 200, await sql`SELECT id, title, author FROM books ORDER BY lower(title)`);
      }
      if (req.method === 'POST') {
        if (!guard(req, res)) return;
        const book = readBook(req);
        if (book.problem) return send(res, 400, { error: book.problem });
        const [row] = await sql`INSERT INTO books (title, author) VALUES (${book.title}, ${book.author}) RETURNING id, title, author`;
        return send(res, 201, row);
      }
      res.setHeader('allow', 'GET, POST');
      send(res, 405, { error: 'Method not allowed.' });
    },

    async item(req, res) {
      const id = Number(req.query.id);
      if (!Number.isInteger(id)) return send(res, 404, { error: 'That book is gone.' });
      if (req.method === 'PUT') {
        if (!guard(req, res)) return;
        const book = readBook(req);
        if (book.problem) return send(res, 400, { error: book.problem });
        const [row] = await sql`UPDATE books SET title = ${book.title}, author = ${book.author}, updated_at = now() WHERE id = ${id} RETURNING id, title, author`;
        return row ? send(res, 200, row) : send(res, 404, { error: 'That book is gone.' });
      }
      if (req.method === 'DELETE') {
        if (!guard(req, res)) return;
        const rows = await sql`DELETE FROM books WHERE id = ${id} RETURNING id`;
        return rows.length ? send(res, 200, { ok: true }) : send(res, 404, { error: 'That book is gone.' });
      }
      res.setHeader('allow', 'PUT, DELETE');
      send(res, 405, { error: 'Method not allowed.' });
    },
  };
}
