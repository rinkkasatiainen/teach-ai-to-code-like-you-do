import { expect, use } from 'chai'
import { loaderSignalDetailWith } from 'cfb-board-administration-contracts'
import { cleanup, defineOnce, fixture, schemaMatcher } from 'cfb-testing-utils'
import { CfbBoardOrchestrator } from '../index.js'

use(schemaMatcher)

describe('<cfb-board-orchestrator>', () => {
  beforeEach(() => {
    defineOnce(CfbBoardOrchestrator.elementName, CfbBoardOrchestrator)
  })

  afterEach(cleanup)

  it('fans schedule-loaded out to .listens-event-changes', async () => {
    const el = await fixture(`
      <cfb-board-orchestrator>
        <div class="listens-event-changes"></div>
        <div class="listens-schedule-updates"></div>
      </cfb-board-orchestrator>
    `)
    const eventChanges = el.querySelector('.listens-event-changes')
    const detail = loaderSignalDetailWith({ eventId: 'evt-a', updatedAt: 1 })

    el.dispatchEvent(
      new CustomEvent('cfb-schedule-loaded', {
        bubbles: true,
        composed: true,
        detail,
      }),
    )

    expect(eventChanges.dataset.eventId).to.equal('evt-a')
  })

  it('fans both loaders out to .listens-schedule-updates once sessions load', async () => {
    const el = await fixture(`
      <cfb-board-orchestrator>
        <div class="listens-event-changes"></div>
        <div class="listens-schedule-updates"></div>
      </cfb-board-orchestrator>
    `)
    const scheduleUpdates = el.querySelector('.listens-schedule-updates')

    el.dispatchEvent(
      new CustomEvent('cfb-schedule-loaded', {
        bubbles: true,
        composed: true,
        detail: loaderSignalDetailWith({ eventId: 'evt-a', updatedAt: 1 }),
      }),
    )
    el.dispatchEvent(
      new CustomEvent('cfb-sessions-loaded', {
        bubbles: true,
        composed: true,
        detail: loaderSignalDetailWith({ eventId: 'evt-a', updatedAt: 2 }),
      }),
    )

    expect(scheduleUpdates.dataset.eventId).to.equal('evt-a')
    expect(scheduleUpdates.getAttribute('data-latest-updated-at')).to.equal('2')
  })

  it('stops updating children after disconnectedCallback', async () => {
    const el = await fixture(`
      <cfb-board-orchestrator>
        <div class="listens-event-changes"></div>
        <div class="listens-schedule-updates"></div>
      </cfb-board-orchestrator>
    `)
    const eventChanges = el.querySelector('.listens-event-changes')
    const scheduleUpdates = el.querySelector('.listens-schedule-updates')

    el.dispatchEvent(
      new CustomEvent('cfb-schedule-loaded', {
        bubbles: true,
        composed: true,
        detail: loaderSignalDetailWith({ eventId: 'evt-a', updatedAt: 1 }),
      }),
    )
    el.dispatchEvent(
      new CustomEvent('cfb-sessions-loaded', {
        bubbles: true,
        composed: true,
        detail: loaderSignalDetailWith({ eventId: 'evt-a', updatedAt: 2 }),
      }),
    )

    expect(eventChanges.dataset.eventId).to.equal('evt-a')
    expect(scheduleUpdates.getAttribute('data-latest-updated-at')).to.equal('2')

    el.remove()

    el.dispatchEvent(
      new CustomEvent('cfb-schedule-loaded', {
        bubbles: true,
        composed: true,
        detail: loaderSignalDetailWith({ eventId: 'evt-b', updatedAt: 99 }),
      }),
    )
    el.dispatchEvent(
      new CustomEvent('cfb-sessions-loaded', {
        bubbles: true,
        composed: true,
        detail: loaderSignalDetailWith({ eventId: 'evt-b', updatedAt: 100 }),
      }),
    )

    expect(eventChanges.dataset.eventId).to.equal('evt-a')
    expect(scheduleUpdates.dataset.eventId).to.equal('evt-a')
    expect(scheduleUpdates.getAttribute('data-latest-updated-at')).to.equal('2')
  })
})
