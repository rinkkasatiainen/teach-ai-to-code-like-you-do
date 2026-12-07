import { saveSessions, upsertSession, deleteSession } from './session-store.js'
import { SESSION_INITIAL, SESSION_UPDATED, SESSION_REMOVED } from './session-events.js'

export class CfbSessionStoreUpdates extends HTMLElement {
  static elementName = 'cfb-session-store-updates'

  connectedCallback() {
    this.addEventListener(SESSION_INITIAL, this.#onSessionsFetched)
    this.addEventListener(SESSION_UPDATED, this.#onLiveSessionUpdated)
    this.addEventListener(SESSION_REMOVED, this.#onLiveSessionRemoved)
  }

  disconnectedCallback() {
    this.removeEventListener(SESSION_INITIAL, this.#onSessionsFetched)
    this.removeEventListener(SESSION_UPDATED, this.#onLiveSessionUpdated)
    this.removeEventListener(SESSION_REMOVED, this.#onLiveSessionRemoved)
  }

  #onSessionsFetched = async (e) => {
    const { eventId, sessions } = e.detail
    await saveSessions(sessions)
    this.#emitSessionsLoaded(eventId)
  }

  #onLiveSessionUpdated = async (e) => {
    const { eventId, session } = e.detail
    // A live push - insert or overwrite this one session, then signal a refresh.
    await upsertSession(session)
    this.#emitSessionsLoaded(eventId)
  }

  #onLiveSessionRemoved = async (e) => {
    const { eventId, sessionId } = e.detail
    await deleteSession(sessionId)
    this.#emitSessionsLoaded(eventId)
  }

  #emitSessionsLoaded(eventId) {
    this.dispatchEvent(
      new CustomEvent('cfb-sessions-loaded', {
        bubbles: true,
        composed: true,
        detail: { eventId, updatedAt: Date.now() },
      })
    )
  }
}
