// Shape contracts for Board Administration — published examples + builders.
// Fetches the JSON artifacts (never copies them) and checks builders stay honest.
import { expect, use } from 'chai'
import { schemaMatcher } from 'cfb-testing-utils'
import {
  LOADER_SIGNAL_EVENTS,
  loaderSignalDetailSchema,
  loaderSignalDetailWith,
} from '../index.js'

use(schemaMatcher)

async function fetchJson(relativePath) {
  const response = await fetch(new URL(relativePath, import.meta.url))
  expect(response.ok, `failed to fetch ${relativePath}: ${response.status}`).to.be.true
  return response.json()
}

describe('board-admin published examples', () => {
  it('events/orchestrator-inputs.example.json matches loader signal contract', async () => {
    const doc = await fetchJson('../events/orchestrator-inputs.example.json')
    expect(doc.listensTo).to.be.an('array').and.have.lengthOf(LOADER_SIGNAL_EVENTS.length)

    const seen = new Set()
    doc.listensTo.forEach((entry) => {
      expect(LOADER_SIGNAL_EVENTS).to.include(entry.event)
      expect(entry.detail).to.matchSchema(loaderSignalDetailSchema)
      seen.add(entry.event)
    })
    expect([...seen]).to.have.members(LOADER_SIGNAL_EVENTS)
  })
})

describe('board-admin builders produce contract-valid data', () => {
  it('loaderSignalDetailWith()', () => {
    expect(loaderSignalDetailWith()).to.matchSchema(loaderSignalDetailSchema)
    expect(loaderSignalDetailWith({ eventId: 'pinned' })).to.matchSchema(loaderSignalDetailSchema)
  })
})
