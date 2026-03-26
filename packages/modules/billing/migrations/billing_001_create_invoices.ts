import type { Kysely } from 'kysely';

export async function up (db: Kysely<unknown>) {
  await db.schema
    .createTable('invoices')
    .addColumn('id', 'uuid', (col) => col.primaryKey().defaultTo(db.fn('gen_random_uuid')))
    .addColumn('user_id', 'uuid', (col) => col.notNull())
    .addColumn('amount', 'numeric', (col) => col.notNull())
    .addColumn('currency', 'varchar(3)', (col) => col.notNull())
    .addColumn('status', 'varchar(20)', (col) => col.notNull().defaultTo('pending'))
    .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo(db.fn('now')))
    .addColumn('paid_at', 'timestamp')
    .execute();
}

export async function down (db: Kysely<unknown>) {
  await db.schema.dropTable('invoices').execute();
}
