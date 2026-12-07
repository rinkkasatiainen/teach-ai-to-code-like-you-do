import { schedules } from '../fake-data/schedules.js'
import { hal, problem } from '../http-utils.js'
import { rootResource, scheduleResource } from '../resources.js'

export async function getApiRoot(req, res, { wsOrigin }) {
  hal(req, res, 200, rootResource(Object.values(schedules), wsOrigin))
}

export async function handleGetSchedule(req, res, { params, wsOrigin }) {
  const schedule = schedules[params.eventId]
  if (!schedule) {
    problem(res, 404, `Unknown eventId "${params.eventId}"`)
    return
  }
  hal(req, res, 200, scheduleResource(schedule, wsOrigin))
}
