import test from 'node:test'
import assert from 'node:assert/strict'
import { createBackend } from '../src/server.js'
import { wsSessionsPath } from '../src/session-broadcast.js'
import { sessions } from '../src/fake-data/sessions.js'

test('demo random session broadcasts sessionCreated with the HAL session', async () => {
  const eventId = 'codefreeze-2025'
  const { httpServer } = createBackend()
  await listen(httpServer)

  const address = httpServer.address()
  const baseUrl = `http://127.0.0.1:${address.port}`
  const wsUrl = `ws://127.0.0.1:${address.port}${wsSessionsPath(eventId)}`

  const client = await openWebSocket(wsUrl)
  const messagePromise = nextMessage(client)

  const res = await fetch(`${baseUrl}/demo/random-session/${eventId}`, {
    method: 'POST',
  })
  assert.equal(res.status, 201)
  const created = await res.json()

  const message = await messagePromise
  assert.equal(message.type, 'sessionCreated')
  assert.deepEqual(message.session, {
    ...created,
    _links: {
      self: { href: `/api/sessions/${eventId}/${created.id}` },
      collection: { href: `/api/sessions/${eventId}` },
      schedule: { href: `/api/schedule/${eventId}` },
    },
  })

  client.close()
  await closeHttpServer(httpServer)

  const idx = sessions[eventId].findIndex((s) => s.id === created.id)
  if (idx >= 0) sessions[eventId].splice(idx, 1)
})

test('broadcast is scoped to WebSocket eventId subscription', async () => {
  const eventId = 'codefreeze-2025'
  const { httpServer } = createBackend()
  await listen(httpServer)

  const address = httpServer.address()
  const baseUrl = `http://127.0.0.1:${address.port}`
  const subscribedUrl = `ws://127.0.0.1:${address.port}${wsSessionsPath(eventId)}`
  const otherUrl = `ws://127.0.0.1:${address.port}${wsSessionsPath('devdays-2025')}`

  const subscribedClient = await openWebSocket(subscribedUrl)
  const otherClient = await openWebSocket(otherUrl)
  const subscribedPromise = nextMessage(subscribedClient)
  const otherPromise = waitForMessage(otherClient, 50)

  const res = await fetch(`${baseUrl}/demo/random-session/${eventId}`, { method: 'POST' })
  assert.equal(res.status, 201)
  const created = await res.json()

  const message = await subscribedPromise
  assert.equal(message.type, 'sessionCreated')
  assert.equal(message.session.id, created.id)

  await assert.rejects(otherPromise, /timed out/)

  subscribedClient.close()
  otherClient.close()
  await closeHttpServer(httpServer)

  const idx = sessions[eventId].findIndex((s) => s.id === created.id)
  if (idx >= 0) sessions[eventId].splice(idx, 1)
})

test('DELETE session broadcasts sessionRemoved to matching eventId WebSocket', async () => {
  const eventId = 'codefreeze-2025'
  const sessionId = 'cf25-test-ws-delete'
  sessions[eventId].push({
    id: sessionId,
    eventId,
    title: 'WS Delete Test',
    day: 'Friday',
    room: 'TBD',
    tags: [],
    attendees: [],
  })

  const { httpServer } = createBackend()
  await listen(httpServer)

  const address = httpServer.address()
  const baseUrl = `http://127.0.0.1:${address.port}`
  const wsUrl = `ws://127.0.0.1:${address.port}${wsSessionsPath(eventId)}`

  const client = await openWebSocket(wsUrl)
  const messagePromise = nextMessage(client)

  const res = await fetch(`${baseUrl}/api/sessions/${eventId}/${sessionId}`, {
    method: 'DELETE',
  })
  assert.equal(res.status, 204)

  const message = await messagePromise
  assert.deepEqual(message, {
    type: 'sessionRemoved',
    eventId,
    sessionId,
    href: `/api/sessions/${eventId}/${sessionId}`,
  })

  client.close()
  await closeHttpServer(httpServer)
})

test('PUT that creates pushes sessionCreated, PUT that replaces pushes sessionUpdated', async () => {
  const eventId = 'codefreeze-2025'
  const sessionId = 'cf25-test-ws-put'
  const { httpServer } = createBackend()
  await listen(httpServer)

  const address = httpServer.address()
  const sessionUrl = `http://127.0.0.1:${address.port}/api/sessions/${eventId}/${sessionId}`
  const client = await openWebSocket(`ws://127.0.0.1:${address.port}${wsSessionsPath(eventId)}`)

  const createdPush = nextMessage(client)
  const created = await putJson(sessionUrl, { title: 'WS Put Test', day: 'Friday' })
  assert.equal(created.status, 201)
  assert.deepEqual(await createdPush, { type: 'sessionCreated', session: await created.json() })

  const replacedPush = nextMessage(client)
  const replaced = await putJson(sessionUrl, { title: 'WS Put Test 2', day: 'Friday' })
  assert.equal(replaced.status, 200)
  assert.deepEqual(await replacedPush, { type: 'sessionUpdated', session: await replaced.json() })

  const patchedPush = nextMessage(client)
  const patched = await fetch(sessionUrl, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/merge-patch+json' },
    body: JSON.stringify({ room: 'Lounge' }),
  })
  assert.equal(patched.status, 200)
  assert.deepEqual(await patchedPush, { type: 'sessionUpdated', session: await patched.json() })

  client.close()
  await closeHttpServer(httpServer)

  const idx = sessions[eventId].findIndex((s) => s.id === sessionId)
  if (idx >= 0) sessions[eventId].splice(idx, 1)
})

test('WebSocket upgrade requires known eventId in path', async () => {
  const { httpServer } = createBackend()
  await listen(httpServer)

  const address = httpServer.address()
  const port = address.port

  await assert.rejects(openWebSocket(`ws://127.0.0.1:${port}/ws/unknown`))
  await assert.rejects(openWebSocket(`ws://127.0.0.1:${port}/ws/sessions`))
  await assert.rejects(openWebSocket(`ws://127.0.0.1:${port}${wsSessionsPath('does-not-exist')}`))

  await closeHttpServer(httpServer)
})

test('malformed percent-encoding in path returns 400 and server keeps serving', async () => {
  const { httpServer } = createBackend()
  await listen(httpServer)

  const address = httpServer.address()
  const baseUrl = `http://127.0.0.1:${address.port}`

  const res = await fetch(`${baseUrl}/api/sessions/%E0`)
  assert.equal(res.status, 400)
  assert.deepEqual(await res.json(), {
    type: 'about:blank',
    title: 'Bad Request',
    status: 400,
    detail: 'Malformed URL',
  })

  const next = await fetch(`${baseUrl}/api/sessions/codefreeze-2025`)
  assert.equal(next.status, 200)

  await closeHttpServer(httpServer)
})

test('WebSocket upgrade with malformed eventId is rejected and server keeps serving', async () => {
  const { httpServer } = createBackend()
  await listen(httpServer)

  const address = httpServer.address()
  const port = address.port

  await assert.rejects(openWebSocket(`ws://127.0.0.1:${port}/ws/sessions/%E0`))

  const client = await openWebSocket(`ws://127.0.0.1:${port}${wsSessionsPath('codefreeze-2025')}`)
  client.close()
  await closeHttpServer(httpServer)
})

function putJson(url, body) {
  return fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function listen(httpServer) {
  return new Promise((resolve) => {
    httpServer.listen(0, '127.0.0.1', resolve)
  })
}

function closeHttpServer(httpServer) {
  return new Promise((resolve, reject) => {
    httpServer.close((error) => (error ? reject(error) : resolve()))
  })
}

function openWebSocket(url) {
  return new Promise((resolve, reject) => {
    const client = new WebSocket(url)
    client.addEventListener('open', () => resolve(client), { once: true })
    client.addEventListener('error', reject, { once: true })
  })
}

function nextMessage(client) {
  return new Promise((resolve, reject) => {
    client.addEventListener(
      'message',
      (event) => resolve(JSON.parse(String(event.data))),
      { once: true }
    )
    client.addEventListener('error', reject, { once: true })
  })
}

function waitForMessage(client, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timed out')), ms)
    client.addEventListener(
      'message',
      () => {
        clearTimeout(timer)
        resolve()
      },
      { once: true }
    )
  })
}
