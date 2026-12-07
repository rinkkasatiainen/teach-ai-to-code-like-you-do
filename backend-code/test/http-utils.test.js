import test from 'node:test'
import assert from 'node:assert/strict'
import { HttpError, respondToError } from '../src/http-utils.js'

function createFakeRes() {
  return {
    headersSent: false,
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

test('respondToError answers an HttpError with its own status as a problem', () => {
  const res = createFakeRes()

  respondToError(res, new HttpError(415, 'Content-Type must be application/json'))

  assert.equal(res.statusCode, 415)
  assert.equal(res.headers['Content-Type'], 'application/problem+json; charset=utf-8')
  assert.deepEqual(res.body, {
    type: 'about:blank',
    title: 'Unsupported Media Type',
    status: 415,
    detail: 'Content-Type must be application/json',
  })
})

test('respondToError answers an unexpected error with 500, not the client\'s fault', () => {
  const res = createFakeRes()

  respondToError(res, new TypeError("Cannot read properties of undefined (reading 'id')"))

  assert.equal(res.statusCode, 500)
  assert.equal(res.body.title, 'Internal Server Error')
  assert.doesNotMatch(res.body.detail, /Cannot read/)
})
