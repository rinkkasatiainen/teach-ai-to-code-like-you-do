// Shape contracts for Session Proposal — published examples + builders.
// Fetches the JSON artifacts (never copies them) and checks builders stay honest.
import { expect, use } from 'chai'
import { schemaMatcher } from 'cfb-testing-utils'
import {
  proposedSessionWriteSchema,
  proposedSessionDetailSchema,
  sessionCreatedDetailSchema,
  sessionUpdatedDetailSchema,
  proposedSessionWriteWith,
  proposedSessionWith,
  sessionCreatedDetailWith,
  sessionUpdatedDetailWith,
} from '../index.js'

use(schemaMatcher)

async function fetchJson(relativePath) {
  const response = await fetch(new URL(relativePath, import.meta.url))
  expect(response.ok, `failed to fetch ${relativePath}: ${response.status}`).to.be.true
  return response.json()
}

describe('proposal published examples', () => {
  it('requests/put-session.example.json matches write schema', async () => {
    const body = await fetchJson('../requests/put-session.example.json')
    expect(body).to.matchSchema(proposedSessionWriteSchema)
    expect(body).to.not.have.property('id')
  })

  it('events/cfb-session-created.example.json matches detail schema', async () => {
    const envelope = await fetchJson('../events/cfb-session-created.example.json')
    expect(envelope.event).to.equal('cfb-session-created')
    expect(envelope.bubbles).to.be.true
    expect(envelope.composed).to.be.true
    expect(envelope.detail).to.matchSchema(sessionCreatedDetailSchema)
  })

  it('events/cfb-session-updated.example.json matches detail schema', async () => {
    const envelope = await fetchJson('../events/cfb-session-updated.example.json')
    expect(envelope.event).to.equal('cfb-session-updated')
    expect(envelope.bubbles).to.be.true
    expect(envelope.composed).to.be.true
    expect(envelope.detail).to.matchSchema(sessionUpdatedDetailSchema)
  })
})

describe('proposal builders produce contract-valid data', () => {
  it('proposedSessionWriteWith()', () => {
    expect(proposedSessionWriteWith()).to.matchSchema(proposedSessionWriteSchema)
    expect(proposedSessionWriteWith({ title: 'Pinned' })).to.matchSchema(proposedSessionWriteSchema)
  })

  it('proposedSessionWith()', () => {
    expect(proposedSessionWith()).to.matchSchema(proposedSessionDetailSchema)
  })

  it('sessionCreatedDetailWith()', () => {
    expect(sessionCreatedDetailWith()).to.matchSchema(sessionCreatedDetailSchema)
  })

  it('sessionUpdatedDetailWith()', () => {
    expect(sessionUpdatedDetailWith()).to.matchSchema(sessionUpdatedDetailSchema)
  })
})
