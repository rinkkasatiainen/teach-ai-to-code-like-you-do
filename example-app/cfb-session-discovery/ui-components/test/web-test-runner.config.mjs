import { importMapsPlugin } from '@web/dev-server-import-maps'

export default {
  plugins: [
    importMapsPlugin({
      inject: {
        importMap: {
          imports: {
            './src/session-store.js': './test/helpers/fake-session-store.js',
            '/src/session-store.js': '/test/helpers/fake-session-store.js',
          },
        },
      },
    }),
  ],
  nodeResolve: true,
  browserStartTimeout: 60000,
  testFramework: { config: { timeout: 3000 } },
  files: ['test/**/*.test.js'],
}
