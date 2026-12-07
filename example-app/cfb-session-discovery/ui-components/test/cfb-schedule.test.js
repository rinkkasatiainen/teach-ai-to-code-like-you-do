import { expect } from 'chai'
import {
  cleanup,
  defineOnce,
  fixture,
  waitUntil,
} from 'cfb-testing-utils'
import { sessionWith } from 'cfb-session-discovery-contracts'
import { CfbSchedule } from '../index.js'
import * as sessionStore from '../src/session-store.js'

const { saveSessions } = sessionStore

beforeEach(() => {
  defineOnce(CfbSchedule.elementName, CfbSchedule)
})

afterEach(() => {
  cleanup()
  if (typeof sessionStore.resetForTests === 'function') {
    sessionStore.resetForTests()
  }
})

describe('cfb-schedule', () => {
  it('renders a cfb-session-card seam after data-latest-updated-at', async () => {
    const session = sessionWith({
      id: 's1',
      title: 'Opening Keynote',
      day: 'Wednesday',
    })
    await saveSessions([session])

    const el = await fixture('<cfb-schedule></cfb-schedule>')
    el.setAttribute('data-latest-updated-at', String(Date.now()))

    await waitUntil(() => el.querySelector('cfb-session-card'))

    const card = el.querySelector('cfb-session-card')
    expect(card.getAttribute('data-session-details')).to.include(session.title)
  })

  it('shows a placeholder when there are no sessions', async () => {
    const el = await fixture('<cfb-schedule></cfb-schedule>')

    expect(el.textContent).to.include('No sessions yet')
  })
})
