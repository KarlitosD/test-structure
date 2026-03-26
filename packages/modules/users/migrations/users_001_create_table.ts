import type { Kysely } from 'kysely';
import { sql } from 'kysely';

export async function up (db: Kysely<unknown>) {
  await sql`create extension if not exists pgcrypto`.execute(db);

  await db.schema
    .createTable('users')
    .addColumn('id', 'uuid', (col) => col.primaryKey().defaultTo(db.fn('gen_random_uuid')))
    .addColumn('email', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(db.fn('now')))
    .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo(db.fn('now')))
    .execute();
}

export async function down (db: Kysely<unknown>) {
  await db.schema.dropTable('users').execute();
}
