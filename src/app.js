import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { signupLimit } from './signup-limit.js';
import { createHash } from 'node:crypto';
import { readJson, sendJson, RequestError } from './http.js';
import { hashPassword } from './password.js';
import { MemberStore } from './store.js';
import { validateSignup } from './validation.js';

const PUBLIC_DIR = fileURLToPath(new URL('../public/', import.meta.url));
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};
function normaliseSkills(skills) {
  const list = Array.isArray(skills) ? skills : String(skills || '').split(',');
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const skill = String(item).trim();
    const key = skill.toLowerCase();
    if (skill && !seen.has(key)) {
      seen.add(key);
      result.push(skill);
    }
  }
  return result;
}

/** Builds the request handler. A fresh store per app keeps tests isolated. */
export function createApp({ store = new MemberStore() } = {}) {
  const retryAfter = signupLimit();
  let hashing = 0;

  function conflict(email, username) {
    if (store.emailTaken(email)) {
      return {
        status: 409,
        body: { error: 'Email already registered', errors: { email: 'This email is already registered.' } },
      };
    }
    if (store.usernameTaken(username)) {
      return { status: 409, body: { error: 'Username taken', errors: { username: 'This username is taken.' } } };
    }
  }

  const routes = {
    'GET /api/health': () => ({ status: 200, body: { status: 'ok', members: store.size } }),

    'GET /api/members': () => ({ status: 200, body: { members: store.list() } }),

    'POST /api/signup': async (req, _url, res) => {
      const wait = retryAfter(req.socket.remoteAddress);
      if (wait || hashing >= 4) {
        req.resume();
        res.setHeader('Retry-After', wait || 3);
        return { status: 429, body: { error: 'Too many signup attempts.' } };
      }
      const input = await readJson(req);
      const errors = validateSignup(input);
      if (Object.keys(errors).length) return { status: 422, body: { error: 'Validation failed', errors } };
      const { name, username, skills } = input;
      const email = input.email.trim().toLowerCase();
      const existing = conflict(email, username);
      if (existing) return existing;

      // Recheck after reading the body, then bound expensive password work across clients.
      if (hashing >= 4) {
        res.setHeader('Retry-After', 3);
        return { status: 429, body: { error: 'Signup is busy.' } };
      }
      let passwordHash;
      hashing++;
      try {
        passwordHash = await hashPassword(input.password);
      } finally {
        hashing--;
      }
      // No await between the final check and insert in this single-process store.
      const race = conflict(email, username);
      if (race) return race;
      const member = store.add({ name: name.normalize('NFC'), email, username, skills: normaliseSkills(skills), passwordHash });
      return { status: 201, body: { member } };
    },
  };

  return async function handle(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
    );
    try {
      if (!URL.canParse(req.url, 'http://localhost')) throw new RequestError(400, 'Invalid URL.');
      const url = new URL(req.url, 'http://localhost');
      const route = routes[`${req.method} ${url.pathname}`];
      if (route) {
        const { status, body } = await route(req, url, res);
        return sendJson(res, status, body);
      }
      if (req.method === 'GET' && !url.pathname.startsWith('/api/')) return await serveStatic(url.pathname, req, res);
      return sendJson(res, 404, { error: 'Not found' });
    } catch (error) {
      if (error instanceof RequestError) {
        req.resume();
        return sendJson(res, error.status, { error: error.message });
      }
      console.error('DevCircle request failed', error.name);
      return sendJson(res, 500, { error: 'Internal server error' });
    }
  };
}

async function serveStatic(pathname, req, res) {
  const relative = normalize(pathname === '/' ? '/index.html' : pathname).replace(/^([/\\])+/, '');
  const file = join(PUBLIC_DIR, relative);
  if (!file.startsWith(PUBLIC_DIR)) return sendJson(res, 404, { error: 'Not found' });
  try {
    const content = await readFile(file);
    const etag = '"' + createHash('sha256').update(content).digest('hex') + '"';
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304);
      return res.end();
    }
    res.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(content);
  } catch {
    sendJson(res, 404, { error: 'Not found' });
  }
}
