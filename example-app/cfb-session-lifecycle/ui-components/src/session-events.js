// Session Lifecycle's OWN event contract for live pushes over WebSocket.
//
// Same DOM wire names as the other capabilities, but our payload carries the
// `eventId` the socket reported alongside the changed session — that framing is
// this capability's own concern.
export const SESSION_UPDATED = 'cfb-session-updated'
export const SESSION_REMOVED = 'cfb-session-removed'

export const cfbLiveSessionUpdated = (eventId, session) =>
  new CustomEvent(SESSION_UPDATED, {
    bubbles: true,
    composed: true,
    detail: { eventId, session, _type: SESSION_UPDATED },
  })

export const cfbLiveSessionRemoved = (eventId, sessionId) =>
  new CustomEvent(SESSION_REMOVED, {
    bubbles: true,
    composed: true,
    detail: { eventId, sessionId, _type: SESSION_REMOVED },
  })
