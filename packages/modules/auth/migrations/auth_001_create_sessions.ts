import type { Kysely } from 'kysely';

export async function up (db: Kysely<unknown>) {
  await db.schema
    .createTable('auth_sessions')
    .addColumn('id', 'uuid', (col) => col.primaryKey().defaultTo(db.fn('gen_random_uuid')))
    .addColumn('user_id', 'uuid', (col) => col.notNull())
    .addColumn('token_hash', 'varchar(255)', (col) => col.notNull())
    .addColumn('expires_at', 'timestamp', (col) => col.notNull())
    .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(db.fn('now')))
    .execute();
}

export async function down (db: Kysely<unknown>) {
  await db.schema.dropTable('auth_sessions').execute();
}
