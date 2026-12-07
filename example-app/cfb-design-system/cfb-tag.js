// Step 1 - <cfb-tag>
//
// An "atom": the smallest building block of the board. It owns nothing more
// than a label and a colour *token*, and knows nothing about cards, columns,
// or the board.
//
// LAYER 2 of the colour split (see cfb-session-categorization/cfb-label.js):
// this atom accepts one of the design-system's published colour tokens and maps
// it to a class. It does NOT know what the token resolves to (that is cfb-tokens,
// layer 1) nor which label deserves which token (that is Categorization, layer 3).
//
// Optional `data-removable`: renders a × *inside* the pill's border (only the
// tag owns that border, so the affordance must live here) and emits a bubbling
// `cfb-dismiss` event carrying the tag's own `data-label`. It never mutates
// anything — whoever owns the data listens and removes.

const SUPPORTED_COLORS = ['red', 'orange', 'green', 'blue', 'purple']

function escape(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export class CfbTag extends HTMLElement {
  // Only these attributes trigger attributeChangedCallback.
  static get observedAttributes() {
    return ['data-label', 'data-color', 'data-removable']
  }

  connectedCallback() {
    this.#render()
  }

  attributeChangedCallback() {
    // Re-render whenever an observed attribute changes after mount.
    // Guard: attributeChangedCallback can fire before connectedCallback
    // (Scenario 3), but #render is safe to call at any point.
    this.#render()
  }

  #render() {
    // Both styles asked for by the challenge: dataset for label, getAttribute for color.
    const label = this.dataset.label ?? ''
    const color = this.getAttribute('data-color')
    const removable = this.hasAttribute('data-removable')

    const classes = ['cfb-tag']
    if (color && SUPPORTED_COLORS.includes(color)) {
      classes.push(`cfb-tag--${color}`)
    }
    if (removable) {
      classes.push('cfb-tag--removable')
    }

    if (!removable) {
      this.innerHTML = `<span class="${classes.join(' ')}">${escape(label)}</span>`
      return
    }

    // The × is a child of the pill span, so it sits inside the border.
    this.innerHTML = `<span class="${classes.join(' ')}">`
      + `<span class="cfb-tag__label">${escape(label)}</span>`
      + `<button type="button" class="cfb-tag__remove"`
      + ` aria-label="Remove ${escape(label)}">&times;</button>`
      + `</span>`

    this.querySelector('.cfb-tag__remove').addEventListener('click', this.#onRemove)
  }

  #onRemove = (evt) => {
    evt.stopPropagation()
    this.dispatchEvent(new CustomEvent('cfb-dismiss', {
      bubbles: true,
      composed: true,
      detail: { value: this.dataset.label ?? '' },
    }))
  }
}
