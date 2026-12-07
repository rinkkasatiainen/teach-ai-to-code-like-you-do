// Session Discovery's OWN event contract.
//
// Discovery owns the session read model, so it both emits (initial fetch, and a
// user removing a card) and — via <cfb-session-store-updates> — listens on
// these DOM names. The names are the shared wire protocol; the shapes here are
// discovery's own (the full backend session for initial data, an id to remove).
export const SESSION_INITIAL = 'cfb-session-data-received'
export const SESSION_UPDATED = 'cfb-session-updated'
export const SESSION_REMOVED = 'cfb-session-removed'

export const cfbInitialSessionData = (eventId, sessions) =>
  new CustomEvent(SESSION_INITIAL, {
    bubbles: true,
    composed: true,
    detail: { eventId, sessions, _type: SESSION_INITIAL },
  })

export const cfbSessionRemoved = (sessionId) =>
  new CustomEvent(SESSION_REMOVED, {
    bubbles: true,
    composed: true,
    detail: { sessionId, _type: SESSION_REMOVED },
  })
