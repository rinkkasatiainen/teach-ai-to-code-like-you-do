import { createHash } from 'node:crypto'
import { STATUS_CODES } from 'node:http'

export const MERGE_PATCH = 'application/merge-patch+json'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,HEAD,PUT,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,If-Match,If-None-Match',
  'Access-Control-Expose-Headers': 'Location,ETag,Allow,Accept-Patch'
}

export class HttpError extends Error {
  constructor(status, detail, headers = {}) {
    super(detail)
    this.status = status
    this.headers = headers
  }
}

export function json(res, statusCode, payload, headers = {}) {
  send(res, statusCode, 'application/json', payload, headers)
}

// Writes a HAL representation with its ETag. A GET or HEAD whose If-None-Match
// matches gets 304 instead.
export function hal(req, res, statusCode, resource, headers = {}) {
  const etag = etagOf(resource)
  const cacheHeaders = { ETag: etag, 'Cache-Control': 'no-cache' }
  if (isSafe(req.method) && req.headers['if-none-match'] === etag) {
    res.writeHead(304, { ...CORS_HEADERS, ...cacheHeaders })
    res.end()
    return
  }
  send(res, statusCode, 'application/hal+json', resource, { ...cacheHeaders, ...headers })
}

// RFC 9457 Problem Details.
export function problem(res, status, detail, headers = {}) {
  send(
    res,
    status,
    'application/problem+json',
    { type: 'about:blank', title: STATUS_CODES[status], status, detail },
    headers
  )
}

export function respondToError(res, error) {
  if (res.headersSent) {
    res.end()
    return
  }
  if (error instanceof HttpError) {
    problem(res, error.status, error.message, error.headers)
    return
  }
  problem(res, 500, 'The server failed to handle the request')
}

export function sendNoContent(res, statusCode = 204, headers = {}) {
  res.writeHead(statusCode, { ...CORS_HEADERS, ...headers })
  res.end()
}

export function etagOf(resource) {
  return `"${createHash('sha1').update(JSON.stringify(resource)).digest('hex')}"`
}

// If-Match is optional: without it a write goes through (last write wins).
export function assertIfMatch(req, currentEtag) {
  const ifMatch = req.headers['if-match']
  if (!ifMatch) return
  const accepted = ifMatch.split(',').map((tag) => tag.trim())
  const matches = currentEtag && (accepted.includes('*') || accepted.includes(currentEtag))
  if (!matches) {
    throw new HttpError(412, 'If-Match does not match the current representation')
  }
}

export async function readJsonBody(req, { contentType, headers = {} }) {
  const mediaType = (req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase()
  if (mediaType !== contentType) {
    throw new HttpError(415, `Content-Type must be ${contentType}`, headers)
  }
  const raw = await readRaw(req)
  if (!raw) return {}
  try {
    return JSON.parse(raw)
  } catch {
    throw new HttpError(400, 'Invalid JSON body')
  }
}

function readRaw(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
    })
    req.on('end', () => resolve(raw))
    req.on('error', reject)
  })
}

function send(res, statusCode, mediaType, payload, headers) {
  res.writeHead(statusCode, {
    'Content-Type': `${mediaType}; charset=utf-8`,
    ...CORS_HEADERS,
    ...headers
  })
  res.end(JSON.stringify(payload))
}

function isSafe(method) {
  return method === 'GET' || method === 'HEAD'
}
