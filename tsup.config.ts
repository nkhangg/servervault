import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/cli/index.tsx'],
  format: ['cjs'],
  outDir: 'dist',
  external: ['better-sqlite3', 'keytar', 'node-ssh'],
  banner: { js: '#!/usr/bin/env node' },
  clean: true,
  sourcemap: false,
})
