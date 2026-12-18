import { defineConfig } from 'orval'

export default defineConfig({
  dragons: {
    input: {
      target: './src/dragons/api/openapi.yml',
    },
    output: {
      target: './src/dragons/api/generated/dragons.ts',
      client: 'fetch',
      mode: 'single',
      schemas: {
        path: './src/dragons/api/generated/schemas',
        type: 'zod',
        mode: 'single',
      },
    },
  },
})
