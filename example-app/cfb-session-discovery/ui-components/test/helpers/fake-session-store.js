// In-memory stand-in for src/session-store.js. Same named exports so an import
// map can swap them without changing component code. resetForTests() clears
// state between runs (the fake equivalent of dropDb).

export const DB_NAME = 'cfb-db-test'

/** @type {Map<string, object>} */
let sessions = new Map()

export function resetForTests() {
  sessions = new Map()
}

export async function saveSessions(list) {
  for (const session of list) {
    sessions.set(session.id, session)
  }
}

export async function updateSession(session) {
  sessions.set(session.id, session)
}

export const upsertSession = updateSession

export async function getAllSessions() {
  return [...sessions.values()]
}

export async function deleteSession(id) {
  sessions.delete(id)
}
