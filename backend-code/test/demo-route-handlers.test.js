import test from 'node:test'
import assert from 'node:assert/strict'
import { postRandomSession } from '../src/demo/route-handlers.js'
import { sessions } from '../src/fake-data/sessions.js'

function createFakeRes() {
  return {
    statusCode: null,
    headers: null,
    body: null,
    writeHead(statusCode, headers) {
      this.statusCode = statusCode
      this.headers = headers
    },
    end(payload) {
      this.body = payload ? JSON.parse(payload) : null
    },
  }
}

test('postRandomSession creates a random session for known event', async () => {
  const eventId = 'codefreeze-2025'
  const before = sessions[eventId].length
  const req = {}
  const res = createFakeRes()

  try {
    await postRandomSession(req, res, { params: { eventId } })

    assert.equal(res.statusCode, 201)
    assert.equal(res.headers.Location, `/api/sessions/${eventId}/${res.body.id}`)
    assert.equal(res.body.eventId, eventId)
    assert.ok(res.body.id)
    assert.ok(res.body.title)
    assert.equal(sessions[eventId].length, before + 1)
    assert.equal(sessions[eventId].some((s) => s.id === res.body.id), true)
  } finally {
    const idx = sessions[eventId].findIndex((s) => s.id === res.body?.id)
    if (idx >= 0) sessions[eventId].splice(idx, 1)
  }
})

test('postRandomSession rejects an unknown event with 404', async () => {
  const req = {}
  const res = createFakeRes()

  await assert.rejects(
    postRandomSession(req, res, { params: { eventId: 'does-not-exist' } }),
    (error) => error.status === 404 && /Unknown eventId/.test(error.message)
  )
})
