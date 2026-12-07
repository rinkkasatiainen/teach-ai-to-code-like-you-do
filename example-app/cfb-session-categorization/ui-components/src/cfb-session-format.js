// Capability: Session Categorization.
//
// <cfb-session-format> is the *picker* for a session's format (Talk / Workshop /
// Keynote / Lightning Talk). Format is a classification vocabulary — a second
// axis alongside topic labels (<cfb-label>) — so this capability owns it.
//
// It is a form-associated custom element: its value joins FormData and takes
// part in constraint validation (required + native reportValidity), so proposal
// forms compose it in the DOM without importing this capability. The vocabulary
// (OPTIONS) is the single source of truth for which formats can be chosen.

const OPTIONS = [
  { value: 'Talk',           label: 'Talk',           emoji: '💬' },
  { value: 'Workshop',       label: 'Workshop',       emoji: '🔧' },
  { value: 'Keynote',        label: 'Keynote',        emoji: '🎤' },
  { value: 'Lightning Talk', label: 'Lightning Talk', emoji: '⚡' },
]

const VALIDATION_MESSAGE = 'Please select a session format.'

function escapeAttr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;')
}

export class CfbSessionFormat extends HTMLElement {
  static elementName = 'cfb-session-format'

  // The two ingredients that make this element behave like a form control.
  static formAssociated = true

  #internals
  #value = ''

  constructor() {
    super()
    this.#internals = this.attachInternals()
  }

  connectedCallback() {
    this.#render()
    this.addEventListener('click', this.#onClick)
    this.addEventListener('keydown', this.#onKeydown)
    // Publish the (empty) value + validity so an untouched required field
    // blocks submit from the very first render.
    this.#internals.setFormValue(this.#value || null)
    this.#syncValidity()
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#onClick)
    this.removeEventListener('keydown', this.#onKeydown)
  }

  // ── Value (FormData integration) ──────────────────────────────

  get value() {
    return this.#value
  }

  set value(v) {
    // Lets parent forms preselect a format (edit flow): el.value = 'Workshop'.
    this.#select(v ?? '')
  }

  // ── Interaction ───────────────────────────────────────────────

  #onClick = (evt) => {
    const tile = evt.target.closest('.cfb-session-format__tile')
    if (!tile) return
    this.#select(tile.dataset.value)
  }

  #onKeydown = (evt) => {
    const tiles = [...this.querySelectorAll('.cfb-session-format__tile')]
    const current = tiles.findIndex(t => t.dataset.value === this.#value)

    if (evt.key === 'ArrowRight' || evt.key === 'ArrowDown') {
      evt.preventDefault()
      const next = tiles[(Math.max(current, 0) + 1) % tiles.length]
      this.#select(next.dataset.value)
      next.focus()
    } else if (evt.key === 'ArrowLeft' || evt.key === 'ArrowUp') {
      evt.preventDefault()
      const prev = tiles[(Math.max(current, 0) - 1 + tiles.length) % tiles.length]
      this.#select(prev.dataset.value)
      prev.focus()
    }
  }

  #select(value) {
    this.#value = value
    this.#internals.setFormValue(value || null) // null → omitted from FormData
    this.#reflect()
    this.#syncValidity()
  }

  #reflect() {
    this.querySelectorAll('.cfb-session-format__tile').forEach(tile => {
      const selected = tile.dataset.value === this.#value
      tile.setAttribute('aria-checked', selected ? 'true' : 'false')
      tile.classList.toggle('cfb-session-format__tile--selected', selected)
      // Roving tabindex: only the selected tile is tabbable.
      tile.tabIndex = selected ? 0 : -1
    })
    // If nothing is selected yet, keep the first tile reachable by Tab.
    if (!this.#value) {
      const first = this.querySelector('.cfb-session-format__tile')
      if (first) first.tabIndex = 0
    }
  }

  // ── Validation ────────────────────────────────────────────────

  #syncValidity() {
    const anchor = this.querySelector('.cfb-session-format__group') ?? this
    if (this.hasAttribute('required') && !this.#value) {
      this.#internals.setValidity({ valueMissing: true }, VALIDATION_MESSAGE, anchor)
    } else {
      this.#internals.setValidity({})
    }
  }

  // ── Form lifecycle callbacks ──────────────────────────────────

  formResetCallback() {
    this.#value = ''
    this.#internals.setFormValue(null)
    this.#reflect()
    this.#syncValidity()
  }

  formDisabledCallback(disabled) {
    this.querySelectorAll('.cfb-session-format__tile').forEach(tile => {
      tile.disabled = disabled
    })
  }

  // Here is example of the styled component that has emojis for session formats
  #render() {
    this.innerHTML = `
            <div class="cfb-session-format__group" role="radiogroup" aria-label="Session format">
                ${OPTIONS.map(t => `
                    <button type="button" role="radio" class="cfb-session-format__tile"
                        data-value="${escapeAttr(t.value)}"
                        aria-checked="false"
                        tabindex="-1">
                        <span class="cfb-session-format__emoji" aria-hidden="true">${t.emoji}</span>
                        <span class="cfb-session-format__label">${t.label}</span>
                    </button>
                `).join('')}
            </div>
        `
    this.#reflect()
  }
}
