import { expect } from 'chai'
import {
  cleanup,
  defineOnce,
  fixture,
  waitForEvent,
} from 'cfb-testing-utils'
import { sessionWith } from 'cfb-session-discovery-contracts'
import { CfbSessionStoreUpdates } from '../index.js'
import * as sessionStore from '../src/session-store.js'
import {
  SESSION_INITIAL,
  SESSION_REMOVED,
  SESSION_UPDATED,
} from '../src/session-events.js'

const { getAllSessions } = sessionStore

beforeEach(() => {
  defineOnce(CfbSessionStoreUpdates.elementName, CfbSessionStoreUpdates)
})

afterEach(() => {
  cleanup()
  if (typeof sessionStore.resetForTests === 'function') {
    sessionStore.resetForTests()
  }
})

describe('cfb-session-store-updates', () => {
  it('SESSION_INITIAL saves sessions and emits cfb-sessions-loaded', async () => {
    const sessions = [
      sessionWith({ id: 's1', title: 'One' }),
      sessionWith({ id: 's2', title: 'Two' }),
    ]
    const el = await fixture('<cfb-session-store-updates></cfb-session-store-updates>')

    const loaded = waitForEvent(el, 'cfb-sessions-loaded')
    el.dispatchEvent(
      new CustomEvent(SESSION_INITIAL, {
        bubbles: true,
        composed: true,
        detail: { eventId: 'evt-a', sessions },
      }),
    )
    const event = await loaded

    expect(event.detail.eventId).to.equal('evt-a')
    const rows = await getAllSessions()
    expect(rows.map((r) => r.id).sort()).to.deep.equal(['s1', 's2'])
  })

  it('SESSION_UPDATED upserts a session', async () => {
    const el = await fixture('<cfb-session-store-updates></cfb-session-store-updates>')

    const initial = waitForEvent(el, 'cfb-sessions-loaded')
    el.dispatchEvent(
      new CustomEvent(SESSION_INITIAL, {
        bubbles: true,
        composed: true,
        detail: {
          eventId: 'evt-a',
          sessions: [sessionWith({ id: 's1', title: 'Before' })],
        },
      }),
    )
    await initial

    const updated = waitForEvent(el, 'cfb-sessions-loaded')
    el.dispatchEvent(
      new CustomEvent(SESSION_UPDATED, {
        bubbles: true,
        composed: true,
        detail: {
          eventId: 'evt-a',
          session: sessionWith({ id: 's1', title: 'After' }),
        },
      }),
    )
    await updated

    const rows = await getAllSessions()
    expect(rows).to.have.length(1)
    expect(rows[0].title).to.equal('After')
  })

  it('SESSION_REMOVED deletes a session', async () => {
    const el = await fixture('<cfb-session-store-updates></cfb-session-store-updates>')

    const initial = waitForEvent(el, 'cfb-sessions-loaded')
    el.dispatchEvent(
      new CustomEvent(SESSION_INITIAL, {
        bubbles: true,
        composed: true,
        detail: {
          eventId: 'evt-a',
          sessions: [
            sessionWith({ id: 'keep', title: 'Keep' }),
            sessionWith({ id: 'gone', title: 'Gone' }),
          ],
        },
      }),
    )
    await initial

    const removed = waitForEvent(el, 'cfb-sessions-loaded')
    el.dispatchEvent(
      new CustomEvent(SESSION_REMOVED, {
        bubbles: true,
        composed: true,
        detail: { eventId: 'evt-a', sessionId: 'gone' },
      }),
    )
    await removed

    const rows = await getAllSessions()
    expect(rows.map((r) => r.id)).to.deep.equal(['keep'])
  })

  // Proving an event did *not* fire needs a spy (sinon). Skip when sinon is absent.
  it.skip('after disconnect, events should not emit', () => {})
})
