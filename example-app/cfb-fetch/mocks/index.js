// cfb-fetch-mocks — the MockHttpClient published for capability tests.
//
// Capabilities never import cfb-fetch and never touch MSW. They inject this
// double into their Shell module (`new SessionDiscoveryModule({ http })`), the
// same way the composition root injects the real client.
//
// This mock is only trustworthy because one contract suite in ./test/ is run
// against BOTH this double and the real createAuthorizedHttpClient (backed by
// MSW). A fake no contract has checked makes a green suite meaningless.

/**
 * @typedef {{ status?: number, body?: unknown, hang?: boolean }} MockResponse
 * @typedef {[method: string, path: string, response?: MockResponse]} MockRoute
 *   A method/path pair plus the response data — e.g.
 *   `['GET', '/api/sessions/evt-a', { status: 200, body: SESSIONS }]`.
 */

/**
 * Build a mock HttpClient shaped like createAuthorizedHttpClient's return value.
 *
 * @param {MockRoute[]} routes
 * @returns {{
 *   httpGet: (path: string) => Promise<unknown>,
 *   httpPost: (path: string, body?: unknown) => Promise<unknown>,
 *   httpPut: (path: string, body?: unknown) => Promise<unknown>,
 *   httpPatch: (path: string, body?: unknown) => Promise<unknown>,
 *   httpDelete: (path: string) => Promise<unknown>,
 *   calls: Array<{ method: string, path: string, body?: unknown }>,
 * }}
 */
export function MockHttpClient(routes = []) {
  /** @type {Map<string, MockResponse>} */
  const byKey = new Map()
  for (const [method, path, response = {}] of routes) {
    byKey.set(`${method} ${path}`, response)
  }

  /** @type {Array<{ method: string, path: string, body?: unknown }>} */
  const calls = []

  async function request(method, path, body) {
    calls.push(body === undefined ? { method, path } : { method, path, body })

    const key = `${method} ${path}`
    const route = byKey.get(key)
    if (!route) {
      throw new Error(`MockHttpClient: no handler for ${key}`)
    }

    if (route.hang) {
      return new Promise(() => {})
    }

    const status = route.status ?? 200
    if (status < 200 || status >= 300) {
      throw new Error(`HTTP ${status} on ${method} ${path}`)
    }
    if (status === 204) return null
    return route.body ?? null
  }

  return {
    httpGet: (path) => request('GET', path),
    httpPost: (path, body) => request('POST', path, body),
    httpPut: (path, body) => request('PUT', path, body),
    httpPatch: (path, body) => request('PATCH', path, body),
    httpDelete: (path) => request('DELETE', path),
    get calls() {
      return calls
    },
  }
}

/** Convenience alias — prefer this at call sites. */
MockHttpClient.with = (routes) => MockHttpClient(routes)
