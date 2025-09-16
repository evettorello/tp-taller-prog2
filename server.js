// server.js — versión estable (copia completa)

const http = require('http');
const fs   = require('fs');
const path = require('path');
const { URL } = require('url');

class Concept {
  constructor(id, title, description) {
    this.id = id;
    this.title = title;
    this.description = description;
  }
}

let concepts = [];
let nextId = 1;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function sendJSON(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function serveStatic(req, res) {
  const file = req.url === '/' ? '/index.html' : req.url;
  const filePath = path.join(__dirname, 'public', file);
  const ext = path.extname(filePath);
  const type = MIME[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': type });
    res.end(data);
  });
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); }
      catch { reject(new Error('Invalid JSON')); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  // --- CORS + preflight ---
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }
  // ------------------------

  const url = new URL(req.url, `http://${req.headers.host}`);
  const method = req.method;

  // normalizamos barra final
  let pathname = url.pathname;
  if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);

  const isCollection = pathname === '/api/concepts';
  const idMatch = pathname.match(/^\/api\/concepts\/(\d+)$/);

  // --- API ---
  if (pathname.startsWith('/api/concepts')) {
    // GET /api/concepts
    if (method === 'GET' && isCollection) {
      return sendJSON(res, 200, concepts);
    }

    // GET /api/concepts/:id
    if (method === 'GET' && idMatch) {
      const id = Number(idMatch[1]);
      const item = concepts.find(c => c.id === id);
      return sendJSON(res, item ? 200 : 404, item || { error: 'Not found' });
    }

    // DELETE /api/concepts
    if (method === 'DELETE' && isCollection) {
      concepts = [];
      nextId = 1;
      return sendJSON(res, 200, { ok: true });
    }

    // DELETE /api/concepts/:id
    if (method === 'DELETE' && idMatch) {
      const id = Number(idMatch[1]);
      const before = concepts.length;
      concepts = concepts.filter(c => c.id !== id);
      return sendJSON(res, before !== concepts.length ? 200 : 404, { ok: before !== concepts.length });
    }

    // POST /api/concepts
    if (method === 'POST' && isCollection) {
      try {
        const body = await parseBody(req);
        const title = String(body.title || '').trim();
        const description = String(body.description || '').trim();
        if (!title || !description) {
          return sendJSON(res, 400, { error: 'title and description are required' });
        }
        const item = new Concept(nextId++, title, description);
        concepts.push(item);
        return sendJSON(res, 201, item);
      } catch {
        return sendJSON(res, 400, { error: 'Invalid JSON' });
      }
    }

    return sendJSON(res, 405, { error: 'Method/route not allowed' });
  }
  // --- estáticos ---
  return serveStatic(req, res);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
