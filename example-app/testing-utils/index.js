// Shared test helpers for example-app capability suites.
// Source shape: modern-frontend-guide/reference/examples/09-test-helpers.js

export { optional, schemaMatcher } from './chai-helpers.js'

export async function fixture(html) {
  const container = document.createElement('div')
  container.id = 'testRoot'
  container.innerHTML = html
  document.body.appendChild(container)
  const el = container.firstElementChild
  if (el?.localName?.includes('-')) await customElements.whenDefined(el.localName)
  return el
}

export function cleanup() {
  const root = document.getElementById('testRoot')
  if (root) root.remove()
}

export async function fixtureAndWaitFor(html, eventType) {
  const container = document.createElement('div')
  container.id = 'testRoot'

  const eventPromise = new Promise((resolve) => {
    container.addEventListener(eventType, (e) => resolve(e), { once: true })
  })

  container.innerHTML = html
  document.body.appendChild(container)

  const event = await eventPromise
  return { el: container.firstElementChild, event }
}

export async function tick(ms = 0) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export function waitForEvent(target, eventType) {
  return new Promise((resolve) => {
    target.addEventListener(eventType, (e) => resolve(e), { once: true })
  })
}

/** Counts every dispatch of each type on target — for "nothing was dispatched" asserts. */
export function countEvents(target, ...types) {
  const counts = Object.fromEntries(types.map((t) => [t, 0]))
  types.forEach((t) => target.addEventListener(t, () => { counts[t] += 1 }))
  return counts
}

export async function waitUntil(predicateFn, { timeout = 1000, interval = 10 } = {}) {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    if (await predicateFn()) return
    await tick(interval)
  }
  throw new Error(`waitUntil: predicate not satisfied within ${timeout}ms`)
}

export const todo = (msg) => it.skip(msg, () => {})

const FIRST_NAMES = ['Alice', 'Bob', 'Carol', 'Emma', 'Hugo', 'Iris', 'Niko', 'Rosa']
const LAST_NAMES = ['Aalto', 'Brown', 'Ikonen', 'Kent', 'Lee', 'Nguyen', 'Smith', 'Virtanen']
const TAG_LABELS = ['Architecture', 'Backend', 'Frontend', 'Keynote', 'Security', 'Testing']
const TAG_COLORS = ['blue', 'green', 'orange', 'purple', 'red']
const ALPHANUM = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export const Randomizer = {
  fromList(items) {
    return items[Math.floor(Math.random() * items.length)]
  },
  integer(min = 0, max = 100) {
    return Math.floor(Math.random() * (max - min + 1)) + min
  },
  stringOf(length, chars = ALPHANUM) {
    return Array.from({ length }, () => this.fromList([...chars])).join('')
  },
  name() {
    return `${this.fromList(FIRST_NAMES)} ${this.fromList(LAST_NAMES)}`
  },
  initials(fullName) {
    return fullName
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0].toUpperCase())
      .join('')
  },
  tag() {
    return { label: this.fromList(TAG_LABELS), color: this.fromList(TAG_COLORS) }
  },
  attendee() {
    const name = this.name()
    return { name, initials: this.initials(name) }
  },
  day() {
    return this.fromList(['Wednesday', 'Thursday', 'Friday'])
  },
  room() {
    return this.fromList(['Main Hall', 'Track A', 'Track B'])
  },
  uuid() {
    return crypto.randomUUID()
  },
}

export const sessionWith = (overrides = {}) => ({
  id: Randomizer.uuid(),
  title: Randomizer.stringOf(10),
  day: Randomizer.day(),
  room: Randomizer.room(),
  tags: [Randomizer.tag(), Randomizer.tag()],
  attendees: [Randomizer.attendee(), Randomizer.attendee(), Randomizer.attendee()],
  ...overrides,
})

/**
 * Stands in for the browser's WebSocket; the test plays the server.
 * Installed as window.WebSocket, so the readyState constants must live on this
 * class: while it is installed, `WebSocket.OPEN` resolves to `FakeWebSocket.OPEN`.
 *
 * - starts CONNECTING; the test calls open() / fail() / serverClose()
 * - receive() throws unless OPEN — a real socket gets no frames before open or after close
 * - close() is asynchronous like a browser: CLOSING now, `close` event on a later task
 * - `instances` lists every socket created, for "one socket only" / "no reconnect"
 */
export class FakeWebSocket extends EventTarget {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3

  static last = null
  static instances = []

  static reset() {
    FakeWebSocket.last = null
    FakeWebSocket.instances = []
  }

  readyState = FakeWebSocket.CONNECTING
  closeRequested = false
  onopen = null
  onmessage = null
  onclose = null
  onerror = null

  #resolveClosed

  constructor(url) {
    super()
    this.url = url
    this.sent = []
    this.closed = new Promise((resolve) => {
      this.#resolveClosed = resolve
    })
    FakeWebSocket.last = this
    FakeWebSocket.instances.push(this)
  }

  /** The server accepted the connection. */
  open() {
    this.readyState = FakeWebSocket.OPEN
    this.#emit(new Event('open'))
  }

  /** The connection failed. A real socket closes right after an error. */
  fail() {
    this.#emit(new Event('error'))
    this.serverClose(1006)
  }

  send(data) {
    if (this.readyState !== FakeWebSocket.OPEN) {
      throw new DOMException('send() before open', 'InvalidStateError')
    }
    this.sent.push(data)
  }

  /** A frame from the server, as JSON. Only an open socket receives frames. */
  receive(data) {
    this.receiveRaw(JSON.stringify(data))
  }

  /** A frame from the server, as the exact string (for malformed frames). */
  receiveRaw(text) {
    if (this.readyState !== FakeWebSocket.OPEN) {
      throw new Error(
        `FakeWebSocket: receive on a socket in readyState ${this.readyState}; call open() first`,
      )
    }
    this.#emit(new MessageEvent('message', { data: text }))
  }

  /** Client-side close. Like a real socket, the close event arrives on a later task. */
  close() {
    this.closeRequested = true
    if (this.readyState >= FakeWebSocket.CLOSING) return
    this.readyState = FakeWebSocket.CLOSING
    setTimeout(() => this.#finishClose(1000), 0)
  }

  /** The server dropped the connection. */
  serverClose(code = 1001) {
    if (this.readyState === FakeWebSocket.CLOSED) return
    this.#finishClose(code)
  }

  #finishClose(code) {
    this.readyState = FakeWebSocket.CLOSED
    this.#emit(new CloseEvent('close', { code }))
    this.#resolveClosed()
  }

  #emit(event) {
    this.dispatchEvent(event)
    this[`on${event.type}`]?.call(this, event)
  }
}

export function dropDb(name) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase(name)
    req.onsuccess = () => resolve()
    req.onerror = (e) => reject(e.target.error)
    req.onblocked = () => resolve()
  })
}

/** Define a custom element once (safe across files in the same run). */
export function defineOnce(name, ctor) {
  if (!customElements.get(name)) customElements.define(name, ctor)
}
