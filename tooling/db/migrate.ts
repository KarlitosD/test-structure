import 'dotenv/config';
import { Migrator } from 'kysely';
import type { Migration } from 'kysely';
import { db } from '../../packages/platform/db/client.js';
import { readdir } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

type MigrationModule = Migration;

const currentDir = dirname(fileURLToPath(import.meta.url));
const modulesDir = join(currentDir, '..', '..', 'packages', 'modules');

async function discoverMigrationFiles () {
  const moduleEntries = await readdir(modulesDir, { withFileTypes: true });
  const files: string[] = [];

  for (const moduleEntry of moduleEntries) {
    if (!moduleEntry.isDirectory()) {
      continue;
    }

    const migrationsDir = join(modulesDir, moduleEntry.name, 'migrations');

    try {
      const migrationEntries = await readdir(migrationsDir, { withFileTypes: true });
      for (const migrationEntry of migrationEntries) {
        if (!migrationEntry.isFile()) {
          continue;
        }

        if (!migrationEntry.name.endsWith('.ts') && !migrationEntry.name.endsWith('.js') && !migrationEntry.name.endsWith('.mjs') && !migrationEntry.name.endsWith('.cjs')) {
          continue;
        }

        files.push(join(migrationsDir, migrationEntry.name));
      }
    } catch {
      continue;
    }
  }

  files.sort((a, b) => a.localeCompare(b));
  return files;
}

async function loadMigrations () {
  const migrationFiles = await discoverMigrationFiles();
  const migrations: Record<string, MigrationModule> = {};

  for (const migrationFile of migrationFiles) {
    const migrationName = relative(modulesDir, migrationFile).replaceAll('\\', '/');
    const mod = (await import(pathToFileURL(migrationFile).href)) as MigrationModule;

    if (typeof mod.up !== 'function') {
      throw new Error(`Migration ${migrationName} does not export an up() function`);
    }

    migrations[migrationName] = {
      up: mod.up,
      down: mod.down,
    };
  }

  return migrations;
}

async function migrate () {
  try {
    const migrations = await loadMigrations();

    const migrator = new Migrator({
      db,
      provider: {
        getMigrations: async () => migrations,
      },
    });

    const { error, results } = await migrator.migrateToLatest();

    results?.forEach((result) => {
      if (result.status === 'Success') {
        console.log(`Migration "${result.migrationName}" succeeded`);
      } else {
        console.log(`Migration "${result.migrationName}" failed`);
      }
    });

    if (error) {
      console.error('Migration failed:', error);
      process.exit(1);
    }
  } finally {
    await db.destroy();
  }
}

migrate();
