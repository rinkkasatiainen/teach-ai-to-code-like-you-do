// Contract suite against the real createAuthorizedHttpClient — no import map,
// so harness.js registers MSW handlers and builds the authenticated client.
export default {
  nodeResolve: true,
  browserStartTimeout: 60000,
  testFramework: {
    config: {
      timeout: 5000,
    },
  },
  files: ['test/http-client.contract.test.js'],
}
