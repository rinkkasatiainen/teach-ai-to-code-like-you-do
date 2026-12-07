import { importMapsPlugin } from '@web/dev-server-import-maps'

export default {
  plugins: [
    importMapsPlugin({
      inject: {
        importMap: {
          imports: {
            './src/schedule-store.js': './test/helpers/fake-schedule-store.js',
            '/src/schedule-store.js': '/test/helpers/fake-schedule-store.js',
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
