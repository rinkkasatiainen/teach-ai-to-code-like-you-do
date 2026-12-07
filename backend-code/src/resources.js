// HAL representations and the one place that knows the URL layout.
// Clients follow `_links`; they should not build these URLs themselves.
import { wsSessionsPath } from './session-broadcast.js'

const enc = encodeURIComponent

export const paths = {
  root: () => '/api',
  schedule: (eventId) => `/api/schedule/${enc(eventId)}`,
  sessions: (eventId) => `/api/sessions/${enc(eventId)}`,
  session: (eventId, sessionId) => `/api/sessions/${enc(eventId)}/${enc(sessionId)}`,
}

export function rootResource(schedules, wsOrigin) {
  return {
    _links: { self: link(paths.root()) },
    _embedded: {
      events: schedules.map((schedule) => ({
        eventId: schedule.eventId,
        name: schedule.name,
        _links: {
          self: link(paths.schedule(schedule.eventId)),
          schedule: link(paths.schedule(schedule.eventId)),
          sessions: link(paths.sessions(schedule.eventId)),
          'live-updates': liveUpdates(wsOrigin, schedule.eventId),
        },
      })),
    },
  }
}

export function scheduleResource(schedule, wsOrigin) {
  return {
    ...schedule,
    _links: {
      self: link(paths.schedule(schedule.eventId)),
      sessions: link(paths.sessions(schedule.eventId)),
      'live-updates': liveUpdates(wsOrigin, schedule.eventId),
    },
  }
}

export function sessionsResource(eventId, sessions, wsOrigin) {
  return {
    _links: {
      self: link(paths.sessions(eventId)),
      schedule: link(paths.schedule(eventId)),
      'live-updates': liveUpdates(wsOrigin, eventId),
    },
    _embedded: { sessions: sessions.map(sessionResource) },
  }
}

export function sessionResource(session) {
  return {
    ...withoutLinks(session),
    _links: {
      self: link(paths.session(session.eventId, session.id)),
      collection: link(paths.sessions(session.eventId)),
      schedule: link(paths.schedule(session.eventId)),
    },
  }
}

// Links are server-owned: whatever `_links` a client sends back is dropped.
export function withoutLinks({ _links, ...fields }) {
  return fields
}

function link(href) {
  return { href }
}

function liveUpdates(wsOrigin, eventId) {
  return link(`${wsOrigin}${wsSessionsPath(eventId)}`)
}
