// Promise-based IndexedDB wrapper for session data.
// Single responsibility: all IDB access lives here - no UI, no events.
// DB_NAME is exported so tests can delete the database between runs.

export const DB_NAME = 'cfb-db-test'
const DB_VERSION = 1

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)

    req.onupgradeneeded = (e) => {
      const db = e.target.result
      if (!db.objectStoreNames.contains('sessions')) {
        const store = db.createObjectStore('sessions', { keyPath: 'id' })
        store.createIndex('by-day', 'day', { unique: false })
      }
    }

    req.onsuccess = (e) => resolve(e.target.result)
    req.onerror = (e) => reject(e.target.error)
  })
}

export async function saveSessions(sessions) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('sessions', 'readwrite')
    const store = tx.objectStore('sessions')
    for (const session of sessions) {
      store.put(session)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = (e) => reject(e.target.error)
  })
}

export async function updateSession(session) {
  // A single-record upsert reuses the batch writer.
  return saveSessions([session])
}

// Alias used by the live-updates store boundary: insert-or-overwrite by id.
export const upsertSession = updateSession

export async function getAllSessions() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const req = db
      .transaction('sessions', 'readonly')
      .objectStore('sessions')
      .getAll()
    req.onsuccess = (e) => resolve(e.target.result)
    req.onerror = (e) => reject(e.target.error)
  })
}

export async function deleteSession(id) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('sessions', 'readwrite')
    tx.objectStore('sessions').delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = (e) => reject(e.target.error)
  })
}
