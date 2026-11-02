/**
 * Erasure outbox for a vector index, on Drizzle + SQLite (libSQL).
 *
 * The SQLite twin of `@arki/ai/drizzle`: the same table (`createTombstoneTable`
 * with `sqliteColumns()`), the same behavior, SQLite's own query builders.
 * Timestamps keep milliseconds, so rows written in the same millisecond drain
 * in id order.
 */
import type { SQLiteAsyncDatabase } from 'drizzle-orm/sqlite-core';
import type { TombstoneStore } from '../vector-search/reconcile.js';
import type { createTombstoneTable } from './tables.js';
export { createTombstoneTable, type TombstoneTableOptions } from './tables.js';
export { TOMBSTONE_DELETE_CHUNK, TOMBSTONE_INSERT_CHUNK } from './chunks.js';
/** The base table shape (unbranded); a branded table (`userId: defineId('usr_')`) extends it. */
export type SqliteTombstoneTable = ReturnType<typeof createTombstoneTable<'sqlite', string, string>>['table'];
/** A Drizzle SQLite database or transaction — only what the outbox uses. */
export type SqliteTombstoneDb = Pick<SQLiteAsyncDatabase<'async', unknown>, 'insert' | 'delete' | 'select'>;
/** The outbox helpers over one SQLite tombstone table. Ids keep the table's brands. */
export declare function sqliteTombstoneOutbox<TTable extends SqliteTombstoneTable>(table: TTable): {
    /** Insert one tombstone per point id, INSIDE the caller's transaction. */
    write(tx: SqliteTombstoneDb, userId: TTable["$inferSelect"]["userId"], pointIds: readonly string[]): Promise<void>;
    /** Remove tombstones after their points were erased directly (fast path). */
    clear(dbOrTx: SqliteTombstoneDb, pointIds: readonly string[]): Promise<void>;
    /** The reconciler's view of the outbox, bound to `db`. */
    store(db: SqliteTombstoneDb): TombstoneStore<TTable["$inferSelect"]["id"]>;
};
//# sourceMappingURL=sqlite.d.ts.map