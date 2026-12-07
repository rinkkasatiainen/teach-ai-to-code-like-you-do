// Mock harness: MockHttpClient answers the same arrange()/createClient() API
// as the real harness, with no network and no MSW.
import { MockHttpClient } from '../../index.js'

/** @type {Array<[string, string, { status?: number, body?: unknown, hang?: boolean }]>} */
const routes = []

export function arrange(method, path, response = {}) {
  routes.push([method, path, response])
}

export function createClient() {
  return MockHttpClient.with([...routes])
}

export async function startNetwork() {
  // no-op — the mock never touches the network
}

export function reset() {
  routes.length = 0
}

export function stopNetwork() {
  // no-op
}
