import { SESSION_CREATED, SESSION_UPDATED, SESSION_REMOVED } from './session-events.js'
import { getProposalApi } from './backend-api.js'

export class CfbUpdatesSessions extends HTMLElement {
    connectedCallback() {
        this.addEventListener(SESSION_CREATED, this.#onSessionCreated)
        this.addEventListener(SESSION_UPDATED, this.#onSessionUpdated)
        this.addEventListener(SESSION_REMOVED, this.#onSessionRemoved)
    }

    disconnectedCallback() {
        this.removeEventListener(SESSION_CREATED, this.#onSessionCreated)
        this.removeEventListener(SESSION_UPDATED, this.#onSessionUpdated)
        this.removeEventListener(SESSION_REMOVED, this.#onSessionRemoved)
    }

    #onSessionCreated = async (e) => {
        const eventId = this.dataset.eventId
        if (!eventId) return
        e.stopPropagation()

        const session = e.detail
        await this.#putSession(eventId, session.id, session)
        this.#notifySaved(eventId)
    }

    #onSessionUpdated = async (e) => {
        const eventId = this.dataset.eventId
        if (!eventId) return
        e.stopPropagation()

        const session = e.detail
        await this.#patchSession(eventId, session.id, session)
        this.#notifySaved(eventId)
    }

    #onSessionRemoved = async (e) => {
        const eventId = this.dataset.eventId
        if (!eventId) return
        e.stopPropagation()

        const { sessionId } = e.detail
        await getProposalApi().deleteSession(eventId, sessionId)
        this.#notifySaved(eventId)
    }

    async #putSession(eventId, sessionId, payload) {
        await getProposalApi().putSession(eventId, sessionId, payload)
    }

    async #patchSession(eventId, sessionId, payload) {
        await getProposalApi().patchSession(eventId, sessionId, payload)
    }

    #notifySaved(eventId) {
        this.dispatchEvent(new CustomEvent('cfb-sessions-backend-updated', {
            bubbles: true,
            composed: true,
            detail: { eventId, updatedAt: Date.now() },
        }))
    }
}
