import createScheduleStore from './schedule-store.js'
import { getScheduleApi } from './backend-api.js'

const scheduleStore = createScheduleStore()

export class CfbScheduleLoader extends HTMLElement {
  static elementName = 'cfb-schedule-loader'

  static get observedAttributes() {
    return ['data-event-id']
  }

  connectedCallback() {
    this.#setStatus('initialized', `fetching schedule for "${this.dataset.eventId}"…`)
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'data-event-id' && oldValue !== newValue && newValue) {
      this.#load(newValue)
    }
  }

  async #load(eventId) {
    this.#setStatus('loading', `fetching schedule for "${eventId}"…`)

    try {
      // backend-api already checked res.ok and parsed the JSON for us.
      const schedule = await getScheduleApi().getSchedule(eventId)

      await scheduleStore.saveSchedule(schedule)
      this.#setStatus('done', `loaded schedule for "${eventId}"`)

      // Completion signal - bubbles up to the orchestrator, no cross-import.
      this.dispatchEvent(new CustomEvent('cfb-schedule-loaded', {
        bubbles: true,
        composed: true,
        detail: { eventId, updatedAt: Date.now() },
      }))
    } catch (err) {
      this.#setStatus('error', `failed: ${err.message}`)

      this.dispatchEvent(new CustomEvent('cfb-loader-error', {
        bubbles: true,
        composed: true,
        detail: { loader: 'schedule', eventId, error: err.message },
      }))
    }
  }

  #setStatus(state, message) {
    // small helper method for UI to see what's happening
    this.dataset.state = state
    this.textContent = `[schedule-loader] ${message}`
  }
}
