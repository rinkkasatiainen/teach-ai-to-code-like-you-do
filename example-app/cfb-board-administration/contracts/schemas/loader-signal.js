import { expect } from 'chai'

/** Known completion-signal event names the board orchestrator listens for. */
export const LOADER_SIGNAL_EVENTS = [
  'cfb-schedule-loaded',
  'cfb-sessions-loaded',
  'cfb-sessions-backend-updated',
]

/** detail shared by loader completion signals (`{ eventId, updatedAt }`). */
export const loaderSignalDetailSchema = {
  eventId: (value) => expect(value).to.be.a('string').and.not.be.empty,
  updatedAt: (value) => expect(value).to.be.a('number'),
}
