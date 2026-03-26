import 'dotenv/config';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const outputFile = join(currentDir, '..', '..', 'packages', 'platform', 'db', 'schema.generated.ts');

function runKyselyCodegen () {
  return new Promise<void>((resolve, reject) => {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      reject(new Error('DATABASE_URL is required to run kysely-codegen'));
      return;
    }

    const child = spawn(
      process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm',
      [
        'exec',
        'kysely-codegen',
        '--dialect',
        'postgres',
        '--url',
        databaseUrl,
        '--out-file',
        outputFile,
      ],
      {
        stdio: 'inherit',
        env: process.env,
      }
    );

    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`kysely-codegen exited with code ${code ?? 'unknown'}`));
    });
  });
}

async function generateTypes () {
  console.log('Generating DB types with kysely-codegen...');
  await runKyselyCodegen();
  console.log(`DB types generated at ${outputFile}`);
}

generateTypes().catch((error) => {
  console.error('Failed to generate DB types:', error);
  process.exit(1);
});
