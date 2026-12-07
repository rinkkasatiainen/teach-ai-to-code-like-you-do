// Session Proposal's OWN event contract.
//
// The DOM event *name* is the shared wire protocol between capabilities; the
// *payload shape* is ours. What we emit here is a *proposed* session as the
// user typed it — it may have no `day`/`startTime` yet (scheduling is a
// different capability's job). Other capabilities that listen on these names
// read whatever fields they need; there is no single cross-capability schema.
import { sessionDetails } from './builds-session-details.js'

export const SESSION_CREATED = 'cfb-session-created'
export const SESSION_UPDATED = 'cfb-session-updated'
export const SESSION_REMOVED = 'cfb-session-removed'

export const cfbSessionCreated = (data) =>
  new CustomEvent(SESSION_CREATED, {
    bubbles: true,
    composed: true,
    detail: { ...sessionDetails(data), _type: SESSION_CREATED },
  })

export const cfbSessionUpdated = (session) =>
  new CustomEvent(SESSION_UPDATED, {
    bubbles: true,
    composed: true,
    detail: { ...sessionDetails(session), _type: SESSION_UPDATED },
  })
