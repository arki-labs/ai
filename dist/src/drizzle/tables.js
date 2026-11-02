import { defineId } from '@arki/contracts';
/**
 * The tombstone table for one dialect's column kit, plus its id factory.
 * `userId` has NO foreign key on purpose: an account-deletion cascade must
 * never wipe pending tombstones, or the user's points would orphan in the
 * index — the exact erasure hole this outbox closes.
 */
export function createTombstoneTable(c, { name, idPrefix }) {
    // Named so the published types say `IdDeclaration` instead of spelling out its Zod schema.
    const id = defineId(idPrefix);
    const table = c.table(name, {
        id: c.id(id).primaryColumn(),
        /** The point id to erase (the source row id). */
        pointId: c.varchar('point_id', { length: 256 }).notNull(),
        userId: c.varchar('user_id', { length: 256 }).$type().notNull(),
        createdAt: c.instant('created_at', { withTimezone: false }).notNull().defaultNow(),
    }, t => [c.index(`idx_${name}_created`).on(t.createdAt)]);
    return { table, id };
}
//# sourceMappingURL=tables.js.map