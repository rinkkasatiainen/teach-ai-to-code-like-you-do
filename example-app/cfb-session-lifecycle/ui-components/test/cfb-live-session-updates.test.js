import { expect, use } from 'chai'
import {
  sessionUpdatedDetailSchema,
  sessionRemovedDetailSchema,
  sessionWith,
} from 'cfb-session-lifecycle-contracts'
import {
  cleanup,
  countEvents,
  defineOnce,
  FakeWebSocket,
  fixture,
  schemaMatcher,
  waitForEvent,
} from 'cfb-testing-utils'
import { CfbLiveSessionUpdates } from '../index.js'
import { SESSION_REMOVED, SESSION_UPDATED } from '../src/session-events.js'

use(schemaMatcher)

const WS_URL = 'ws://localhost:3001/ws/sessions'

// Assert on plain data. A failing diff that contains a socket object hangs web-test-runner.
const urls = () => FakeWebSocket.instances.map((s) => s.url)

describe('<cfb-live-session-updates>', () => {
  let OriginalWebSocket

  beforeEach(() => {
    OriginalWebSocket = window.WebSocket
    window.WebSocket = FakeWebSocket
    FakeWebSocket.reset()
    defineOnce(CfbLiveSessionUpdates.elementName, CfbLiveSessionUpdates)
  })

  afterEach(async () => {
    // Restore first: the test runner reports over its own WebSocket, and must never get the fake.
    window.WebSocket = OriginalWebSocket
    cleanup()
    // Let closing sockets finish, so their late `close` events can't land in the next test.
    await Promise.all(FakeWebSocket.instances.filter((s) => s.closeRequested).map((s) => s.closed))
  })

  async function mountOpen(eventId = 'evt-a') {
    const el = await fixture(
      `<cfb-live-session-updates data-url="${WS_URL}" data-event-id="${eventId}"></cfb-live-session-updates>`,
    )
    const socket = FakeWebSocket.last
    socket.open()
    return { el, socket }
  }

  describe('connecting', () => {
    it('opens a socket whose URL ends with the encoded event id', async () => {
      await fixture(
        `<cfb-live-session-updates data-url="${WS_URL}" data-event-id="evt a/1"></cfb-live-session-updates>`,
      )

      expect(FakeWebSocket.last.url).to.equal(`${WS_URL}/${encodeURIComponent('evt a/1')}`)
    })

    it('drops trailing slashes from the base URL', async () => {
      await fixture(
        `<cfb-live-session-updates data-url="${WS_URL}//" data-event-id="evt-a"></cfb-live-session-updates>`,
      )

      expect(FakeWebSocket.last.url).to.equal(`${WS_URL}/evt-a`)
    })

    it('opens exactly one socket per mount', async () => {
      await fixture(
        `<cfb-live-session-updates data-url="${WS_URL}" data-event-id="evt-a"></cfb-live-session-updates>`,
      )

      expect(urls()).to.deep.equal([`${WS_URL}/evt-a`])
    })

    it('opens nothing without an event id', async () => {
      await fixture(`<cfb-live-session-updates data-url="${WS_URL}"></cfb-live-session-updates>`)

      expect(urls()).to.deep.equal([])
    })

    it('opens nothing without a URL', async () => {
      await fixture('<cfb-live-session-updates data-event-id="evt-a"></cfb-live-session-updates>')

      expect(urls()).to.deep.equal([])
    })

    it('opens nothing until the element is connected', () => {
      const el = document.createElement(CfbLiveSessionUpdates.elementName)
      el.dataset.url = WS_URL
      el.dataset.eventId = 'evt-a'

      expect(urls()).to.deep.equal([])
    })
  })

  describe('state', () => {
    it('is connecting until the server accepts', async () => {
      const el = await fixture(
        `<cfb-live-session-updates data-url="${WS_URL}" data-event-id="evt-a"></cfb-live-session-updates>`,
      )

      expect(el.dataset.state).to.equal('connecting')
    })

    it('is open once the server accepts', async () => {
      const { el } = await mountOpen()

      expect(el.dataset.state).to.equal('open')
    })

    it('is closed when the server drops the connection', async () => {
      const { el, socket } = await mountOpen()

      socket.serverClose()

      expect(el.dataset.state).to.equal('closed')
    })
  })

  describe('frames', () => {
    it('translates sessionUpdated into cfb-session-updated with eventId + session', async () => {
      const { el, socket } = await mountOpen()
      const session = sessionWith({ eventId: 'evt-a' })

      const updated = waitForEvent(el, SESSION_UPDATED)
      socket.receive({ type: 'sessionUpdated', session })
      const event = await updated

      expect(event.detail.eventId).to.equal('evt-a')
      expect(event.detail.session).to.deep.equal(session)
      expect(event.detail).to.matchSchema(sessionUpdatedDetailSchema)
    })

    it('translates sessionCreated into cfb-session-updated, keeping the server links', async () => {
      const { el, socket } = await mountOpen()
      const session = sessionWith({
        eventId: 'evt-a',
        _links: { self: { href: '/api/sessions/evt-a/s9' } },
      })

      const updated = waitForEvent(el, SESSION_UPDATED)
      socket.receive({ type: 'sessionCreated', session })
      const event = await updated

      expect(event.detail.eventId).to.equal('evt-a')
      expect(event.detail.session).to.deep.equal(session)
      expect(event.detail).to.matchSchema(sessionUpdatedDetailSchema)
    })

    it('translates sessionRemoved into cfb-session-removed', async () => {
      const { el, socket } = await mountOpen()

      const removed = waitForEvent(el, SESSION_REMOVED)
      socket.receive({
        type: 'sessionRemoved',
        eventId: 'evt-a',
        sessionId: 's1',
        href: '/api/sessions/evt-a/s1',
      })
      const event = await removed

      expect(event.detail.eventId).to.equal('evt-a')
      expect(event.detail.sessionId).to.equal('s1')
      expect(event.detail).to.matchSchema(sessionRemovedDetailSchema)
    })

    it('ignores unknown message types such as ping', async () => {
      const { el, socket } = await mountOpen()
      const counts = countEvents(el, SESSION_UPDATED, SESSION_REMOVED)

      socket.receive({ type: 'ping' })

      expect(counts).to.deep.equal({ [SESSION_UPDATED]: 0, [SESSION_REMOVED]: 0 })
    })

    it('ignores a frame that is not JSON', async () => {
      const { el, socket } = await mountOpen()
      const counts = countEvents(el, SESSION_UPDATED, SESSION_REMOVED)

      socket.receiveRaw('oops')

      expect(counts).to.deep.equal({ [SESSION_UPDATED]: 0, [SESSION_REMOVED]: 0 })
      expect(el.dataset.state).to.equal('open')
    })
  })

  describe('lifecycle', () => {
    it('closes the socket on disconnect', async () => {
      const { el, socket } = await mountOpen()

      el.remove()

      expect(socket.closeRequested).to.be.true
    })

    it('connects again when re-inserted', async () => {
      const { el } = await mountOpen()
      const parent = el.parentElement

      el.remove()
      parent.append(el)

      expect(FakeWebSocket.last.closeRequested).to.be.false
      expect(FakeWebSocket.last.url).to.equal(`${WS_URL}/evt-a`)
    })

    it('switching event closes the old socket and opens one for the new event', async () => {
      const { el, socket: old } = await mountOpen('evt-a')

      el.dataset.eventId = 'evt-b'

      expect(old.closeRequested).to.be.true
      expect(urls().at(-1)).to.equal(`${WS_URL}/evt-b`)
    })

    it('setting the same event id again opens no new socket', async () => {
      const { el } = await mountOpen('evt-a')
      const before = urls()

      el.dataset.eventId = 'evt-a'

      expect(urls()).to.deep.equal(before)
    })

    it("the old socket's late close does not overwrite the new socket's state", async () => {
      const { el, socket: old } = await mountOpen('evt-a')

      el.dataset.eventId = 'evt-b'
      FakeWebSocket.last.open()
      await old.closed

      expect(el.dataset.state).to.equal('open')
    })

    it('removing the event id closes the socket and opens no new one', async () => {
      const { el, socket } = await mountOpen('evt-a')
      const before = urls()

      delete el.dataset.eventId

      expect(socket.closeRequested).to.be.true
      expect(urls()).to.deep.equal(before)
    })

    it('removing the URL closes the socket and opens no new one', async () => {
      const { el, socket } = await mountOpen('evt-a')
      const before = urls()

      delete el.dataset.url

      expect(socket.closeRequested).to.be.true
      expect(urls()).to.deep.equal(before)
    })

    it('is idle once the feed has nothing to connect to', async () => {
      const { el, socket } = await mountOpen('evt-a')

      delete el.dataset.eventId
      await socket.closed

      expect(el.dataset.state).to.equal('idle')
    })
  })
})
