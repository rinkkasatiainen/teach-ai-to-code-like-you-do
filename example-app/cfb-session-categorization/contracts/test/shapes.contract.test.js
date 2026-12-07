// Shape contracts for Session Categorization — published examples + builders.
// Fetches the JSON artifacts (never copies them) and checks builders stay honest.
import { expect, use } from 'chai'
import { schemaMatcher } from 'cfb-testing-utils'
import {
  labelEntrySchema,
  formatEntrySchema,
  labelEntryWith,
  formatEntryWith,
} from '../index.js'

use(schemaMatcher)

async function fetchJson(relativePath) {
  const response = await fetch(new URL(relativePath, import.meta.url))
  expect(response.ok, `failed to fetch ${relativePath}: ${response.status}`).to.be.true
  return response.json()
}

describe('categorization published examples', () => {
  it('vocabulary/known-labels.example.json matches labelEntrySchema', async () => {
    const labels = await fetchJson('../vocabulary/known-labels.example.json')
    expect(labels).to.be.an('array').and.not.be.empty
    labels.forEach((entry) => expect(entry).to.matchSchema(labelEntrySchema))
  })

  it('vocabulary/known-formats.example.json matches formatEntrySchema', async () => {
    const formats = await fetchJson('../vocabulary/known-formats.example.json')
    expect(formats).to.be.an('array').and.not.be.empty
    formats.forEach((entry) => expect(entry).to.matchSchema(formatEntrySchema))
  })
})

describe('categorization builders produce contract-valid data', () => {
  it('labelEntryWith()', () => {
    expect(labelEntryWith()).to.matchSchema(labelEntrySchema)
    expect(labelEntryWith({ label: 'Pinned' })).to.matchSchema(labelEntrySchema)
  })

  it('formatEntryWith()', () => {
    expect(formatEntryWith()).to.matchSchema(formatEntrySchema)
    expect(formatEntryWith({ format: 'Pinned' })).to.matchSchema(formatEntrySchema)
  })
})
