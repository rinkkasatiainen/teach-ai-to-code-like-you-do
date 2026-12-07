// One contract suite for the session-store API — run twice:
//   test:store:fake → import map swaps in fake-session-store.js
//   test:store:real → no map, hits IndexedDB
import { expect } from 'chai'
import * as store from '../src/session-store.js'
import { sessionWith } from 'cfb-session-discovery-contracts'

const { saveSessions, upsertSession, getAllSessions, deleteSession } = store

afterEach(async () => {
  if (typeof store.resetForTests === 'function') {
    store.resetForTests()
    return
  }
  // Real IndexedDB keeps connections open, so deleteDatabase hangs. Clear rows instead.
  const rows = await getAllSessions()
  await Promise.all(rows.map((row) => deleteSession(row.id)))
})

describe('session-store contract', () => {
  it('getAllSessions returns [] when empty', async () => {
    expect(await getAllSessions()).to.deep.equal([])
  })

  it('saveSessions round-trips through getAllSessions', async () => {
    const a = sessionWith({ id: 's1', title: 'Talk A' })
    const b = sessionWith({ id: 's2', title: 'Talk B' })

    await saveSessions([a, b])

    const rows = await getAllSessions()
    expect(rows).to.have.length(2)
    expect(rows.map((r) => r.id).sort()).to.deep.equal(['s1', 's2'])
  })

  it('upsertSession overwrites an existing id', async () => {
    await saveSessions([sessionWith({ id: 's1', title: 'Before' })])
    await upsertSession(sessionWith({ id: 's1', title: 'After' }))

    const rows = await getAllSessions()
    expect(rows).to.have.length(1)
    expect(rows[0].title).to.equal('After')
  })

  it('deleteSession removes a row', async () => {
    await saveSessions([
      sessionWith({ id: 'keep', title: 'Keep' }),
      sessionWith({ id: 'gone', title: 'Gone' }),
    ])

    await deleteSession('gone')

    const rows = await getAllSessions()
    expect(rows.map((r) => r.id)).to.deep.equal(['keep'])
  })
})
