// Capability: Session Scheduling — packaged as a Shell module.
//
// Reads the schedule (conference name + rooms/days) for an event. The
// composition root injects an HttpClient (`http`); this module configures its
// own read seam with it (configure) and registers its elements (run).

import { CfbHeader } from './src/cfb-header.js'
import { CfbScheduleLoader } from './src/cfb-schedule-loader.js'
import { configureScheduleApi } from './src/backend-api.js'

export class SessionSchedulingModule {
  #http

  constructor({ http }) {
    this.#http = http
  }

  async configure() {
    configureScheduleApi({ http: this.#http })
  }

  async activate() {}

  async run() {
    customElements.define(CfbHeader.elementName, CfbHeader)
    customElements.define(CfbScheduleLoader.elementName, CfbScheduleLoader)
  }
}

export { CfbHeader, CfbScheduleLoader }
