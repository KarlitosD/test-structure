import { buildApp } from '../../apps/api/src/app.js';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

async function generate () {
  const app = await buildApp();
  const currentDir = dirname(fileURLToPath(import.meta.url));
  const output = join(currentDir, '..', '..', 'packages', 'contracts', 'openapi.json');

  try {
    await app.ready();
    const spec = app.swagger();

    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, JSON.stringify(spec, null, 2) + '\n', 'utf8');
    console.log(`OpenAPI spec written to ${output}`);
  } finally {
    await app.close();
  }
}

generate().catch((error) => {
  console.error('Failed to generate OpenAPI spec:', error);
  process.exit(1);
});
