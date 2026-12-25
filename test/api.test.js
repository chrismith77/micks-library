import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from './server.js';

let s;
const auth = { 'content-type': 'application/json', 'x-edit-code': 'letmein' };
before(async () => { s = await startServer(); });
after(() => s.close());

test('lists the 110 seeded books, sorted by title', async () => {
  const books = await (await fetch(`${s.url}/api/books`)).json();
  assert.equal(books.length, 110);
  assert.equal(books[0].title, 'A Brief History of Time');
  assert.ok(books.some((b) => b.title === 'Beyond Einstein'));
});

test('writes need the edit code', async () => {
  const body = JSON.stringify({ title: 'Nope', author: '' });
  assert.equal((await fetch(`${s.url}/api/books`, { method: 'POST', body })).status, 401);
  assert.equal((await fetch(`${s.url}/api/books`, { method: 'POST', body, headers: { ...auth, 'x-edit-code': 'wrong' } })).status, 401);
});

test('add, edit and delete a book', async () => {
  const add = await fetch(`${s.url}/api/books`, { method: 'POST', headers: auth, body: JSON.stringify({ title: '  Test   Orbit ', author: 'Zed, Zoe' }) });
  assert.equal(add.status, 201);
  const book = await add.json();
  assert.equal(book.title, 'Test Orbit');

  const put = await fetch(`${s.url}/api/books/${book.id}`, { method: 'PUT', headers: auth, body: JSON.stringify({ title: 'Test Orbit 2', author: 'Zed, Zoe' }) });
  assert.equal((await put.json()).title, 'Test Orbit 2');

  assert.equal((await fetch(`${s.url}/api/books/${book.id}`, { method: 'DELETE', headers: auth })).status, 200);
  assert.equal((await fetch(`${s.url}/api/books/${book.id}`, { method: 'DELETE', headers: auth })).status, 404);
  assert.equal((await (await fetch(`${s.url}/api/books`)).json()).length, 110);
});

test('rejects an empty title', async () => {
  const res = await fetch(`${s.url}/api/books`, { method: 'POST', headers: auth, body: JSON.stringify({ title: ' ', author: 'x' }) });
  assert.equal(res.status, 400);
});
