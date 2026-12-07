import { expect } from 'chai'
import { MockHttpClient } from 'cfb-fetch-mocks'
import {
  cleanup,
  defineOnce,
  fixture,
  fixtureAndWaitFor,
  tick,
} from 'cfb-testing-utils'
import { SessionSchedulingModule, CfbScheduleLoader } from '../index.js'
import { resetForTests } from '../src/schedule-store.js'

const SCHEDULE = {
  eventId: 'evt-a',
  name: 'CodeFreeze',
  location: 'Tampere',
  date: '2026',
}

beforeEach(async () => {
  resetForTests()
  const http = MockHttpClient.with([
    ['GET', '/api/schedule/evt-a', { status: 200, body: SCHEDULE }],
    ['GET', '/api/schedule/missing', { status: 404 }],
    ['GET', '/api/schedule/slow', { hang: true }],
  ])
  await new SessionSchedulingModule({ http }).configure()
  defineOnce(CfbScheduleLoader.elementName, CfbScheduleLoader)
})

afterEach(cleanup)

describe('cfb-schedule-loader', () => {
  it('200 → dispatches cfb-schedule-loaded and dataset.state is done', async () => {
    const { el, event } = await fixtureAndWaitFor(
      '<cfb-schedule-loader data-event-id="evt-a"></cfb-schedule-loader>',
      'cfb-schedule-loaded',
    )

    expect(event.detail.eventId).to.equal('evt-a')
    expect(el.dataset.state).to.equal('done')
  })

  it('404 → dispatches cfb-loader-error and dataset.state is error', async () => {
    const { el, event } = await fixtureAndWaitFor(
      '<cfb-schedule-loader data-event-id="missing"></cfb-schedule-loader>',
      'cfb-loader-error',
    )

    expect(event.detail.loader).to.equal('schedule')
    expect(event.detail.eventId).to.equal('missing')
    expect(el.dataset.state).to.equal('error')
  })

  it('hang → dataset.state stays loading', async () => {
    const el = await fixture('<cfb-schedule-loader></cfb-schedule-loader>')
    el.setAttribute('data-event-id', 'slow')
    await tick()
    await Promise.resolve()

    expect(el.dataset.state).to.equal('loading')
  })
})
