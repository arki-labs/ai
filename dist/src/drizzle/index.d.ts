/**
 * Erasure outbox for a vector index, on Drizzle + Postgres (the SQLite twin is `@arki/ai/drizzle/sqlite`).
 *
 * Every delete-sync site erases its points best-effort after commit, but the
 * DURABLE guarantee is a tombstone row written in the SAME transaction as the
 * row delete. The reconciler (`runVectorReconciliation`) drains the outbox
 * (delete point → remove row); a site clears its own tombstones when the
 * direct erasure succeeds, so rows only persist when that fast path failed
 * or was skipped.
 */
import type { PgAsyncDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import type { TombstoneStore } from '../vector-search/reconcile.js';
import type { createTombstoneTable } from './tables.js';
export { createTombstoneTable, type TombstoneTableOptions } from './tables.js';
export { TOMBSTONE_DELETE_CHUNK, TOMBSTONE_INSERT_CHUNK } from './chunks.js';
/** The base table shape (unbranded); a branded table (`userId: defineId('usr_')`) extends it. */
export type TombstoneTable = ReturnType<typeof createTombstoneTable<'pg', string, string>>['table'];
/** A Drizzle Postgres database or transaction — only what the outbox uses. */
export type TombstoneDb = Pick<PgAsyncDatabase<PgQueryResultHKT>, 'insert' | 'delete' | 'select'>;
/** The outbox helpers over one tombstone table. Ids keep the table's brands. */
export declare function tombstoneOutbox<TTable extends TombstoneTable>(table: TTable): {
    /** Insert one tombstone per point id, INSIDE the caller's transaction. */
    write(tx: TombstoneDb, userId: TTable["$inferSelect"]["userId"], pointIds: readonly string[]): Promise<void>;
    /** Remove tombstones after their points were erased directly (fast path). */
    clear(dbOrTx: TombstoneDb, pointIds: readonly string[]): Promise<void>;
    /** The reconciler's view of the outbox, bound to `db`. */
    store(db: TombstoneDb): TombstoneStore<TTable["$inferSelect"]["id"]>;
};
//# sourceMappingURL=index.d.ts.map