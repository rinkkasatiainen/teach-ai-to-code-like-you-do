// HttpClient substitutability contract — one suite, two runs.
//
//   test:contract:mock -> web-test-runner.config.mjs
//                        import map → harness.mock.js (MockHttpClient)
//   test:contract:real -> web-test-runner.real.config.mjs
//                        no map     → harness.js (real client + MSW)
//
// If the SAME assertions pass against both, MockHttpClient is proven
// interchangeable with createAuthorizedHttpClient for everything this contract
// covers — which is what licenses every capability suite to inject the mock.
import { expect } from 'chai'
import {
  arrange,
  createClient,
  startNetwork,
  reset,
  stopNetwork,
} from './helpers/harness.js'

before(async () => {
  await startNetwork()
})

afterEach(() => {
  reset()
})

after(() => {
  stopNetwork()
})

describe('HttpClient contract', () => {
  describe('httpGet', () => {
    it('returns the JSON body on 200', async () => {
      const body = [{ id: 's1', title: 'Talk' }]
      arrange('GET', '/api/sessions/evt-a', { status: 200, body })

      const http = createClient()
      expect(await http.httpGet('/api/sessions/evt-a')).to.deep.equal(body)
    })

    it('returns the parsed body for a +json media type such as HAL', async () => {
      const body = { _links: { self: { href: '/api' } }, _embedded: { events: [] } }
      arrange('GET', '/api', { status: 200, body, contentType: 'application/hal+json' })

      const http = createClient()
      expect(await http.httpGet('/api')).to.deep.equal(body)
    })

    it('throws HTTP <status> on <method> <path> when the response is not ok', async () => {
      arrange('GET', '/api/sessions/missing', { status: 404 })

      const http = createClient()
      let err
      try {
        await http.httpGet('/api/sessions/missing')
      } catch (e) {
        err = e
      }

      expect(err, 'expected httpGet to throw').to.be.instanceOf(Error)
      expect(err.message).to.equal('HTTP 404 on GET /api/sessions/missing')
    })
  })

  describe('httpPost / httpPut / httpPatch', () => {
    it('httpPost returns the JSON body on 200', async () => {
      const requestBody = { title: 'New talk' }
      const responseBody = { id: 's2', title: 'New talk' }
      arrange('POST', '/api/sessions', { status: 200, body: responseBody })

      const http = createClient()
      expect(await http.httpPost('/api/sessions', requestBody)).to.deep.equal(responseBody)
    })

    it('httpPut returns the JSON body on 200', async () => {
      const responseBody = { id: 's1', title: 'Updated' }
      arrange('PUT', '/api/sessions/s1', { status: 200, body: responseBody })

      const http = createClient()
      expect(await http.httpPut('/api/sessions/s1', { title: 'Updated' })).to.deep.equal(
        responseBody,
      )
    })

    it('httpPatch returns the JSON body on 200', async () => {
      const responseBody = { id: 's1', title: 'Patched' }
      arrange('PATCH', '/api/sessions/s1', { status: 200, body: responseBody })

      const http = createClient()
      expect(await http.httpPatch('/api/sessions/s1', { title: 'Patched' })).to.deep.equal(
        responseBody,
      )
    })

    it('httpPatch sends a JSON Merge Patch (application/merge-patch+json)', async () => {
      const responseBody = { id: 's1', room: 'B' }
      arrange('PATCH', '/api/sessions/s1', {
        status: 200,
        body: responseBody,
        requires: { contentType: 'application/merge-patch+json' },
      })

      const http = createClient()
      expect(await http.httpPatch('/api/sessions/s1', { room: 'B' })).to.deep.equal(responseBody)
    })

    it('throws on a non-2xx write', async () => {
      arrange('POST', '/api/sessions', { status: 500 })

      const http = createClient()
      let err
      try {
        await http.httpPost('/api/sessions', { title: 'x' })
      } catch (e) {
        err = e
      }

      expect(err, 'expected httpPost to throw').to.be.instanceOf(Error)
      expect(err.message).to.equal('HTTP 500 on POST /api/sessions')
    })
  })

  describe('httpDelete', () => {
    it('returns null on 204 No Content', async () => {
      arrange('DELETE', '/api/sessions/s1', { status: 204 })

      const http = createClient()
      expect(await http.httpDelete('/api/sessions/s1')).to.equal(null)
    })

    it('throws on a non-2xx delete', async () => {
      arrange('DELETE', '/api/sessions/ghost', { status: 404 })

      const http = createClient()
      let err
      try {
        await http.httpDelete('/api/sessions/ghost')
      } catch (e) {
        err = e
      }

      expect(err, 'expected httpDelete to throw').to.be.instanceOf(Error)
      expect(err.message).to.equal('HTTP 404 on DELETE /api/sessions/ghost')
    })
  })

  describe('in flight', () => {
    it('does not settle while the response hangs', async () => {
      arrange('GET', '/api/sessions/evt-a', { hang: true })

      const http = createClient()
      const pending = http.httpGet('/api/sessions/evt-a')

      const winner = await Promise.race([
        pending.then(() => 'settled'),
        Promise.resolve().then(() => 'still-pending'),
      ])

      expect(winner).to.equal('still-pending')
    })
  })
})
