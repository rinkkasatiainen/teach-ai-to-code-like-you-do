import { expect } from 'chai'
import { optional } from 'cfb-testing-utils'

/** One day entry in the schedule read model. */
export const daySchema = {
  index: (value) => expect(value).to.be.a('number'),
  label: (value) => expect(value).to.be.a('string').and.not.be.empty,
}

/** Schedule read model (backend GET /api/schedule). */
export const scheduleSchema = {
  eventId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  name: (value) => expect(value).to.be.a('string').and.not.be.empty,
  days: (value) => {
    expect(value).to.be.an('array').and.not.be.empty
    value.forEach((day) => expect(day).to.matchSchema(daySchema))
  },
  rooms: (value) => {
    expect(value).to.be.an('array')
    value.forEach((room) => expect(room).to.be.a('string').and.not.be.empty)
  },
  updatedAt: (value) => expect(value).to.be.a('string').and.not.be.empty,
  // Server-owned HAL links (application/hal+json): self, sessions, live-updates.
  _links: optional((value) => {
    expect(value).to.be.an('object')
    Object.values(value).forEach((link) => expect(link.href).to.be.a('string').and.not.be.empty)
  }),
}

/** detail of `cfb-schedule-loaded` (store-updates completion signal) */
export const scheduleLoadedDetailSchema = {
  eventId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  updatedAt: (value) => expect(value).to.be.a('number'),
}
