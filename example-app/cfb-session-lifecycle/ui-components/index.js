// Capability: Session Lifecycle — packaged as a Shell module.
//
// Live updates over a WebSocket. Its transport is a socket, not HTTP, so it
// needs no injected HttpClient — the socket URL arrives as a DOM attribute
// (`data-url`) on <cfb-live-session-updates>. The module only registers the
// element (run).

import { CfbLiveSessionUpdates } from './src/cfb-live-session-updates.js'

export class SessionLifecycleModule {
  async configure() {}

  async activate() {}

  async run() {
    customElements.define(CfbLiveSessionUpdates.elementName, CfbLiveSessionUpdates)
  }
}

export { CfbLiveSessionUpdates }
