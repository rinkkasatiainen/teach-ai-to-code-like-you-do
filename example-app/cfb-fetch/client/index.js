
// cfb-fetch — the shared authenticated HTTP transport.
//
// This is the infrastructure implementation of the `HttpClient` contract. It
// owns the cross-cutting concerns of talking to a backend: base URL, the
// Authorization header, JSON encoding/decoding, and turning non-2xx responses
// into errors. Capabilities own their *paths and verbs*; this owns *how the
// request goes out*.
//
// It is NEVER imported by a capability. The composition root (index.js) builds
// one authenticated client and injects it into each capability. That is the
// whole point — see the guide's "Inject the contract, don't depend on the
// package" explanation. Because the root constructs it once and hands the same
// object to everyone, there is exactly one client and one auth model, with no
// reliance on a package manager deduping @app/fetch to a single copy.

const trimTrailingSlash = (url) => String(url ?? '').replace(/\/+$/, '')

// application/json and any structured +json type (hal+json, problem+json, …).
const isJson = (contentType) => /^application\/([\w.-]+\+)?json\b/i.test(contentType)

/**
 * Create an authenticated HttpClient.
 *
 * @param {object}   config
 * @param {string}   config.baseUrl   Base URL every request is resolved against.
 * @param {string}  [config.token]    Static bearer token (simple case).
 * @param {() => (string | Promise<string>)} [config.getToken]
 *        Called before each request to obtain a bearer token. Prefer this over
 *        `token` for real auth: tokens expire, and this lets the caller refresh
 *        (from memory, storage, or a silent-renew flow) without rebuilding the
 *        client. Return a falsy value to send the request unauthenticated.
 * @returns {{ httpGet, httpPost, httpPut, httpPatch, httpDelete }}
 */
export function createAuthorizedHttpClient(config = {}) {
  const base = trimTrailingSlash(config.baseUrl)
  const resolveToken = config.getToken ?? (() => config.token)

  async function request(method, path, body, contentType = 'application/json') {
    const headers = { Accept: 'application/hal+json, application/json' }

    const token = await resolveToken()
    if (token) headers.Authorization = `Bearer ${token}`

    const init = { method, headers }
    if (body !== undefined) {
      headers['Content-Type'] = contentType
      init.body = JSON.stringify(body)
    }

    const res = await fetch(`${base}${path}`, init)
    if (!res.ok) throw new Error(`HTTP ${res.status} on ${method} ${path}`)
    if (res.status === 204) return null

    return isJson(res.headers.get('content-type') ?? '') ? res.json() : res.text()
  }

  return {
    httpGet: (path) => request('GET', path),
    httpPost: (path, body) => request('POST', path, body),
    httpPut: (path, body) => request('PUT', path, body),
    // PATCH bodies are JSON Merge Patch (RFC 7396): `null` removes a field.
    httpPatch: (path, body) => request('PATCH', path, body, 'application/merge-patch+json'),
    httpDelete: (path) => request('DELETE', path),
  }
}
