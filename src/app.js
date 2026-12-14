// Express app factory. The notes store is injected so the app can be tested without MongoDB.
const express = require('express');

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function validateNote(body) {
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text) return { error: 'text is required' };
  if (text.length > 200) return { error: 'text must be at most 200 characters' };
  return { text };
}

function renderPage(notes) {
  const items = notes
    .map((n) => `<li>${escapeHtml(n.text)} <small>${new Date(n.createdAt).toLocaleString('en-IN')}</small></li>`)
    .join('');
  return `<!doctype html>
<html><head><meta charset="utf-8"><title>Notes</title>
<style>body{font-family:Segoe UI,sans-serif;max-width:640px;margin:40px auto;color:#222}
h1{color:#2e7d32}input{padding:8px;width:70%}button{padding:8px 16px}li{padding:4px 0}small{color:#888;margin-left:8px}.count{color:#555}</style></head>
<body><h1>Notes</h1>
<p class="count">${notes.length} note${notes.length === 1 ? '' : 's'} saved</p>
<form method="post" action="/notes"><input name="text" placeholder="Write a note" maxlength="200" required>
<button>Add</button></form>
<ul>${items || '<li><em>No notes yet</em></li>'}</ul>
</body></html>`;
}

function createApp(store) {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.get('/health', async (req, res) => {
    const db = await store.ping().then(() => 'up', () => 'down');
    res.status(db === 'up' ? 200 : 503).json({ status: db === 'up' ? 'ok' : 'degraded', db });
  });

  app.get('/', async (req, res, next) => {
    try {
      res.type('html').send(renderPage(await store.list()));
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/notes', async (req, res, next) => {
    try {
      res.json(await store.list());
    } catch (err) {
      next(err);
    }
  });

  const create = async (req, res, next) => {
    const result = validateNote(req.body);
    if (result.error) return res.status(400).json({ error: result.error });
    try {
      const note = await store.add(result.text);
      return req.path === '/notes' ? res.redirect(303, '/') : res.status(201).json(note);
    } catch (err) {
      return next(err);
    }
  };
  app.post('/api/notes', create);
  app.post('/notes', create);

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  });
  return app;
}

module.exports = { createApp, validateNote, renderPage };
