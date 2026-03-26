import type { Config } from 'orval';

export default {
  api: {
    input: '../packages/contracts/openapi.json',
    output: {
      target: '../packages/sdk/src/api.ts',
      client: 'fetch',
      mode: 'single',
    },
  },
} satisfies Config;
