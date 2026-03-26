import neostandard from 'neostandard';

export default neostandard({
  ts: true,
  semi: true,
  ignores: [
    '**/dist/**',
    '**/node_modules/**',
    'packages/sdk/src/api.ts',
  ],
});
