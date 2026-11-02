/**
 * The tombstone table, written once for every dialect.
 *
 * Pass `pgColumns(schema)` from `@arki/db/pg` or `sqliteColumns()` from
 * `@arki/db/sqlite`. This file imports no dialect runtime, so one module
 * serves both.
 */
import type { IdDeclaration } from '@arki/contracts';
import type { ColumnKit, Dialect } from '@arki/db/columns';
import type { StandardSchemaV1 } from '@arki/schema';
export type TombstoneTableOptions<TPrefix extends string, TUserId extends string> = {
    /** Table name, e.g. `vector_tombstones`; the index is `idx_${name}_created`. */
    name: string;
    /** Id prefix, e.g. `vtmb_`; arbitrary stored prefix bytes, including empty strings, are preserved. */
    idPrefix: TPrefix;
    /**
     * The app's user-id declaration, e.g. `defineId('usr_')`; `user_id` is typed by its schema's output.
     * Any Standard Schema works (Zod, Valibot, ArkType).
     */
    userId: {
        readonly schema: StandardSchemaV1<unknown, TUserId>;
    };
};
/**
 * The tombstone table for one dialect's column kit, plus its id factory.
 * `userId` has NO foreign key on purpose: an account-deletion cascade must
 * never wipe pending tombstones, or the user's points would orphan in the
 * index — the exact erasure hole this outbox closes.
 */
export declare function createTombstoneTable<D extends Dialect, TPrefix extends string, TUserId extends string>(c: ColumnKit<D>, { name, idPrefix }: TombstoneTableOptions<TPrefix, TUserId>): {
    table: import("@arki/db/columns").TableOf<D, string, {
        id: import("@arki/db/columns").ColumnSpec<D, "id", Omit<import("@arki/db/columns").NoFlags & {
            notNull: true;
        } & {
            primaryKey: true;
        }, "type"> & {
            type: `${TPrefix}${string}`;
        } & {
            default: true;
            defaultFn: true;
        }>;
        /** The point id to erase (the source row id). */
        pointId: import("@arki/db/columns").ColumnSpec<D, "varchar", import("@arki/db/columns").NoFlags & {
            notNull: true;
        }>;
        userId: import("@arki/db/columns").ColumnSpec<D, "varchar", Omit<import("@arki/db/columns").NoFlags, "type"> & {
            type: TUserId;
        } & {
            notNull: true;
        }>;
        createdAt: import("@arki/db/columns").ColumnSpec<D, "instant", import("@arki/db/columns").NoFlags & {
            notNull: true;
        } & {
            default: true;
        }>;
    }>;
    id: IdDeclaration<TPrefix>;
};
//# sourceMappingURL=tables.d.ts.map