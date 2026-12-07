import { expect, use } from 'chai'
import { MockHttpClient } from 'cfb-fetch-mocks'
import {
  sessionWith,
  sessionsCollectionWith,
  sessionDataReceivedDetailSchema,
} from 'cfb-session-discovery-contracts'
import {
  cleanup,
  defineOnce,
  fixture,
  fixtureAndWaitFor,
  schemaMatcher,
  tick,
  waitForEvent,
} from 'cfb-testing-utils'
import { SessionDiscoveryModule, CfbSessionLoader } from '../index.js'
import { SESSION_INITIAL } from '../src/session-events.js'

use(schemaMatcher)

const SESSIONS_A = [sessionWith({ id: 'a1', title: 'Alpha' })]
const SESSIONS_B = [sessionWith({ id: 'b1', title: 'Beta' })]

beforeEach(async () => {
  const http = MockHttpClient.with([
    ['GET', '/api/sessions/evt-a', { status: 200, body: sessionsCollectionWith({ eventId: 'evt-a', sessions: SESSIONS_A }) }],
    ['GET', '/api/sessions/evt-b', { status: 200, body: sessionsCollectionWith({ eventId: 'evt-b', sessions: SESSIONS_B }) }],
    ['GET', '/api/sessions/missing', { status: 404 }],
    ['GET', '/api/sessions/slow', { hang: true }],
  ])
  await new SessionDiscoveryModule({ http }).configure()
  defineOnce(CfbSessionLoader.elementName, CfbSessionLoader)
})

afterEach(cleanup)

describe('cfb-session-loader', () => {
  it('200 → dispatches cfb-session-data-received and dataset.state is done', async () => {
    const { el, event } = await fixtureAndWaitFor(
      '<cfb-session-loader data-event-id="evt-a"></cfb-session-loader>',
      SESSION_INITIAL,
    )

    expect(event.detail.eventId).to.equal('evt-a')
    expect(event.detail.sessions).to.deep.equal(SESSIONS_A)
    expect(event.detail).to.matchSchema(sessionDataReceivedDetailSchema)
    expect(el.dataset.state).to.equal('done')
  })

  it('404 → dispatches cfb-loader-error and dataset.state is error', async () => {
    const { el, event } = await fixtureAndWaitFor(
      '<cfb-session-loader data-event-id="missing"></cfb-session-loader>',
      'cfb-loader-error',
    )

    expect(event.detail.loader).to.equal('sessions')
    expect(event.detail.eventId).to.equal('missing')
    expect(el.dataset.state).to.equal('error')
  })

  it('hang → dataset.state stays loading', async () => {
    const el = await fixture(
      '<cfb-session-loader data-event-id="slow"></cfb-session-loader>',
    )
    await tick()
    await Promise.resolve()

    expect(el.dataset.state).to.equal('loading')
  })

  it('changing data-event-id re-fetches', async () => {
    const { el } = await fixtureAndWaitFor(
      '<cfb-session-loader data-event-id="evt-a"></cfb-session-loader>',
      SESSION_INITIAL,
    )

    const next = waitForEvent(el, SESSION_INITIAL)
    el.setAttribute('data-event-id', 'evt-b')
    const event = await next

    expect(event.detail.eventId).to.equal('evt-b')
    expect(event.detail.sessions).to.deep.equal(SESSIONS_B)
    expect(el.dataset.state).to.equal('done')
  })
})
