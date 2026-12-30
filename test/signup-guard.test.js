import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startServer } from '../src/server.js';
import { signupLimit } from '../src/signup-limit.js';
import { validateContributor } from '../scripts/contributor-rules.js';

async function fixture(t) {
  const server = await startServer({ port: 0 });
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const send = (body, type = 'application/json') =>
    fetch(base + '/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': type },
      body,
      duplex: 'half',
    });
  return { send, base };
}

const valid = {
  name: 'देव कुमार',
  email: 'Dev@example.org',
  username: 'dev-kumar',
  password: 'test pass',
  skills: ['C++', 'C#'],
};

test('malformed, oversized and unsupported signup requests fail before creating a member', async (t) => {
  const { send, base } = await fixture(t);
  assert.equal((await send('null')).status, 400);
  assert.equal((await send('[')).status, 400);
  assert.equal((await send('{}', 'text/plain')).status, 415);
  assert.equal((await send('x'.repeat(16385))).status, 413);
  async function* chunks() {
    yield 'a'.repeat(16000);
    yield 'b'.repeat(400);
  }
  assert.equal((await send(chunks())).status, 413);
  for (const fields of [
    { name: '<b>Dev</b>' },
    { name: 'Dev\u202eTest' },
    { skills: ['x'.repeat(41)] },
    { password: 'x'.repeat(257) },
    { role: 'owner' },
  ]) {
    assert.equal((await send(JSON.stringify({ ...valid, ...fields }))).status, 422);
  }
  const response = await fetch(base + '/api/members');
  assert.deepEqual(await response.json(), { members: [] });
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('parallel signups with the same canonical email only create one account', async (t) => {
  const { send, base } = await fixture(t);
  const results = await Promise.all([
    send(JSON.stringify(valid)),
    send(JSON.stringify({ ...valid, email: ' dev@example.org ', username: 'another' })),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  const { members } = await (await fetch(base + '/api/members')).json();
  assert.equal(members.length, 1);
  assert.equal(members[0].name, valid.name);
  assert.deepEqual(members[0].skills, valid.skills);
  assert.equal(members[0].email, undefined);
  assert.equal(members[0].passwordHash, undefined);
});

test('signup throttling has isolated windows, a retry hint and does not block reads', async (t) => {
  const take = signupLimit();
  for (let i = 0; i < 12; i++) assert.equal(take('one', 0), 0);
  assert.equal(take('one', 1000), 59);
  assert.equal(take('two', 1000), 0);
  assert.equal(take('one', 60000), 0);
  const { send, base } = await fixture(t);
  for (let i = 0; i < 12; i++) assert.equal((await send('{}')).status, 422);
  const limited = await send('{}');
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('Retry-After')) > 0);
  assert.equal((await fetch(base + '/api/health')).status, 200);
});

test('static files revalidate without transferring unchanged content', async (t) => {
  const { base } = await fixture(t);
  const response = await fetch(base + '/app.js');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  const etag = response.headers.get('etag');
  assert.ok(etag);
  assert.equal((await fetch(base + '/app.js', { headers: { 'If-None-Match': etag } })).status, 304);
});

test('profile URL checks stay aligned with dashboard import', () => {
  for (const avatarUrl of [
    'https://user@example.org',
    'https://example.org/a b',
    'https://example.org/' + 'x'.repeat(2048),
  ]) {
    assert.ok(validateContributor({ github: 'dev', name: 'Dev', avatarUrl }, 'dev').length);
  }
});
