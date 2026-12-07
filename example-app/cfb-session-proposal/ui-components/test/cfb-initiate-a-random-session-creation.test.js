import { expect } from 'chai'
import { MockHttpClient } from 'cfb-fetch-mocks'
import {
  cleanup,
  defineOnce,
  fixture,
  tick,
} from 'cfb-testing-utils'
import {
  SessionProposalModule,
  CfbInitiateARandomSessionCreation,
} from '../index.js'

describe('<cfb-initiate-a-random-session-creation>', () => {
  /** @type {ReturnType<typeof MockHttpClient.with>} */
  let http

  beforeEach(async () => {
    http = MockHttpClient.with([
      ['POST', '/demo/random-session/evt-a', { status: 200, body: { id: 'r1' } }],
    ])
    await new SessionProposalModule({ http }).configure()
    defineOnce(
      CfbInitiateARandomSessionCreation.elementName,
      CfbInitiateARandomSessionCreation,
    )
  })

  afterEach(cleanup)

  it('POSTs /demo/random-session/<eventId> when the button is clicked', async () => {
    const el = await fixture(
      '<cfb-initiate-a-random-session-creation data-event-id="evt-a"></cfb-initiate-a-random-session-creation>',
    )

    el.querySelector('button').click()
    await tick(0)

    expect(http.calls.map((c) => `${c.method} ${c.path}`)).to.include(
      'POST /demo/random-session/evt-a',
    )
  })

  it('does nothing useful when data-event-id is missing', async () => {
    const el = await fixture(
      '<cfb-initiate-a-random-session-creation></cfb-initiate-a-random-session-creation>',
    )

    el.querySelector('button').click()
    await tick(0)

    expect(http.calls).to.have.length(0)
  })
})
