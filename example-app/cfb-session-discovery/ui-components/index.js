// Capability: Session Discovery — packaged as a Shell module.
//
// The composition root injects an HttpClient (`http`). This module owns *when*
// its pieces come online: it configures its own backend seam with the injected
// transport (configure), then registers its custom elements (run). It never
// imports cfb-fetch — it only knows the HttpClient shape it was handed.

import { CfbSchedule } from './src/cfb-schedule.js'
import { CfbSessionCard } from './src/cfb-session-card.js'
import { CfbSessionLoader } from './src/cfb-session-loader.js'
import { CfbSessionStoreUpdates } from './src/cfb-session-store-updates.js'
import { configureSessionsApi } from './src/backend-api.js'

export class SessionDiscoveryModule {
  #http

  constructor({ http }) {
    this.#http = http
  }

  async configure() {
    configureSessionsApi({ http: this.#http })
  }

  async activate() {}

  async run() {
    customElements.define(CfbSchedule.elementName, CfbSchedule)
    customElements.define(CfbSessionCard.elementName, CfbSessionCard)
    customElements.define(CfbSessionLoader.elementName, CfbSessionLoader)
    customElements.define(CfbSessionStoreUpdates.elementName, CfbSessionStoreUpdates)
  }
}

export { CfbSchedule, CfbSessionCard, CfbSessionLoader, CfbSessionStoreUpdates }
