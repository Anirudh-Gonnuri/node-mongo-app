const test = require('node:test');
const assert = require('node:assert');
const { createApp, validateNote } = require('../src/app');

function memoryStore({ dbUp = true } = {}) {
  const notes = [];
  return {
    ping: async () => { if (!dbUp) throw new Error('down'); },
    list: async () => [...notes].reverse(),
    add: async (text) => { const n = { text, createdAt: new Date() }; notes.push(n); return n; },
  };
}

async function withServer(store, fn) {
  const server = createApp(store).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await fn(base); } finally { server.close(); }
}

test('validateNote rejects empty and long text', () => {
  assert.ok(validateNote({ text: '  ' }).error);
  assert.ok(validateNote({ text: 'x'.repeat(201) }).error);
  assert.deepStrictEqual(validateNote({ text: ' hi ' }), { text: 'hi' });
});

test('health reports db state', async () => {
  await withServer(memoryStore(), async (base) => {
    const r = await fetch(`${base}/health`);
    assert.strictEqual(r.status, 200);
    assert.deepStrictEqual(await r.json(), { status: 'ok', db: 'up' });
  });
  await withServer(memoryStore({ dbUp: false }), async (base) => {
    assert.strictEqual((await fetch(`${base}/health`)).status, 503);
  });
});

test('notes can be created and listed', async () => {
  await withServer(memoryStore(), async (base) => {
    const post = await fetch(`${base}/api/notes`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'hello' }),
    });
    assert.strictEqual(post.status, 201);
    const list = await (await fetch(`${base}/api/notes`)).json();
    assert.strictEqual(list[0].text, 'hello');
    const page = await (await fetch(`${base}/`)).text();
    assert.match(page, /hello/);
    assert.match(page, /1 note saved/);
  });
});

test('html in notes is escaped', async () => {
  await withServer(memoryStore(), async (base) => {
    await fetch(`${base}/api/notes`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: '<b>x</b>' }),
    });
    const page = await (await fetch(`${base}/`)).text();
    assert.match(page, /&lt;b&gt;x&lt;\/b&gt;/);
  });
});
