// Contract suite against MockHttpClient — the import map swaps the harness so
// arrange()/createClient() talk to the mock instead of the real client + MSW.
import { importMapsPlugin } from '@web/dev-server-import-maps'

export default {
  plugins: [
    importMapsPlugin({
      inject: {
        importMap: {
          imports: {
            './helpers/harness.js': './helpers/harness.mock.js',
            // Absolute form the runner may rewrite relative imports to:
            '/test/helpers/harness.js': '/test/helpers/harness.mock.js',
          },
        },
      },
    }),
  ],
  nodeResolve: true,
  browserStartTimeout: 60000,
  testFramework: {
    config: {
      timeout: 3000,
    },
  },
  files: ['test/http-client.contract.test.js'],
}
