// Capability: Session Categorization — packaged as a Shell module.
//
// Owns the session *classification vocabularies* — topic labels and session
// format — and the elements that render/pick them: <cfb-label> (a label → a
// coloured pill) and <cfb-session-format> (the format picker). Nobody imports
// the vocabularies; other capabilities compose these elements in the DOM.
// No backend, no injected transport — the module only registers its elements.

import { CfbLabel } from './src/cfb-label.js'
import { CfbSessionFormat } from './src/cfb-session-format.js'

export class SessionCategorizationModule {
  async configure() {}

  async activate() {}

  async run() {
    customElements.define(CfbLabel.elementName, CfbLabel)
    customElements.define(CfbSessionFormat.elementName, CfbSessionFormat)
  }
}

export { CfbLabel, CfbSessionFormat }
