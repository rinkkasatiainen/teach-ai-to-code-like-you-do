import { expect } from 'chai'
import { optional } from 'cfb-testing-utils'

export const tagSchema = {
  label: (value) => expect(value).to.be.a('string'),
  color: (value) => expect(value).to.be.a('string'),
}

export const attendeeSchema = {
  name: (value) => expect(value).to.be.a('string'),
  initials: (value) => expect(value).to.be.a('string'),
}

/** PUT /api/sessions body — no id (id is in the URL). */
export const proposedSessionWriteSchema = {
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
}

/** Shared proposed-session body with id (no _type). */
export const proposedSessionDetailSchema = {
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
}

/** detail of Proposal's `cfb-session-created` (flat session fields + _type) */
export const sessionCreatedDetailSchema = {
  ...proposedSessionDetailSchema,
  _type: (value) => expect(value).to.equal('cfb-session-created'),
}

/** detail of Proposal's `cfb-session-updated` (flat session fields + _type) */
export const sessionUpdatedDetailSchema = {
  ...proposedSessionDetailSchema,
  _type: (value) => expect(value).to.equal('cfb-session-updated'),
}
