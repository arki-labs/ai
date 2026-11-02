import { asc, inArray } from 'drizzle-orm';
import { chunksOf, TOMBSTONE_DELETE_CHUNK, TOMBSTONE_INSERT_CHUNK } from './chunks.js';
export { createTombstoneTable } from './tables.js';
export { TOMBSTONE_DELETE_CHUNK, TOMBSTONE_INSERT_CHUNK } from './chunks.js';
/** The outbox helpers over one tombstone table. Ids keep the table's brands. */
export function tombstoneOutbox(table) {
    // The statements run on the base shape; the brands come back through `TTable['$inferSelect']`.
    const base = table;
    return {
        /** Insert one tombstone per point id, INSIDE the caller's transaction. */
        async write(tx, userId, pointIds) {
            if (pointIds.length === 0)
                return;
            for (const chunk of chunksOf(pointIds, TOMBSTONE_INSERT_CHUNK)) {
                await tx.insert(base).values(chunk.map(pointId => ({ pointId, userId })));
            }
        },
        /** Remove tombstones after their points were erased directly (fast path). */
        async clear(dbOrTx, pointIds) {
            if (pointIds.length === 0)
                return;
            for (const chunk of chunksOf(pointIds, TOMBSTONE_DELETE_CHUNK)) {
                await dbOrTx.delete(base).where(inArray(base.pointId, chunk));
            }
        },
        /** The reconciler's view of the outbox, bound to `db`. */
        store(db) {
            return {
                // (createdAt, id) ordering — createdAt alone is non-deterministic on
                // tied timestamps and would break drain paging.
                // Fields come from `table` (branded id); the FROM clause uses the base shape.
                list: limit => db
                    .select({ id: table.id, pointId: table.pointId })
                    .from(base)
                    .orderBy(asc(base.createdAt), asc(base.id))
                    .limit(limit),
                remove: async (ids) => {
                    if (ids.length === 0)
                        return;
                    await db.delete(base).where(inArray(base.id, [...ids]));
                },
            };
        },
    };
}
//# sourceMappingURL=index.js.map