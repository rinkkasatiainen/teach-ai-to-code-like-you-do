// Shape contracts for Session Lifecycle — published examples + builders.
// Fetches the JSON artifacts (never copies them) and checks builders stay honest.
import { expect, use } from 'chai'
import { schemaMatcher } from 'cfb-testing-utils'
import {
  sessionSchema,
  sessionUpdatedDetailSchema,
  sessionRemovedDetailSchema,
  sessionWith,
  sessionUpdatedDetailWith,
  sessionRemovedDetailWith,
} from '../index.js'

use(schemaMatcher)

async function fetchJson(relativePath) {
  const response = await fetch(new URL(relativePath, import.meta.url))
  expect(response.ok, `failed to fetch ${relativePath}: ${response.status}`).to.be.true
  return response.json()
}

describe('lifecycle published examples', () => {
  it('events/cfb-session-updated.example.json matches detail schema', async () => {
    const envelope = await fetchJson('../events/cfb-session-updated.example.json')
    expect(envelope.event).to.equal('cfb-session-updated')
    expect(envelope.bubbles).to.be.true
    expect(envelope.composed).to.be.true
    expect(envelope.detail).to.matchSchema(sessionUpdatedDetailSchema)
  })

  it('events/cfb-session-removed.example.json matches detail schema', async () => {
    const envelope = await fetchJson('../events/cfb-session-removed.example.json')
    expect(envelope.event).to.equal('cfb-session-removed')
    expect(envelope.detail).to.matchSchema(sessionRemovedDetailSchema)
  })
})

describe('lifecycle builders produce contract-valid data', () => {
  it('sessionWith()', () => {
    expect(sessionWith()).to.matchSchema(sessionSchema)
    expect(sessionWith({ title: 'Pinned' })).to.matchSchema(sessionSchema)
  })

  it('sessionUpdatedDetailWith()', () => {
    expect(sessionUpdatedDetailWith()).to.matchSchema(sessionUpdatedDetailSchema)
  })

  it('sessionRemovedDetailWith()', () => {
    expect(sessionRemovedDetailWith()).to.matchSchema(sessionRemovedDetailSchema)
  })
})
