import test from 'node:test'
import assert from 'node:assert/strict'
import { createBackend } from '../src/server.js'
import { sessions } from '../src/fake-data/sessions.js'

const EVENT = 'codefreeze-2025'
const HAL = 'application/hal+json; charset=utf-8'
const PROBLEM = 'application/problem+json; charset=utf-8'

test('GET /api is the entry point and links every event to its resources', async (t) => {
  const { baseUrl, port } = await startServer(t)

  const res = await fetch(`${baseUrl}/api`)

  assert.equal(res.status, 200)
  assert.equal(res.headers.get('content-type'), HAL)
  const body = await res.json()
  assert.deepEqual(body._links.self, { href: '/api' })
  const event = body._embedded.events.find((e) => e.eventId === EVENT)
  assert.equal(event.name, 'CodeFreeze 2025')
  assert.deepEqual(event._links, {
    self: { href: `/api/schedule/${EVENT}` },
    schedule: { href: `/api/schedule/${EVENT}` },
    sessions: { href: `/api/sessions/${EVENT}` },
    'live-updates': { href: `ws://127.0.0.1:${port}/ws/sessions/${EVENT}` },
  })
})

test('GET schedule links to its sessions and live feed', async (t) => {
  const { baseUrl, port } = await startServer(t)

  const res = await fetch(`${baseUrl}/api/schedule/${EVENT}`)

  assert.equal(res.status, 200)
  assert.equal(res.headers.get('content-type'), HAL)
  const body = await res.json()
  assert.equal(body.eventId, EVENT)
  assert.deepEqual(body._links, {
    self: { href: `/api/schedule/${EVENT}` },
    sessions: { href: `/api/sessions/${EVENT}` },
    'live-updates': { href: `ws://127.0.0.1:${port}/ws/sessions/${EVENT}` },
  })
})

test('GET sessions collection embeds sessions that link to themselves', async (t) => {
  const { baseUrl, port } = await startServer(t)

  const res = await fetch(`${baseUrl}/api/sessions/${EVENT}`)

  assert.equal(res.status, 200)
  assert.equal(res.headers.get('content-type'), HAL)
  const body = await res.json()
  assert.deepEqual(body._links, {
    self: { href: `/api/sessions/${EVENT}` },
    schedule: { href: `/api/schedule/${EVENT}` },
    'live-updates': { href: `ws://127.0.0.1:${port}/ws/sessions/${EVENT}` },
  })
  assert.equal(body._embedded.sessions.length, sessions[EVENT].length)
  assert.deepEqual(body._embedded.sessions[0]._links, {
    self: { href: `/api/sessions/${EVENT}/cf25-1` },
    collection: { href: `/api/sessions/${EVENT}` },
    schedule: { href: `/api/schedule/${EVENT}` },
  })
})

test('GET a single session returns it, unknown session is a 404 problem', async (t) => {
  const { baseUrl } = await startServer(t)

  const res = await fetch(`${baseUrl}/api/sessions/${EVENT}/cf25-1`)
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('content-type'), HAL)
  const body = await res.json()
  assert.equal(body.id, 'cf25-1')
  assert.deepEqual(body._links.self, { href: `/api/sessions/${EVENT}/cf25-1` })

  const missing = await fetch(`${baseUrl}/api/sessions/${EVENT}/no-such-session`)
  assert.equal(missing.status, 404)
  assert.equal(missing.headers.get('content-type'), PROBLEM)
  assert.deepEqual(await missing.json(), {
    type: 'about:blank',
    title: 'Not Found',
    status: 404,
    detail: `Unknown sessionId "no-such-session" for event "${EVENT}"`,
  })
})

test('PUT that creates returns 201 with Location, PUT that replaces returns 200', async (t) => {
  const { baseUrl } = await startServer(t)
  const sessionId = 'rest-put-create'
  t.after(() => removeSession(sessionId))
  const url = `${baseUrl}/api/sessions/${EVENT}/${sessionId}`

  const created = await put(url, { title: 'New', day: 'Friday' })
  assert.equal(created.status, 201)
  assert.equal(created.headers.get('location'), `/api/sessions/${EVENT}/${sessionId}`)
  assert.equal(created.headers.get('content-type'), HAL)
  assert.equal((await created.json())._links.self.href, `/api/sessions/${EVENT}/${sessionId}`)

  const replaced = await put(url, { title: 'Replaced', day: 'Friday' })
  assert.equal(replaced.status, 200)
  assert.equal(replaced.headers.get('location'), null)
})

test('PUT ignores _links sent by the client', async (t) => {
  const { baseUrl } = await startServer(t)
  const sessionId = 'rest-put-links'
  t.after(() => removeSession(sessionId))

  await put(`${baseUrl}/api/sessions/${EVENT}/${sessionId}`, {
    title: 'With links',
    day: 'Friday',
    _links: { self: { href: '/somewhere/else' } },
  })

  const stored = sessions[EVENT].find((s) => s.id === sessionId)
  assert.equal('_links' in stored, false)
})

test('PUT with a non-JSON Content-Type is 415', async (t) => {
  const { baseUrl } = await startServer(t)

  const res = await fetch(`${baseUrl}/api/sessions/${EVENT}/rest-put-415`, {
    method: 'PUT',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ title: 'x', day: 'Friday' }),
  })

  assert.equal(res.status, 415)
  assert.equal(res.headers.get('content-type'), PROBLEM)
  assert.equal(sessions[EVENT].some((s) => s.id === 'rest-put-415'), false)
})

test('PATCH requires application/merge-patch+json and advertises it', async (t) => {
  const { baseUrl } = await startServer(t)

  const res = await fetch(`${baseUrl}/api/sessions/${EVENT}/cf25-1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ room: 'Elsewhere' }),
  })

  assert.equal(res.status, 415)
  assert.equal(res.headers.get('accept-patch'), 'application/merge-patch+json')
})

test('PATCH applies JSON Merge Patch: null removes a field', async (t) => {
  const { baseUrl } = await startServer(t)
  const sessionId = 'rest-merge-patch'
  t.after(() => removeSession(sessionId))
  const url = `${baseUrl}/api/sessions/${EVENT}/${sessionId}`
  await put(url, { title: 'Patch me', day: 'Friday', room: 'Main Hall' })

  const res = await mergePatch(url, { room: null, title: 'Patched' })

  assert.equal(res.status, 200)
  const body = await res.json()
  assert.equal(body.title, 'Patched')
  assert.equal('room' in body, false)
})

test('invalid JSON body is 400, unknown path is 404, both as problems', async (t) => {
  const { baseUrl } = await startServer(t)

  const invalid = await fetch(`${baseUrl}/api/sessions/${EVENT}/cf25-1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/merge-patch+json' },
    body: '{ not json',
  })
  assert.equal(invalid.status, 400)
  assert.equal(invalid.headers.get('content-type'), PROBLEM)

  const unknown = await fetch(`${baseUrl}/api/nothing-here`)
  assert.equal(unknown.status, 404)
  assert.equal(unknown.headers.get('content-type'), PROBLEM)
})

test('405 lists the allowed methods in Allow', async (t) => {
  const { baseUrl } = await startServer(t)

  const collection = await fetch(`${baseUrl}/api/sessions/${EVENT}`, { method: 'POST' })
  assert.equal(collection.status, 405)
  assert.equal(collection.headers.get('allow'), 'GET, HEAD')

  const member = await fetch(`${baseUrl}/api/sessions/${EVENT}/cf25-1`, { method: 'POST' })
  assert.equal(member.status, 405)
  assert.equal(member.headers.get('allow'), 'GET, HEAD, PUT, PATCH, DELETE')
})

test('OPTIONS answers Allow for known paths and 404 for unknown ones', async (t) => {
  const { baseUrl } = await startServer(t)

  const known = await fetch(`${baseUrl}/api/sessions/${EVENT}/cf25-1`, { method: 'OPTIONS' })
  assert.equal(known.status, 204)
  assert.equal(known.headers.get('allow'), 'GET, HEAD, PUT, PATCH, DELETE')
  assert.equal(known.headers.get('accept-patch'), 'application/merge-patch+json')
  assert.equal(known.headers.get('access-control-allow-origin'), '*')

  const unknown = await fetch(`${baseUrl}/api/nothing-here`, { method: 'OPTIONS' })
  assert.equal(unknown.status, 404)
})

test('HEAD returns the GET headers without a body', async (t) => {
  const { baseUrl } = await startServer(t)

  const get = await fetch(`${baseUrl}/api/sessions/${EVENT}`)
  const head = await fetch(`${baseUrl}/api/sessions/${EVENT}`, { method: 'HEAD' })

  assert.equal(head.status, 200)
  assert.equal(head.headers.get('content-type'), HAL)
  assert.equal(head.headers.get('etag'), get.headers.get('etag'))
  assert.equal(await head.text(), '')
})

test('GET sends an ETag and answers a matching If-None-Match with 304', async (t) => {
  const { baseUrl } = await startServer(t)
  const url = `${baseUrl}/api/sessions/${EVENT}/cf25-1`

  const first = await fetch(url)
  const etag = first.headers.get('etag')
  assert.match(etag, /^"[0-9a-f]+"$/)
  assert.equal(first.headers.get('cache-control'), 'no-cache')

  const again = await fetch(url, { headers: { 'If-None-Match': etag } })
  assert.equal(again.status, 304)
  assert.equal(await again.text(), '')
})

test('a write with a stale If-Match is 412 and changes nothing', async (t) => {
  const { baseUrl } = await startServer(t)
  const sessionId = 'rest-if-match'
  t.after(() => removeSession(sessionId))
  const url = `${baseUrl}/api/sessions/${EVENT}/${sessionId}`
  const created = await put(url, { title: 'Original', day: 'Friday' })
  const etag = created.headers.get('etag')

  const editorA = await mergePatch(url, { title: 'Editor A' }, { 'If-Match': etag })
  assert.equal(editorA.status, 200)
  assert.notEqual(editorA.headers.get('etag'), etag)

  const editorB = await mergePatch(url, { title: 'Editor B' }, { 'If-Match': etag })
  assert.equal(editorB.status, 412)
  assert.equal(editorB.headers.get('content-type'), PROBLEM)

  const staleDelete = await fetch(url, { method: 'DELETE', headers: { 'If-Match': etag } })
  assert.equal(staleDelete.status, 412)

  assert.equal(sessions[EVENT].find((s) => s.id === sessionId).title, 'Editor A')
})

test('writes without If-Match still succeed', async (t) => {
  const { baseUrl } = await startServer(t)
  const sessionId = 'rest-no-if-match'
  t.after(() => removeSession(sessionId))
  const url = `${baseUrl}/api/sessions/${EVENT}/${sessionId}`
  await put(url, { title: 'Original', day: 'Friday' })

  const res = await mergePatch(url, { title: 'Changed' })

  assert.equal(res.status, 200)
})

test('CORS exposes Location and ETag and allows conditional headers', async (t) => {
  const { baseUrl } = await startServer(t)

  const res = await fetch(`${baseUrl}/api`)

  assert.match(res.headers.get('access-control-expose-headers'), /Location/)
  assert.match(res.headers.get('access-control-expose-headers'), /ETag/)
  assert.match(res.headers.get('access-control-allow-headers'), /If-Match/)
})

test('demo random session lives outside /api and points to the created session', async (t) => {
  const { baseUrl } = await startServer(t)

  const res = await fetch(`${baseUrl}/demo/random-session/${EVENT}`, { method: 'POST' })

  assert.equal(res.status, 201)
  assert.equal(res.headers.get('content-type'), 'application/json; charset=utf-8')
  const created = await res.json()
  t.after(() => removeSession(created.id))
  assert.equal(res.headers.get('location'), `/api/sessions/${EVENT}/${created.id}`)

  const stored = await fetch(`${baseUrl}${res.headers.get('location')}`)
  assert.equal(stored.status, 200)
})

test('the old POST …/random route is gone', async (t) => {
  const { baseUrl } = await startServer(t)

  const res = await fetch(`${baseUrl}/api/sessions/${EVENT}/random`, { method: 'POST' })

  assert.equal(res.status, 405)
})

async function startServer(t) {
  const { httpServer } = createBackend()
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise((resolve) => httpServer.close(resolve)))
  const { port } = httpServer.address()
  return { baseUrl: `http://127.0.0.1:${port}`, port }
}

function put(url, body, headers = {}) {
  return fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

function mergePatch(url, body, headers = {}) {
  return fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/merge-patch+json', ...headers },
    body: JSON.stringify(body),
  })
}

function removeSession(sessionId) {
  const idx = sessions[EVENT].findIndex((s) => s.id === sessionId)
  if (idx >= 0) sessions[EVENT].splice(idx, 1)
}
