// MSW at the network boundary — used only when the contract suite runs against
// the *real* createAuthorizedHttpClient. Capability tests never import this.
import { setupWorker } from 'msw/browser'

export { http, HttpResponse, delay } from 'msw'

export const worker = setupWorker()

/** Must match the baseUrl handed to createAuthorizedHttpClient in the real harness. */
export const API = 'http://localhost:3001'
