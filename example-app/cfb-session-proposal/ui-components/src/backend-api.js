// Session Proposal's OWN backend seam: it WRITES sessions (create/edit/remove
// and the "random session" helper). It owns its own paths + verbs — separate
// from the read-only APIs owned by discovery and scheduling.
//
// Transport (base URL, auth, JSON) is an injected HttpClient (cfb-fetch); this
// capability never imports it. The module wires it in at configure() time.

let api = null

function createProposalApi(http) {
  return {
    putSession(eventId, sessionId, payload) {
      return http.httpPut(`/api/sessions/${eventId}/${sessionId}`, payload)
    },
    patchSession(eventId, sessionId, payload) {
      return http.httpPatch(`/api/sessions/${eventId}/${sessionId}`, payload)
    },
    // Demo tool, not part of the REST API: lives outside /api on purpose.
    postRandomSession(eventId) {
      return http.httpPost(`/demo/random-session/${eventId}`)
    },
    deleteSession(eventId, sessionId) {
      return http.httpDelete(`/api/sessions/${eventId}/${sessionId}`)
    },
  }
}

export function configureProposalApi({ http }) {
  api = createProposalApi(http)
  return api
}

export function getProposalApi() {
  if (!api) {
    throw new Error(
      'Proposal API is not configured — inject an HttpClient via configureProposalApi({ http })'
    )
  }
  return api
}
