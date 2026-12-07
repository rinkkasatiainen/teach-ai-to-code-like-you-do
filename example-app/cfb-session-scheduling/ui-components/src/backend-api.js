// Session Scheduling's OWN backend seam: it only READS the schedule for an
// event, and owns its own path + verb. Independent of the other capabilities.
//
// Transport (base URL, auth, JSON) is an injected HttpClient (cfb-fetch); this
// capability never imports it. The module wires it in at configure() time.

let api = null

function createScheduleApi(http) {
  return {
    getSchedule(eventId) {
      return http.httpGet(`/api/schedule/${eventId}`)
    },
  }
}

export function configureScheduleApi({ http }) {
  api = createScheduleApi(http)
  return api
}

export function getScheduleApi() {
  if (!api) {
    throw new Error(
      'Schedule API is not configured — inject an HttpClient via configureScheduleApi({ http })'
    )
  }
  return api
}
