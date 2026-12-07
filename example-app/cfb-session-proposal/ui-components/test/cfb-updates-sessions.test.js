import { expect, use } from 'chai'
import { MockHttpClient } from 'cfb-fetch-mocks'
import { proposedSessionWith } from 'cfb-session-proposal-contracts'
import {
  cleanup,
  defineOnce,
  fixture,
  schemaMatcher,
  waitForEvent,
} from 'cfb-testing-utils'
import { SessionProposalModule, CfbUpdatesSessions } from '../index.js'
import {
  SESSION_REMOVED,
  cfbSessionCreated,
  cfbSessionUpdated,
} from '../src/session-events.js'

use(schemaMatcher)

describe('<cfb-updates-sessions>', () => {
  /** @type {ReturnType<typeof MockHttpClient.with>} */
  let http

  beforeEach(async () => {
    http = MockHttpClient.with([
      ['PUT', '/api/sessions/evt-a/s1', { status: 200, body: {} }],
      ['PATCH', '/api/sessions/evt-a/s1', { status: 200, body: {} }],
      ['DELETE', '/api/sessions/evt-a/s1', { status: 204 }],
    ])
    await new SessionProposalModule({ http }).configure()
    defineOnce('cfb-updates-sessions', CfbUpdatesSessions)
  })

  afterEach(cleanup)

  it('PUTs on SESSION_CREATED and notifies backend-updated', async () => {
    const el = await fixture(
      '<cfb-updates-sessions data-event-id="evt-a"></cfb-updates-sessions>',
    )
    const session = proposedSessionWith({ id: 's1', title: 'Created' })

    const updated = waitForEvent(el, 'cfb-sessions-backend-updated')
    el.dispatchEvent(cfbSessionCreated(session))
    await updated

    expect(http.calls.map((c) => `${c.method} ${c.path}`)).to.include(
      'PUT /api/sessions/evt-a/s1',
    )
  })

  it('PATCHes on SESSION_UPDATED and notifies backend-updated', async () => {
    const el = await fixture(
      '<cfb-updates-sessions data-event-id="evt-a"></cfb-updates-sessions>',
    )
    const session = proposedSessionWith({ id: 's1', title: 'Updated' })

    const updated = waitForEvent(el, 'cfb-sessions-backend-updated')
    el.dispatchEvent(cfbSessionUpdated(session))
    await updated

    expect(http.calls.map((c) => `${c.method} ${c.path}`)).to.include(
      'PATCH /api/sessions/evt-a/s1',
    )
  })

  it('DELETEs on SESSION_REMOVED with { sessionId } and notifies backend-updated', async () => {
    const el = await fixture(
      '<cfb-updates-sessions data-event-id="evt-a"></cfb-updates-sessions>',
    )

    const updated = waitForEvent(el, 'cfb-sessions-backend-updated')
    el.dispatchEvent(
      new CustomEvent(SESSION_REMOVED, {
        bubbles: true,
        composed: true,
        detail: { sessionId: 's1' },
      }),
    )
    await updated

    expect(http.calls.map((c) => `${c.method} ${c.path}`)).to.include(
      'DELETE /api/sessions/evt-a/s1',
    )
  })
})
