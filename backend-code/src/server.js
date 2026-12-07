import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { WebSocketServer } from 'ws'
import { Router } from './router.js'
import { MERGE_PATCH, problem, respondToError, sendNoContent } from './http-utils.js'
import { getApiRoot, handleGetSchedule } from './schedules/route-handlers.js'
import {
  addNewSession,
  deleteSession,
  getSession,
  getSessions,
  updateSessionDetails,
} from './sessions/route-handlers.js'
import { postRandomSession } from './demo/route-handlers.js'
import { schedules } from './fake-data/schedules.js'
import { paths, sessionResource } from './resources.js'
import { createBroadcaster, parseWsEventId, wsSessionsPath } from './session-broadcast.js'
import { wrapHandler } from './wrap-handler.js'

const PORT = Number(process.env.PORT ?? 3001)
const SESSION_PATH = '/api/sessions/:eventId/:sessionId'

export function createBackend() {
  const wss = new WebSocketServer({ noServer: true })
  const broadcaster = createBroadcaster(wss)
  const router = new Router()

  router.get('/api', getApiRoot)
  router.get('/api/schedule/:eventId', handleGetSchedule)
  router.get('/api/sessions/:eventId', getSessions)
  router.get(SESSION_PATH, getSession)
  router.put(
    SESSION_PATH,
    wrapHandler(addNewSession, ({ statusCode, body }) => {
      if (statusCode === 201) broadcaster.sessionCreated(body)
      else broadcaster.sessionUpdated(body)
    })
  )
  router.patch(
    SESSION_PATH,
    wrapHandler(updateSessionDetails, ({ body }) => {
      broadcaster.sessionUpdated(body)
    })
  )
  router.delete(
    SESSION_PATH,
    wrapHandler(deleteSession, ({ params }) => {
      const { eventId, sessionId } = params
      broadcaster.sessionRemoved(eventId, sessionId, paths.session(eventId, sessionId))
    })
  )

  // Demo tool, not part of the REST API (see src/demo/route-handlers.js).
  router.post(
    '/demo/random-session/:eventId',
    wrapHandler(postRandomSession, ({ body }) => {
      broadcaster.sessionCreated(sessionResource(body))
    })
  )

  const httpServer = createServer((req, res) => {
    if (!req.url) {
      problem(res, 400, 'Missing URL')
      return
    }

    const method = req.method ?? 'GET'
    const host = req.headers.host ?? `localhost:${PORT}`
    const pathname = new URL(req.url, `http://${host}`).pathname

    if (method === 'OPTIONS') {
      const allow = router.allowedMethods(pathname)
      if (allow.length === 0) {
        problem(res, 404, 'Not Found')
        return
      }
      const acceptPatch = allow.includes('PATCH') ? { 'Accept-Patch': MERGE_PATCH } : {}
      sendNoContent(res, 204, { Allow: allow.join(', '), ...acceptPatch })
      return
    }

    const result = router.resolve(method, pathname)

    if (result.status === 'method_not_allowed') {
      problem(res, 405, `${method} is not allowed on ${pathname}`, {
        Allow: result.allow.join(', '),
      })
      return
    }
    if (result.status === 'not_found') {
      problem(res, 404, `Nothing at ${pathname}`)
      return
    }
    if (result.status === 'bad_request') {
      problem(res, 400, 'Malformed URL')
      return
    }

    const ctx = { params: result.params, wsOrigin: `ws://${host}` }
    Promise.resolve(result.handler(req, res, ctx)).catch((error) => {
      respondToError(res, error)
    })
  })

  httpServer.on('upgrade', (req, socket, head) => {
    const pathname = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`).pathname
    const eventId = parseWsEventId(pathname)
    if (!eventId || !schedules[eventId]) {
      socket.destroy()
      return
    }
    wss.handleUpgrade(req, socket, head, (ws) => {
      ws.eventId = eventId
      wss.emit('connection', ws, req)
    })
  })

  return { httpServer, wss, broadcaster }
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) {
  const { httpServer } = createBackend()
  httpServer.listen(PORT, () => {
    console.log(`cfb-backend listening on http://localhost:${PORT}`)
    console.log(
      `WebSocket feed: ws://localhost:${PORT}${wsSessionsPath('codefreeze-2025')}`
    )
  })
}
