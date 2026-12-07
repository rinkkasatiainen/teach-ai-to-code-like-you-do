import { Randomizer } from 'cfb-testing-utils'

const KNOWN_LABELS = [
  { label: 'Frontend', color: 'green' },
  { label: 'Backend', color: 'red' },
  { label: 'Architecture', color: 'blue' },
  { label: 'Testing', color: 'purple' },
  { label: 'Keynote', color: 'blue' },
  { label: 'Workshop', color: 'orange' },
  { label: 'A11y', color: 'green' },
  { label: 'Data', color: 'red' },
  { label: 'Talk', color: 'orange' },
]

const KNOWN_FORMATS = [
  { format: 'Talk', emoji: '💬' },
  { format: 'Workshop', emoji: '🔧' },
  { format: 'Keynote', emoji: '🎤' },
  { format: 'Lightning Talk', emoji: '⚡' },
]

/** Build a label vocabulary entry (draws from real vocab by default). */
export function labelEntryWith(overrides = {}) {
  return {
    ...Randomizer.fromList(KNOWN_LABELS),
    ...overrides,
  }
}

/** Build a format vocabulary entry (draws from real vocab by default). */
export function formatEntryWith(overrides = {}) {
  return {
    ...Randomizer.fromList(KNOWN_FORMATS),
    ...overrides,
  }
}
