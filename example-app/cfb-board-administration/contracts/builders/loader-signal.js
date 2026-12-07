import { Randomizer } from 'cfb-testing-utils'

/** Build detail of a loader completion signal the orchestrator listens for. */
export function loaderSignalDetailWith(overrides = {}) {
  return {
    eventId: `evt-${Randomizer.stringOf(4)}`,
    updatedAt: Date.now(),
    ...overrides,
  }
}
