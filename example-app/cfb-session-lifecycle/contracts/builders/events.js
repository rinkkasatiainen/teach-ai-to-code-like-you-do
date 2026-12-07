import { Randomizer } from 'cfb-testing-utils'

const SESSION_TYPES = ['talk', 'workshop', 'keynote', 'lightning-talk']

/** Build a Lifecycle session payload (day is a day-index number). */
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

export function sessionUpdatedDetailWith(overrides = {}) {
  return {
    eventId: `evt-${Randomizer.stringOf(4)}`,
    session: sessionWith(),
    _type: 'cfb-session-updated',
    ...overrides,
  }
}

export function sessionRemovedDetailWith(overrides = {}) {
  return {
    eventId: `evt-${Randomizer.stringOf(4)}`,
    sessionId: Randomizer.uuid(),
    _type: 'cfb-session-removed',
    ...overrides,
  }
}
