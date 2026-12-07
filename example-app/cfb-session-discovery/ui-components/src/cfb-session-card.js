import { cfbSessionRemoved } from './session-events.js'

// Single responsibility: know about sessions.
// The flip animation lives in <cfb-flip-card>.
// The edit form lives in <cfb-edit-session-form>.
// This card just wires them together.
function escapeAttr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;')
}

// Presentational only: turn a session's format into the card modifier class the
// design tokens style (emoji prefix). Which formats *exist* is Session
// Categorization's vocabulary; the card just reflects whatever the read model
// carries — an unknown format simply gets no emoji.
function sessionFormatClass(format) {
  const slug = String(format).trim().toLowerCase().replace(/\s+/g, '-')
  return slug ? `cfb-card__session-type--${slug}` : ''
}

export class CfbSessionCard extends HTMLElement {
  static elementName = 'cfb-session-card'
  static definedAttributes = { details: 'data-session-details' }

  #sessionDetails = null

  static get observedAttributes() {
    return [CfbSessionCard.definedAttributes.details]
  }

  connectedCallback() {
    // The edit form (in the flip-card's back slot) bubbles these up to us.
    this.addEventListener('cfb-edit-saved', this.#onEditSaved)
    this.addEventListener('cfb-edit-cancelled', this.#onEditCancelled)
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (newValue === oldValue) return
    if (name === CfbSessionCard.definedAttributes.details) {
      this.#sessionDetails = JSON.parse(newValue)
      this.#render(this.#sessionDetails)
    }
  }

  disconnectedCallback() {
    this.removeEventListener('cfb-edit-saved', this.#onEditSaved)
    this.removeEventListener('cfb-edit-cancelled', this.#onEditCancelled)
  }

  // ── Render ────────────────────────────────────────────────────

  #render(sessionDetails) {
    this.querySelectorAll('[data-action="remove"]').forEach(
      it => it.removeEventListener('click', this.#removeSession.bind(this))
    )

    const tags = sessionDetails.tags
      .map(tag => `<cfb-label data-label="${tag.label}"></cfb-label>`)

    const avatars = sessionDetails.attendees
      .map(attendee => `<div class="cfb-avatar" aria-label="${attendee.name}">${attendee.initials}</div>`)

    const sessionType = sessionDetails.sessionType?.trim() ?? ''
    const hasSessionType = Boolean(sessionType)
    const articleClasses = [
      'cfb-card',
      hasSessionType && 'cfb-card--session-type',
      hasSessionType && sessionFormatClass(sessionType)
    ].filter(Boolean).join(' ')

    const articleAria = hasSessionType
      ? ` aria-label="${escapeAttr(`${sessionDetails.title}. Session type: ${sessionType}.`)}"`
      : ''

    const titleAriaHidden = hasSessionType ? ' aria-hidden="true"' : ''

    this.innerHTML = `
    <cfb-flip-card>
      <article slot="front" class="${articleClasses}" ${articleAria} role="article">
        <header class="cfb-card__header">
          <span class="cfb-card__title"${titleAriaHidden}><span class="cfb-card__title-text">${sessionDetails.title}</span></span>
          <cfb-menu>
            <button class="cfb-card__dropdown-item" role="menuitem" data-action="edit">Edit</button>
            <button class="cfb-card__dropdown-item cfb-card__dropdown-item--danger" role="menuitem" data-action="remove">Remove</button>
          </cfb-menu>
        </header>
        <div class="cfb-card__tags"> ${tags.join('')} </div>
        <footer>
          <div class="cfb-avatars" aria-label="Attendees"> ${avatars.join('')} </div>
        </footer>
      </article>
      
      <cfb-edit-session-form slot="back"></cfb-edit-session-form>
    </cfb-flip-card>`

    this.querySelector('[data-action="edit"]').addEventListener('click', () => {
      // Fill the edit form with this session, then flip to reveal it.
      this.querySelector('cfb-edit-session-form').populate(this.#sessionDetails)
      this.querySelector('cfb-flip-card').flip()
    })

    this.querySelector('[data-action="remove"]').addEventListener('click', () => {
      this.dispatchEvent(cfbSessionRemoved(this.#sessionDetails.id))
    })
  }

  #removeSession = (evt) => {
    this.dispatchEvent(cfbSessionRemoved(this.#sessionDetails.id))
  }

  // ── Edit outcome handlers ─────────────────────────────────────

  #onEditSaved = (evt) => {
    // Flip back first; only after the animation dispatch the real update event,
    // so the board re-render (which replaces this card) happens after the flip.
    this.querySelector('cfb-flip-card').unflip(() => {
      this.querySelector('cfb-edit-session-form').reset()
      this.dispatchEvent(evt.detail.sessionUpdatedEvent)
    })
  }

  #onEditCancelled = () => {
    // Cancel: just flip back and clear the form - no update dispatched.
    this.querySelector('cfb-flip-card').unflip(() => {
      this.querySelector('cfb-edit-session-form').reset()
    })
  }
}
