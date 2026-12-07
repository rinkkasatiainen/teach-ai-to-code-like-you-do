// Shape contracts for Session Scheduling — published examples + builders.
// Fetches the JSON artifacts (never copies them) and checks builders stay honest.
import { expect, use } from 'chai'
import { schemaMatcher } from 'cfb-testing-utils'
import {
  scheduleSchema,
  scheduleLoadedDetailSchema,
  scheduleWith,
  scheduleLoadedDetailWith,
} from '../index.js'

use(schemaMatcher)

async function fetchJson(relativePath) {
  const response = await fetch(new URL(relativePath, import.meta.url))
  expect(response.ok, `failed to fetch ${relativePath}: ${response.status}`).to.be.true
  return response.json()
}

describe('scheduling published examples', () => {
  it('be-responses/get-schedule.example.json matches scheduleSchema', async () => {
    const schedule = await fetchJson('../be-responses/get-schedule.example.json')
    expect(schedule).to.matchSchema(scheduleSchema)
  })

  it('events/cfb-schedule-loaded.example.json matches detail schema', async () => {
    const envelope = await fetchJson('../events/cfb-schedule-loaded.example.json')
    expect(envelope.event).to.equal('cfb-schedule-loaded')
    expect(envelope.bubbles).to.be.true
    expect(envelope.composed).to.be.true
    expect(envelope.detail).to.matchSchema(scheduleLoadedDetailSchema)
  })
})

describe('scheduling builders produce contract-valid data', () => {
  it('scheduleWith()', () => {
    expect(scheduleWith()).to.matchSchema(scheduleSchema)
    expect(scheduleWith({ name: 'Pinned' })).to.matchSchema(scheduleSchema)
  })

  it('scheduleWith() with server links', () => {
    expect(
      scheduleWith({ _links: { self: { href: '/api/schedule/e' }, sessions: { href: '/api/sessions/e' } } }),
    ).to.matchSchema(scheduleSchema)
  })

  it('scheduleLoadedDetailWith()', () => {
    expect(scheduleLoadedDetailWith()).to.matchSchema(scheduleLoadedDetailSchema)
  })
})
