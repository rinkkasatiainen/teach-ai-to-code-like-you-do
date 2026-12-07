// Capability: Board Administration — packaged as a Shell module.
//
// The board orchestrator coordinates the other capabilities purely through the
// DOM (bubbling events + attributes); it imports none of them. No backend, no
// injected transport — the module only registers its element.

import { CfbBoardOrchestrator } from './src/cfb-board-orchestrator.js'

export class BoardAdministrationModule {
  async configure() {}

  async activate() {}

  async run() {
    customElements.define(CfbBoardOrchestrator.elementName, CfbBoardOrchestrator)
  }
}

export { CfbBoardOrchestrator }
