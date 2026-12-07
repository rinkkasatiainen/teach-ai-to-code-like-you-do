// Default harness: the REAL HttpClient, with MSW answering at the network
// boundary. The mock config remaps this module to harness.mock.js so the same
// contract suite exercises MockHttpClient instead.
import { createAuthorizedHttpClient } from 'cfb-fetch'
import { worker, http, HttpResponse, delay, API } from './msw.js'

/** @type {Array<{ method: string, path: string, status: number, body?: unknown, hang?: boolean, contentType?: string, requires?: { contentType?: string } }>} */
const pending = []

/**
 * Declare what the next createClient() should answer for a METHOD + path.
 * Same shape as MockHttpClient routes (status / body / hang), plus two
 * network-only details the mock has no use for:
 * - `contentType`: the response media type (default application/json)
 * - `requires.contentType`: the request media type the server insists on (415 otherwise)
 */
export function arrange(method, path, { status = 200, body, hang, contentType, requires } = {}) {
  pending.push({ method, path, status, body, hang, contentType, requires })
}

export function createClient(config = {}) {
  for (const route of pending) {
    const verb = route.method.toLowerCase()
    const url = `${API}${route.path}`

    worker.use(
      http[verb](url, async ({ request }) => {
        if (route.hang) await delay('infinite')
        const required = route.requires?.contentType
        if (required && request.headers.get('content-type') !== required) {
          return new HttpResponse(null, { status: 415 })
        }
        if (route.status === 204) return new HttpResponse(null, { status: 204 })
        if (route.status < 200 || route.status >= 300) {
          return new HttpResponse(null, { status: route.status })
        }
        if (route.body === undefined || route.body === null) {
          return new HttpResponse(null, { status: route.status })
        }
        return HttpResponse.json(route.body, {
          status: route.status,
          headers: route.contentType ? { 'Content-Type': route.contentType } : {},
        })
      }),
    )
  }
  pending.length = 0

  return createAuthorizedHttpClient({
    baseUrl: API,
    ...config,
  })
}

export async function startNetwork() {
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
}

export function reset() {
  pending.length = 0
  worker.resetHandlers()
}

export function stopNetwork() {
  worker.stop()
}
