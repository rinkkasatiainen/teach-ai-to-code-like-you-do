import { expect } from 'chai'
import { optional } from 'cfb-testing-utils'

/** Discovery's read-model session (backend GET /api/sessions + event payload). */
export const tagSchema = {
  label: (value) => expect(value).to.be.a('string'),
  color: (value) => expect(value).to.be.a('string'),
}

export const attendeeSchema = {
  name: (value) => expect(value).to.be.a('string'),
  initials: (value) => expect(value).to.be.a('string'),
}

/** A HAL link object: `{ href }`. */
export const linkSchema = {
  href: (value) => expect(value).to.be.a('string').and.not.be.empty,
}

/** `_links` of a session: the server always sends `self`; other relations may follow. */
export const sessionLinksSchema = (value) => {
  expect(value).to.be.an('object')
  expect(value.self).to.matchSchema(linkSchema)
  Object.values(value).forEach((link) => expect(link).to.matchSchema(linkSchema))
}

export const sessionSchema = {
  id: (value) => expect(value).to.be.a('string').and.not.be.empty,
  title: (value) => expect(value).to.be.a('string').and.not.be.empty,
  day: (value) => expect(value).to.be.a('number'),
  room: (value) => expect(value).to.be.a('string'),
  tags: (value) => {
    expect(value).to.be.an('array')
    value.forEach((tag) => expect(tag).to.matchSchema(tagSchema))
  },
  attendees: (value) => {
    expect(value).to.be.an('array')
    value.forEach((a) => expect(a).to.matchSchema(attendeeSchema))
  },
  sessionType: optional((value) => expect(value).to.be.a('string')),
  // Server-owned HAL links. Present on backend data, absent on locally built sessions.
  _links: optional(sessionLinksSchema),
}

/** Backend GET /api/sessions/:eventId — a HAL collection (application/hal+json). */
export const sessionsCollectionSchema = {
  _links: (value) => {
    expect(value).to.be.an('object')
    expect(value.self).to.matchSchema(linkSchema)
    expect(value['live-updates']).to.matchSchema(linkSchema)
  },
  _embedded: (value) => {
    expect(value).to.be.an('object')
    expect(value.sessions).to.be.an('array')
    value.sessions.forEach((s) => expect(s).to.matchSchema(sessionSchema))
  },
}

/** detail of `cfb-session-data-received` */
export const sessionDataReceivedDetailSchema = {
  eventId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  sessions: (value) => {
    expect(value).to.be.an('array')
    value.forEach((s) => expect(s).to.matchSchema(sessionSchema))
  },
  _type: (value) => expect(value).to.equal('cfb-session-data-received'),
}

/** detail of Discovery's `cfb-session-removed` (id only — no eventId framing) */
export const sessionRemovedDetailSchema = {
  sessionId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  _type: (value) => expect(value).to.equal('cfb-session-removed'),
}

/** detail of `cfb-sessions-loaded` (store-updates completion signal) */
export const sessionsLoadedDetailSchema = {
  eventId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  updatedAt: (value) => expect(value).to.be.a('number'),
}
