import { Randomizer } from 'cfb-testing-utils'

/** Build a schedule read-model payload (days/rooms/updatedAt ISO string). */
export function scheduleWith(overrides = {}) {
  return {
    eventId: `evt-${Randomizer.stringOf(4)}`,
    name: `Conference ${Randomizer.stringOf(6)}`,
    days: [
      { index: 0, label: 'Day 1' },
      { index: 1, label: 'Day 2' },
    ],
    rooms: [Randomizer.room(), 'Room A', 'Room B'],
    updatedAt: new Date().toISOString(),
    ...overrides,
  }
}

/** Build detail of `cfb-schedule-loaded`. */
export function scheduleLoadedDetailWith(overrides = {}) {
  return {
    eventId: `evt-${Randomizer.stringOf(4)}`,
    updatedAt: Date.now(),
    ...overrides,
  }
}
