import { cfbLiveSessionRemoved, cfbLiveSessionUpdated } from './session-events.js'

export class CfbLiveSessionUpdates extends HTMLElement {
  static elementName = 'cfb-live-session-updates'

  #socket = null // This is the websocket

  static get observedAttributes() {
    return ['data-event-id', 'data-url']
  }

  connectedCallback() {
    this.#reconnect()
  }

  disconnectedCallback() {
    this.#close()
  }

  attributeChangedCallback(name, oldValue, newValue) {
    // Initial attributes arrive before connectedCallback; that one connects.
    if (oldValue === newValue || !this.isConnected) return
    this.#reconnect()
  }

  #reconnect() {
    // Drop any previous socket before opening a new one (e.g. on event switch).
    this.#close()
    const wsBaseUrl = this.dataset.url?.replace(/\/+$/, '') // to remove trailing slash
    const eventId = this.dataset.eventId
    if (wsBaseUrl && eventId) {
      // Connect if you know both
      this.#connect(wsBaseUrl, eventId)
    } else {
      this.#setStatus('idle', 'live feed idle: needs data-url and data-event-id')
    }
  }

  #connect(wsBaseUrl, eventId) {
    const wsUrl = `${wsBaseUrl}/${encodeURIComponent(eventId)}`
    this.#setStatus('connecting', `connecting live feed for "${eventId}"…`)

    const socket = new WebSocket(wsUrl)
    this.#socket = socket
    // A replaced socket's close arrives late; it must not touch the current state.
    const current = () => this.#socket === socket

    socket.addEventListener('open', () => {
      if (current()) this.#setStatus('open', `live feed open for "${eventId}"`)
    })
    socket.addEventListener('message', (e) => {
      if (current()) this.#onMessage(e)
    })
    socket.addEventListener('close', () => {
      if (current()) this.#setStatus('closed', `live feed closed for "${eventId}"`)
    })
    socket.addEventListener('error', () => {
      if (current()) this.#setStatus('error', `live feed error for "${eventId}"`)
    })
  }

  #close() {
    if (this.#socket) {
      this.#socket.close()
      this.#socket = null
    }
  }

  #onMessage(event) {
    const frame = parseFrame(event.data)
    if (!frame) return
    const { type, session, sessionId, eventId } = frame

    // This element only listens + translates - it never touches IndexedDB.
    // It sends a domain event up the DOM; <cfb-session-store-updates> persists.
    // A created session lands in the store the same way an updated one does.
    if ((type === 'sessionCreated' || type === 'sessionUpdated') && session) {
      this.dispatchEvent(cfbLiveSessionUpdated(session.eventId, session))
    } else if (type === 'sessionRemoved') {
      this.dispatchEvent(cfbLiveSessionRemoved(eventId, sessionId))
    }
  }

  // Helper method for UI to see what's happening
  #setStatus(state, message) {
    this.dataset.state = state
    this.textContent = `[live-updates] ${message}`
  }
}

function parseFrame(data) {
  try {
    return JSON.parse(data)
  } catch {
    return null
  }
}
