/**
 * Statement chunking shared by both dialects' outbox. Large point sets
 * (account deletion can carry tens of thousands of ids) stay under the
 * database's bind-parameter ceiling (65535 on Postgres, 32766 on SQLite).
 */
/** 4 params/row → 20k params per statement. */
export declare const TOMBSTONE_INSERT_CHUNK = 5000;
/** 1 param/id. */
export declare const TOMBSTONE_DELETE_CHUNK = 10000;
/** Split `values` into arrays of at most `size` items, in order. */
export declare function chunksOf<T>(values: readonly T[], size: number): T[][];
//# sourceMappingURL=chunks.d.ts.map