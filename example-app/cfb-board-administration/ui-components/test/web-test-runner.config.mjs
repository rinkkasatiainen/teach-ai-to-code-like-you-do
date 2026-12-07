import { importMapsPlugin } from '@web/dev-server-import-maps'

const testImportMappings = {}

export default {
  plugins: [
    importMapsPlugin({ inject: { importMap: { imports: testImportMappings } } }),
  ],
  nodeResolve: true,
  browserStartTimeout: 60000,
  testFramework: { config: { timeout: 3000 } },
  files: ['test/**/*.test.js'],
}
