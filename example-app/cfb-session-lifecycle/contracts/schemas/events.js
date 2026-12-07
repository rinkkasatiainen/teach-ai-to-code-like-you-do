import { expect } from 'chai'
import { optional } from 'cfb-testing-utils'

/** Lifecycle's session payload (same shape as Discovery's read model). */
export const tagSchema = {
  label: (value) => expect(value).to.be.a('string'),
  color: (value) => expect(value).to.be.a('string'),
}

export const attendeeSchema = {
  name: (value) => expect(value).to.be.a('string'),
  initials: (value) => expect(value).to.be.a('string'),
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
  // Present on the live wire so the listener can re-emit eventId framing.
  eventId: optional((value) => expect(value).to.be.a('string')),
  // Server-owned HAL links; the backend pushes the same representation GET returns.
  _links: optional((value) => {
    expect(value).to.be.an('object')
    Object.values(value).forEach((link) => expect(link.href).to.be.a('string').and.not.be.empty)
  }),
}

/** detail of Lifecycle's `cfb-session-updated` (eventId + nested session) */
export const sessionUpdatedDetailSchema = {
  eventId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  session: (value) => expect(value).to.matchSchema(sessionSchema),
  _type: (value) => expect(value).to.equal('cfb-session-updated'),
}

/** detail of Lifecycle's `cfb-session-removed` (includes eventId, unlike Discovery) */
export const sessionRemovedDetailSchema = {
  eventId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  sessionId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  _type: (value) => expect(value).to.equal('cfb-session-removed'),
}
