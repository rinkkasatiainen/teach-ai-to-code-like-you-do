// Demo tools. NOT part of the REST API: plain JSON, no hypermedia, nothing in
// /api links here. They exist to simulate "another user" during the workshop.
import { randomUUID } from 'node:crypto'
import { generateRandomSession } from '../lib/generate-random-session.js'
import { json } from '../http-utils.js'
import { paths } from '../resources.js'
import { sessionsOf } from '../sessions/route-handlers.js'

export async function postRandomSession(req, res, { params }) {
  const eventId = params.eventId
  const eventSessions = sessionsOf(eventId)

  const session = {
    ...generateRandomSession(),
    id: randomUUID(),
    eventId,
  }

  eventSessions.push(session)
  json(res, 201, session, { Location: paths.session(eventId, session.id) })
}
