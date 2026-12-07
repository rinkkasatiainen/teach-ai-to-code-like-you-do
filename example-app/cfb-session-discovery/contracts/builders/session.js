import { Randomizer } from 'cfb-testing-utils'

const COLORS = ['red', 'orange', 'green', 'blue', 'purple']
const SESSION_TYPES = ['talk', 'workshop', 'keynote', 'lightning-talk']

/** Build a Discovery read-model session (day is a day-index number). */
export function sessionWith(overrides = {}) {
  return {
    id: Randomizer.uuid(),
    title: Randomizer.stringOf(12),
    day: Randomizer.integer(0, 2),
    room: Randomizer.room(),
    tags: [Randomizer.tag()],
    attendees: [Randomizer.attendee()],
    sessionType: Randomizer.fromList(SESSION_TYPES),
    ...overrides,
  }
}

/** Build the backend's HAL collection for GET /api/sessions/:eventId. */
export function sessionsCollectionWith({
  eventId = `evt-${Randomizer.stringOf(4)}`,
  sessions = [sessionWith()],
} = {}) {
  return {
    _links: {
      self: { href: `/api/sessions/${eventId}` },
      schedule: { href: `/api/schedule/${eventId}` },
      'live-updates': { href: `ws://localhost:3001/ws/sessions/${eventId}` },
    },
    _embedded: { sessions },
  }
}

export function tagWith(overrides = {}) {
  return {
    label: Randomizer.fromList(['Frontend', 'Backend', 'Testing', 'Keynote']),
    color: Randomizer.fromList(COLORS),
    ...overrides,
  }
}

export function sessionDataReceivedDetailWith(overrides = {}) {
  return {
    eventId: `evt-${Randomizer.stringOf(4)}`,
    sessions: [sessionWith()],
    _type: 'cfb-session-data-received',
    ...overrides,
  }
}

export function sessionRemovedDetailWith(overrides = {}) {
  return {
    sessionId: Randomizer.uuid(),
    _type: 'cfb-session-removed',
    ...overrides,
  }
}

export function sessionsLoadedDetailWith(overrides = {}) {
  return {
    eventId: `evt-${Randomizer.stringOf(4)}`,
    updatedAt: Date.now(),
    ...overrides,
  }
}
