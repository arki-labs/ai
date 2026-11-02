/**
 * Steady-state vector reconciler for a Postgres → vector index mirror.
 *
 * One cron, two phases, runs indefinitely:
 *
 *   Phase A — TOMBSTONE DRAIN (erasure heal, always first): delete the points
 *   whose delete-sync fast path failed, then remove the outbox rows. A throw
 *   here stops the whole run — a dead index would fail every upsert below, so
 *   no embedding work is burned on it. Tombstones are ACKNOWLEDGED ONLY WHEN
 *   THE INDEX IS DURABLE: against an in-memory index a "deleted" point proves
 *   nothing about the durable one, so the phase is skipped and counted, and
 *   the rows wait for a durable index.
 *
 *   Phase B — DIMENSION MIGRATION + MISSING-POINT RE-UPSERT: page durable rows
 *   per store, in the order the app lists its stores. A row whose stored
 *   vector length ≠ the collection dimension is re-embedded from its source
 *   text and persisted with OBSERVED dims; a current row is re-upserted as-is
 *   (idempotent — heals points lost to dual-write failures). The mismatch
 *   predicate shrinks to zero as rows migrate, so early runs are the backfill
 *   and later runs are the reconciler — same code path.
 *
 *   UPSERT, THEN RE-CHECK. The delete side commits the row delete (and its
 *   tombstone) BEFORE it removes the point. So a row paged here may be deleted
 *   or archived while its point is being (re-)upserted — and the fast-path
 *   delete may already have run, leaving the point resurrected. After each
 *   store batch the runner asks the store which of the upserted ids are
 *   STILL current under the same predicate it pages by, and deletes the
 *   points of the others. Whichever side runs last, the point ends up gone.
 *
 * No cursor state: the mismatch legs drain via their own predicate (a
 * re-embedded row leaves the result set), and the re-upsert leg pages
 * newest-first every run. Only the newest `rowCap` current rows are
 * re-checked per run — the rows most likely to have missed their dual-write.
 *
 * The runner takes injected deps so tests exercise the decision logic without
 * a database; the app builds the real store-backed deps.
 *
 * OUTAGE OR BUG. A dep that cannot reach its backend (the vector index, the database) RETURNS a
 * `VectorStoreUnavailable`: the run counts it as `failed` and the next tick tries again. A dep that
 * THROWS has a bug: the run does not swallow it, so the cron fails loudly instead of reporting a
 * defect as an outage.
 */
import type { EmbeddingSpace, EmbedFailure } from '@arki/embeddings';
import { VectorStoreUnavailable } from '../failures.js';
/** Max tombstones drained per run (Phase A). */
export declare const TOMBSTONE_CAP_PER_RUN = 200;
/** Max durable rows visited per run, total across stores and legs (Phase B). */
export declare const ROW_CAP_PER_RUN = 50;
/** What a dep gives back: its value, or the outage that kept it from getting it. A bug is thrown, not returned. */
export type OrUnavailable<T> = T | VectorStoreUnavailable;
/**
 * The payload fields the runner owns: which model made the vector, its observed length, and (on a
 * point the runner re-embedded) the `spaceId` of the space it was embedded in.
 */
export type VectorPointPayload = {
    model: string;
    dimensions: number;
    space?: string;
};
/** A durable row mirrored (or to be mirrored) as one point. */
export type ReconcileRow<P extends VectorPointPayload> = {
    /** Point id — the source row id. */
    pointId: string;
    /** The stored vector from the durable row. */
    vector: number[];
    /** The point payload as the store records it. */
    payload: P;
};
/** A mismatched row additionally knows how to re-embed + persist itself. */
export type MismatchedRow<P extends VectorPointPayload> = ReconcileRow<P> & {
    /** Source text re-embedded on dimension mismatch (write-path parity). */
    sourceText: string;
    /** Persist the re-embedded vector (+ observed dims) on the durable row(s). */
    persistReembedded: (vector: number[]) => Promise<OrUnavailable<void>>;
};
export type ReconcileStore<P extends VectorPointPayload> = {
    name: string;
    /** Rows whose stored vector length ≠ the collection dimension. */
    listMismatched: (limit: number) => Promise<OrUnavailable<MismatchedRow<P>[]>>;
    /** Current-dimension rows, newest first, for the idempotent re-upsert leg. */
    listCurrent: (limit: number) => Promise<OrUnavailable<ReconcileRow<P>[]>>;
    /**
     * Of these point ids, the ones whose row still qualifies under the SAME
     * predicate `listMismatched` / `listCurrent` page by (an archived or deleted
     * row is NOT current). The runner deletes the points of the rest.
     */
    stillCurrent: (pointIds: readonly string[]) => Promise<OrUnavailable<readonly string[]>>;
};
/** The erasure outbox: one row per point to delete, acknowledged by exact id. */
export type TombstoneStore<TId extends string = string> = {
    /** Oldest first (drain order). */
    list: (limit: number) => Promise<OrUnavailable<{
        id: TId;
        pointId: string;
    }[]>>;
    /** Remove the acknowledged tombstones by id. */
    remove: (ids: readonly TId[]) => Promise<OrUnavailable<void>>;
};
export type ReconcileDeps<P extends VectorPointPayload, TId extends string = string> = {
    /** Whether points in this index outlive the process (`VectorIndex.durable`). Gates Phase A. */
    durable: boolean;
    /** The space the index holds: `space.dimensions` is the collection dimension. */
    space: EmbeddingSpace;
    /**
     * Embed one document text (no query instruction on documents), with the space the vector came
     * from. That space's `model` and `spaceId` are recorded on the point, so a revision the embedder
     * learned on this call is part of it. A failure counts the row as failed.
     */
    embedText: (text: string) => Promise<{
        vector: number[];
        space: EmbeddingSpace;
    } | EmbedFailure>;
    upsertPoint: (pointId: string, vector: number[], payload: P) => Promise<OrUnavailable<void>>;
    deletePoints: (pointIds: readonly string[]) => Promise<OrUnavailable<void>>;
    tombstones: TombstoneStore<TId>;
    /** Durable stores in drain order. */
    stores: readonly ReconcileStore<P>[];
};
export type ReconcileCounts = {
    tombstonesDrained: number;
    /** Tombstones seen but NOT acknowledged because the index is not durable. */
    tombstonesSkipped: number;
    reembedded: number;
    reupserted: number;
    /** Points deleted after upsert because their row was no longer current. */
    retracted: number;
    failed: number;
    /** The message of the outage that stopped Phase A — the run ended there. */
    phaseAError?: string;
};
export type ReconcileCaps = {
    tombstoneCap?: number;
    rowCap?: number;
};
/**
 * Run one reconciliation tick inside an `ai.reconcile` span. The span is marked failed with the
 * code of the first failure of the tick (an outage, or a refused embed); the counts are attributes.
 */
export declare function runVectorReconciliation<P extends VectorPointPayload, TId extends string>(deps: ReconcileDeps<P, TId>, caps?: ReconcileCaps): Promise<ReconcileCounts>;
//# sourceMappingURL=reconcile.d.ts.map