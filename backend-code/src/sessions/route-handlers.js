import { sessions } from '../fake-data/sessions.js'
import { schedules } from '../fake-data/schedules.js'
import {
  HttpError,
  MERGE_PATCH,
  assertIfMatch,
  etagOf,
  hal,
  readJsonBody,
  sendNoContent
} from '../http-utils.js'
import { paths, sessionResource, sessionsResource, withoutLinks } from '../resources.js'

export async function getSessions(req, res, { params, wsOrigin }) {
  const eventSessions = sessionsOf(params.eventId)
  hal(req, res, 200, sessionsResource(params.eventId, eventSessions, wsOrigin))
}

export async function getSession(req, res, { params }) {
  const { session } = findSession(params)
  hal(req, res, 200, sessionResource(session))
}

// PUT: create or replace the whole session.
export async function addNewSession(req, res, { params }) {
  const { eventId, sessionId } = params
  const eventSessions = sessionsOf(eventId)
  const payload = withoutLinks(await readJsonBody(req, { contentType: 'application/json' }))

  const existingIdx = eventSessions.findIndex((s) => s.id === sessionId)
  const existing = eventSessions[existingIdx]
  assertIfMatch(req, existing && etagOf(sessionResource(existing)))

  if (!payload?.title || !payload?.day) {
    throw new HttpError(400, 'PUT session payload requires at least title and day')
  }

  const session = {
    ...payload,
    id: sessionId,
    eventId,
    room: payload.room ?? 'TBD',
    tags: Array.isArray(payload.tags) ? payload.tags : [],
    attendees: Array.isArray(payload.attendees) ? payload.attendees : []
  }

  if (existing) {
    eventSessions[existingIdx] = session
    hal(req, res, 200, sessionResource(session))
  } else {
    eventSessions.push(session)
    hal(req, res, 201, sessionResource(session), { Location: paths.session(eventId, sessionId) })
  }
}

// PATCH: RFC 7396 JSON Merge Patch.
export async function updateSessionDetails(req, res, { params }) {
  const { eventSessions, index, session: previous } = findSession(params)
  const patch = await readJsonBody(req, {
    contentType: MERGE_PATCH,
    headers: { 'Accept-Patch': MERGE_PATCH }
  })
  assertIfMatch(req, etagOf(sessionResource(previous)))

  if (!isObject(patch)) {
    throw new HttpError(400, 'A merge patch must be a JSON object')
  }
  const updated = {
    ...mergePatch(previous, withoutLinks(patch)),
    id: previous.id,
    eventId: previous.eventId
  }
  if (!Array.isArray(updated.tags) || !Array.isArray(updated.attendees)) {
    throw new HttpError(400, 'tags and attendees must stay arrays')
  }

  eventSessions[index] = updated
  hal(req, res, 200, sessionResource(updated))
}

export async function deleteSession(req, res, { params }) {
  const { eventSessions, index, session } = findSession(params)
  assertIfMatch(req, etagOf(sessionResource(session)))

  eventSessions.splice(index, 1)
  sendNoContent(res)
}

export function sessionsOf(eventId) {
  if (!sessions[eventId] || !schedules[eventId]) {
    throw new HttpError(404, `Unknown eventId "${eventId}"`)
  }
  return sessions[eventId]
}

function findSession({ eventId, sessionId }) {
  const eventSessions = sessionsOf(eventId)
  const index = eventSessions.findIndex((s) => s.id === sessionId)
  if (index < 0) {
    throw new HttpError(404, `Unknown sessionId "${sessionId}" for event "${eventId}"`)
  }
  return { eventSessions, index, session: eventSessions[index] }
}

function mergePatch(target, patch) {
  if (!isObject(patch)) return patch
  const result = isObject(target) ? { ...target } : {}
  for (const [key, value] of Object.entries(patch)) {
    if (value === null) delete result[key]
    else result[key] = mergePatch(result[key], value)
  }
  return result
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
