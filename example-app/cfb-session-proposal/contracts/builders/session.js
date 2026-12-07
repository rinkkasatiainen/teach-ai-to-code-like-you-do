import { Randomizer } from 'cfb-testing-utils'

const SESSION_TYPES = ['talk', 'workshop', 'keynote', 'lightning-talk']

/** Build a Proposal PUT body (no id — id lives in the URL). */
export function proposedSessionWriteWith(overrides = {}) {
  return {
    title: Randomizer.stringOf(12),
    day: Randomizer.integer(0, 2),
    room: Randomizer.room(),
    tags: [Randomizer.tag()],
    attendees: [Randomizer.attendee()],
    sessionType: Randomizer.fromList(SESSION_TYPES),
    ...overrides,
  }
}

/** Proposed session with id — for feeding event factories (no _type). */
export function proposedSessionWith(overrides = {}) {
  return {
    id: Randomizer.uuid(),
    ...proposedSessionWriteWith(),
    ...overrides,
  }
}

/** Build detail for Proposal's `cfb-session-created` (includes id + _type). */
export function sessionCreatedDetailWith(overrides = {}) {
  return {
    id: Randomizer.uuid(),
    title: Randomizer.stringOf(12),
    day: Randomizer.integer(0, 2),
    room: Randomizer.room(),
    tags: [Randomizer.tag()],
    attendees: [Randomizer.attendee()],
    sessionType: Randomizer.fromList(SESSION_TYPES),
    _type: 'cfb-session-created',
    ...overrides,
  }
}

/** Build detail for Proposal's `cfb-session-updated` (includes id + _type). */
export function sessionUpdatedDetailWith(overrides = {}) {
  return {
    id: Randomizer.uuid(),
    title: Randomizer.stringOf(12),
    day: Randomizer.integer(0, 2),
    room: Randomizer.room(),
    tags: [Randomizer.tag()],
    attendees: [Randomizer.attendee()],
    sessionType: Randomizer.fromList(SESSION_TYPES),
    _type: 'cfb-session-updated',
    ...overrides,
  }
}
