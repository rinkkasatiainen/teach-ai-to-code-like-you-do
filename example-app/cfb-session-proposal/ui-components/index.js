// Capability: Session Proposal — packaged as a Shell module.
//
// Writes sessions (create / edit / remove / random). The composition root
// injects an HttpClient (`http`); this module configures its own write seam with
// it (configure) and registers its custom elements (run). cfb-fetch is never
// imported here — only the HttpClient shape crosses the boundary.

import { CfbEditSessionForm } from './src/cfb-edit-session-form.js'
import { CfbAddSessionForm } from './src/cfb-add-session-form.js'
import { CfbInitiateARandomSessionCreation } from './src/cfb-initiate-a-random-session-creation.js'
import { CfbUpdatesSessions } from './src/cfb-updates-sessions.js'
import { configureProposalApi } from './src/backend-api.js'

export class SessionProposalModule {
  #http

  constructor({ http }) {
    this.#http = http
  }

  async configure() {
    configureProposalApi({ http: this.#http })
  }

  async activate() {}

  async run() {
    customElements.define(CfbEditSessionForm.elementName, CfbEditSessionForm)
    customElements.define(CfbAddSessionForm.elementName, CfbAddSessionForm)
    customElements.define(
      CfbInitiateARandomSessionCreation.elementName,
      CfbInitiateARandomSessionCreation
    )
    // CfbUpdatesSessions has no static elementName — register with its literal.
    customElements.define('cfb-updates-sessions', CfbUpdatesSessions)
  }
}

export {
  CfbEditSessionForm,
  CfbAddSessionForm,
  CfbInitiateARandomSessionCreation,
  CfbUpdatesSessions,
}
