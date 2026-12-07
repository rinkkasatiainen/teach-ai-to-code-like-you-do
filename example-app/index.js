// Composition root — CodeFreeze Board.
//
// This is the ONE place that names concrete infrastructure. It builds a single
// authenticated HttpClient and injects it into the capabilities that need it,
// then drives them through the Shell lifecycle (configure → activate → run).
//
// Capabilities never import cfb-fetch or each other. They are added here as
// Shell modules; cross-capability coordination happens in the DOM (bubbling
// events + attributes), not in the import graph. Because the client is built
// here and handed to each module, there is exactly one transport and one auth
// model — no reliance on a package manager deduping a shared dependency.

import { Shell } from 'cfb-shell'
import { createAuthorizedHttpClient } from 'cfb-fetch'
import { DesignSystemModule } from 'cfb-design-system'
import { SessionCategorizationModule } from 'cfb-session-categorization'
import { SessionDiscoveryModule } from 'cfb-session-discovery'
import { SessionSchedulingModule } from 'cfb-session-scheduling'
import { SessionProposalModule } from 'cfb-session-proposal'
import { SessionLifecycleModule } from 'cfb-session-lifecycle'
import { BoardAdministrationModule } from 'cfb-board-administration'

// ─── Runtime configuration, discovered from the host page ───────────────────
// Only known after the app is embedded — read it from <meta> with a fallback.
const readMeta = (name, fallback) =>
  document.querySelector(`meta[name="${name}"]`)?.content ?? fallback

const backendUrl = readMeta('backend-url', 'http://localhost:3001')

// ─── The single authenticated transport ─────────────────────────────────────
// `getToken` is called before every request, so an expiring token can be
// refreshed without rebuilding the client. Here it reads a demo token from a
// <meta> tag; a real app would source it from an auth session / silent renew.
const http = createAuthorizedHttpClient({
  baseUrl: backendUrl,
  getToken: () => readMeta('api-token', undefined),
})

// ─── Compose the application ────────────────────────────────────────────────
// Libraries and capabilities are all Shell modules. The three that talk to the
// backend receive the HttpClient; the rest need nothing injected.
const shell = new Shell()

shell.addModule(new DesignSystemModule())
shell.addModule(new SessionCategorizationModule())
shell.addModule(new SessionDiscoveryModule({ http }))
shell.addModule(new SessionSchedulingModule({ http }))
shell.addModule(new SessionProposalModule({ http }))
shell.addModule(new SessionLifecycleModule())
shell.addModule(new BoardAdministrationModule())

async function init() {
  await shell.configure()
  await shell.activate()
  await shell.run()
}

init()

// ─── Event-switcher buttons ─────────────────────────────────────────────────
// Swap the active event id on the loaders + live feed; the orchestrator does the
// rest (waits for both loaders, then refreshes the schedule).
document.addEventListener('DOMContentLoaded', () => {
  const buttons = document.querySelectorAll('[data-load-event]')

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const eventId = btn.dataset.loadEvent
      buttons.forEach((b) => b.classList.toggle('active', b === btn))

      document
        .querySelectorAll(
          'cfb-schedule-loader, cfb-session-loader, cfb-live-session-updates, cfb-initiate-a-random-session-creation'
        )
        .forEach((el) => el.setAttribute('data-event-id', eventId))
    })
  })
})
