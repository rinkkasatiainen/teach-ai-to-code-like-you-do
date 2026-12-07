// Capability: Session Categorization.
//
// <cfb-label> turns a category *label* into a coloured pill. Callers pass only a
// semantic label (`data-label="Frontend"`); everything else is resolved for them.
//
// The colour is split into three layers, each owned by a different package:
//
//   Layer 3 — THIS capability: which labels exist + label → a colour *token*
//             (the KNOWN_TAGS vocabulary below). A domain decision: e.g.
//             "Frontend" and "A11y" read as the same colour family.
//   Layer 2 — design system (<cfb-tag>): renders a pill from a colour token,
//             not knowing which label chose it.
//   Layer 1 — cfb-tokens (cfb-tag.css): what each token actually is (#hex).
//
// So this file names a *token* ("green"), never a raw colour value. Other
// capabilities compose <cfb-label> in the DOM and never import this vocabulary,
// which keeps categorization the single owner.

// Layer 3 vocabulary: label → design-system colour token.
const KNOWN_TAGS = [
  { label: 'Frontend', color: 'green' },
  { label: 'Backend', color: 'red' },
  { label: 'Architecture', color: 'blue' },
  { label: 'Testing', color: 'purple' },
  { label: 'Keynote', color: 'blue' },
  { label: 'Workshop', color: 'orange' },
  { label: 'A11y', color: 'green' },
  { label: 'Data', color: 'red' },
  { label: 'Talk', color: 'orange' },
]

// Internal to this capability — the label → colour-token rule nobody else needs
// to know. Returns a token name from the design-system's published set.
function labelToColorToken(label) {
  const match = KNOWN_TAGS.find(t => t.label.toLowerCase() === String(label).toLowerCase())
  return match?.color ?? 'blue'
}

function escapeAttr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;')
}

export class CfbLabel extends HTMLElement {
  static elementName = 'cfb-label'

  static get observedAttributes() {
    // `data-removable` is a pass-through flag for the edit context (the form sets
    // it; cards never do). We forward it to the pill, which owns the × affordance
    // because it owns the border. The label doubles as the dismiss identifier.
    return ['data-label', 'data-removable']
  }

  connectedCallback() {
    this.#render()
  }

  attributeChangedCallback() {
    this.#render()
  }

  #render() {
    const label = this.dataset.label ?? ''
    const color = labelToColorToken(label)

    const removable = this.hasAttribute('data-removable') ? ' data-removable' : ''

    // The atom renders the pill; we only decided its colour token and forward
    // the (optional) remove affordance flag.
    this.innerHTML = `<cfb-tag data-label="${escapeAttr(label)}" data-color="${color}"${removable}></cfb-tag>`
  }
}
