// Library: Design System — packaged as a Shell module.
//
// Generic, capability-agnostic UI atoms/molecules (a tag pill, a menu, a
// flip-card). A *library*, not a capability: it has no backend and no contracts,
// and capabilities never import it in JS — they compose its elements in the DOM.
// The module simply registers those elements so the DOM can upgrade them.

import { CfbTag } from './cfb-tag.js'
import { CfbMenu } from './cfb-menu.js'
import { CfbFlipCard } from './cfb-flip-card.js'

export class DesignSystemModule {
  async configure() {}

  async activate() {}

  async run() {
    // CfbTag has no static elementName — register with its literal.
    customElements.define('cfb-tag', CfbTag)
    customElements.define(CfbMenu.elementName, CfbMenu)
    customElements.define(CfbFlipCard.elementName, CfbFlipCard)
  }
}

export { CfbTag, CfbMenu, CfbFlipCard }
