// Session Discovery's OWN backend seam. There is no single app-wide API:
// this capability only READS sessions, and it owns its own path + verb.
//
// It does NOT own the transport. Base URL, auth, and JSON handling come from an
// injected HttpClient (see cfb-fetch) — this capability never imports it. The
// module wires the client in at configure() time via `configureSessionsApi`.

let api = null

function createSessionsApi(http) {
  return {
    // The backend answers with a HAL collection; the rest of this capability
    // only needs the embedded sessions.
    async getSessions(eventId) {
      const collection = await http.httpGet(`/api/sessions/${eventId}`)
      return collection._embedded.sessions
    },
  }
}

export function configureSessionsApi({ http }) {
  api = createSessionsApi(http)
  return api
}

export function getSessionsApi() {
  if (!api) {
    throw new Error(
      'Sessions API is not configured — inject an HttpClient via configureSessionsApi({ http })'
    )
  }
  return api
}
