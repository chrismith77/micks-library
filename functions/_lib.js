// Shared helpers for the books API.
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export const error = (message, status) => json({ error: message }, status);
export const ok = json;

// Constant-time-ish comparison of the shared edit code.
export function authorized(request, env) {
  const given = request.headers.get('x-edit-code') || '';
  const expected = env.EDIT_CODE || '';
  if (!expected || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

export async function readBook(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return { problem: 'Send JSON.' };
  }
  const title = String(body.title ?? '').trim().replace(/\s+/g, ' ');
  const author = String(body.author ?? '').trim().replace(/\s+/g, ' ');
  if (!title) return { problem: 'A title is needed.' };
  if (title.length > 300 || author.length > 200) return { problem: 'That is too long.' };
  return { title, author };
}
