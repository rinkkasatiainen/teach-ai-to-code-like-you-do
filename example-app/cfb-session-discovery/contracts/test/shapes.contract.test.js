// Shape contracts for Session Discovery — published examples + builders.
// Fetches the JSON artifacts (never copies them) and checks builders stay honest.
import { expect, use } from 'chai'
import { schemaMatcher } from 'cfb-testing-utils'
import {
  sessionSchema,
  sessionsCollectionSchema,
  sessionsCollectionWith,
  sessionDataReceivedDetailSchema,
  sessionRemovedDetailSchema,
  sessionsLoadedDetailSchema,
  sessionWith,
  sessionDataReceivedDetailWith,
  sessionRemovedDetailWith,
  sessionsLoadedDetailWith,
} from '../index.js'

use(schemaMatcher)

async function fetchJson(relativePath) {
  const response = await fetch(new URL(relativePath, import.meta.url))
  expect(response.ok, `failed to fetch ${relativePath}: ${response.status}`).to.be.true
  return response.json()
}

describe('discovery published examples', () => {
  it('be-responses/get-sessions.example.json is a HAL collection of sessions', async () => {
    const collection = await fetchJson('../be-responses/get-sessions.example.json')
    expect(collection).to.matchSchema(sessionsCollectionSchema)
    expect(collection._embedded.sessions).to.not.be.empty
  })

  it('events/cfb-session-data-received.example.json matches detail schema', async () => {
    const envelope = await fetchJson('../events/cfb-session-data-received.example.json')
    expect(envelope.event).to.equal('cfb-session-data-received')
    expect(envelope.bubbles).to.be.true
    expect(envelope.composed).to.be.true
    expect(envelope.detail).to.matchSchema(sessionDataReceivedDetailSchema)
  })

  it('events/cfb-session-removed.example.json matches detail schema', async () => {
    const envelope = await fetchJson('../events/cfb-session-removed.example.json')
    expect(envelope.event).to.equal('cfb-session-removed')
    expect(envelope.detail).to.matchSchema(sessionRemovedDetailSchema)
  })

  it('events/cfb-sessions-loaded.example.json matches detail schema', async () => {
    const envelope = await fetchJson('../events/cfb-sessions-loaded.example.json')
    expect(envelope.event).to.equal('cfb-sessions-loaded')
    expect(envelope.detail).to.matchSchema(sessionsLoadedDetailSchema)
  })
})

describe('discovery builders produce contract-valid data', () => {
  it('sessionWith()', () => {
    expect(sessionWith()).to.matchSchema(sessionSchema)
    expect(sessionWith({ title: 'Pinned' })).to.matchSchema(sessionSchema)
  })

  it('sessionWith() with server links', () => {
    expect(sessionWith({ _links: { self: { href: '/api/sessions/e/s' } } })).to.matchSchema(
      sessionSchema,
    )
  })

  it('sessionsCollectionWith()', () => {
    expect(sessionsCollectionWith()).to.matchSchema(sessionsCollectionSchema)
    expect(sessionsCollectionWith({ sessions: [sessionWith()] })).to.matchSchema(
      sessionsCollectionSchema,
    )
  })

  it('sessionDataReceivedDetailWith()', () => {
    expect(sessionDataReceivedDetailWith()).to.matchSchema(sessionDataReceivedDetailSchema)
  })

  it('sessionRemovedDetailWith()', () => {
    expect(sessionRemovedDetailWith()).to.matchSchema(sessionRemovedDetailSchema)
  })

  it('sessionsLoadedDetailWith()', () => {
    expect(sessionsLoadedDetailWith()).to.matchSchema(sessionsLoadedDetailSchema)
  })
})
