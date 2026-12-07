import { expect } from 'chai'
import {
  cleanup,
  defineOnce,
  fixture,
  waitUntil,
} from 'cfb-testing-utils'
import { CfbHeader } from '../index.js'
import createScheduleStore, { resetForTests } from '../src/schedule-store.js'

const scheduleStore = createScheduleStore()

beforeEach(() => {
  resetForTests()
  defineOnce(CfbHeader.elementName, CfbHeader)
})

afterEach(cleanup)

describe('cfb-header', () => {
  it('renders the schedule name for a known event id', async () => {
    await scheduleStore.saveSchedule({
      eventId: 'evt-a',
      name: 'CodeFreeze',
      location: 'Tampere',
      date: '2026',
    })

    const el = await fixture('<cfb-header data-event-id="evt-a"></cfb-header>')

    await waitUntil(() => el.querySelector('h2')?.textContent === 'CodeFreeze')
    expect(el.querySelector('h2').textContent).to.equal('CodeFreeze')
  })

  it('shows a placeholder when there is no event id', async () => {
    const el = await fixture('<cfb-header></cfb-header>')

    expect(el.textContent).to.include('Waiting for conference details')
  })
})
