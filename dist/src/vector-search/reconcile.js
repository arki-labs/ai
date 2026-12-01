import { spaceId } from '@arki/embeddings';
import { isFailure, isFault } from '@arki/failure';
import { debugVector } from '../debug.js';
import { VectorStoreUnavailable } from '../failures.js';
import { failSpan, observeAi } from '../observe.js';
// ── Batch caps (sized to fit under a 5-minute cron tick) ────
/** Max tombstones drained per run (Phase A). */
export const TOMBSTONE_CAP_PER_RUN = 200;
/** Max durable rows visited per run, total across stores and legs (Phase B). */
export const ROW_CAP_PER_RUN = 50;
// ── Phase runner (pure over the injected deps) ───────────────
/**
 * Run one reconciliation tick inside an `ai.reconcile` span. The span is marked failed with the
 * code of the first failure of the tick (an outage, or a refused embed); the counts are attributes.
 */
export function runVectorReconciliation(deps, caps = {}) {
    return observeAi('ai.reconcile', async (span) => {
        let firstFailureCode;
        let faulted = false;
        const counts = await reconcile(deps, caps, failure => {
            firstFailureCode ??= failure.code;
            faulted ||= isFault(failure);
        });
        span.setAttributes({
            'ai.reconcile.tombstones_drained': counts.tombstonesDrained,
            'ai.reconcile.reembedded': counts.reembedded,
            'ai.reconcile.reupserted': counts.reupserted,
            'ai.reconcile.retracted': counts.retracted,
            'ai.reconcile.failed': counts.failed,
        });
        // `failure.code` is the first failure's; the status is error only when some failure was a fault.
        if (firstFailureCode !== undefined) {
            if (faulted)
                failSpan(span, firstFailureCode);
            else
                span.setAttribute('failure.code', firstFailureCode);
        }
        return counts;
    });
}
async function reconcile(deps, caps, onFailure) {
    const tombstoneCap = caps.tombstoneCap ?? TOMBSTONE_CAP_PER_RUN;
    const rowCap = caps.rowCap ?? ROW_CAP_PER_RUN;
    const counts = {
        tombstonesDrained: 0,
        tombstonesSkipped: 0,
        reembedded: 0,
        reupserted: 0,
        retracted: 0,
        failed: 0,
    };
    /** Count one failed unit of work and tell the span. */
    function recordFailure(failure, units) {
        counts.failed += units;
        onFailure(failure);
    }
    // ── Phase A: tombstone drain — first, and gating ──
    const tombstones = await deps.tombstones.list(tombstoneCap);
    if (isFailure(tombstones)) {
        // The outbox cannot be read: nothing below can be trusted to be erasure-safe. Stop the run.
        recordFailure(tombstones, 1);
        counts.phaseAError = tombstones.message;
        debugVector.debug('[Reconcile] tombstone list failed — stopping the run: {error}', { error: tombstones.message });
        return counts;
    }
    if (tombstones.length > 0 && !deps.durable) {
        // A non-durable index cannot prove an erasure. Keep the rows; count them.
        counts.tombstonesSkipped = tombstones.length;
        debugVector.debug('[Reconcile] index not durable — {count} tombstones kept, none acknowledged', {
            count: tombstones.length,
        });
    }
    else if (tombstones.length > 0) {
        // Two delete-sync sites may have tombstoned the same point — delete each once.
        const pointIds = [...new Set(tombstones.map(t => t.pointId))];
        const deleted = await deps.deletePoints(pointIds);
        if (isFailure(deleted)) {
            // The index is unreachable: every upsert below would fail too, so stop
            // the run instead of burning embedding work. The rows stay for the next tick.
            recordFailure(deleted, tombstones.length);
            counts.phaseAError = deleted.message;
            debugVector.debug('[Reconcile] tombstone drain failed — stopping the run ({count} points): {error}', {
                count: pointIds.length,
                error: deleted.message,
            });
            return counts;
        }
        const removed = await deps.tombstones.remove(tombstones.map(t => t.id));
        if (isFailure(removed)) {
            // The points are gone but the rows are not acknowledged: the next tick deletes them again (idempotent).
            recordFailure(removed, tombstones.length);
            counts.phaseAError = removed.message;
            return counts;
        }
        counts.tombstonesDrained = tombstones.length;
    }
    /**
     * Upsert, then re-check: delete the points whose rows stopped being current
     * meanwhile. When the re-check itself fails, the whole batch is retracted: a
     * revived point for a deleted row has no tombstone, so no later run would
     * find it, while a row that still qualifies is simply re-upserted next run.
     */
    async function retractStale(store, upsertedIds) {
        if (upsertedIds.length === 0)
            return;
        const stillCurrent = await store.stillCurrent(upsertedIds);
        let current;
        if (isFailure(stillCurrent)) {
            current = new Set();
            debugVector.debug('[Reconcile] post-upsert re-check failed for store {store}, retracting the batch: {error}', {
                store: store.name,
                error: stillCurrent.message,
            });
        }
        else {
            current = new Set(stillCurrent);
        }
        const stale = upsertedIds.filter(id => !current.has(id));
        if (stale.length === 0)
            return;
        const deleted = await deps.deletePoints(stale);
        if (isFailure(deleted)) {
            recordFailure(deleted, stale.length);
            debugVector.debug('[Reconcile] retracting {count} stale points failed for store {store}: {error}', {
                count: stale.length,
                store: store.name,
                error: deleted.message,
            });
            return;
        }
        counts.retracted += stale.length;
    }
    // ── Phase B1: dimension-migration drain (store order) ──
    let budget = rowCap;
    for (const store of deps.stores) {
        if (budget <= 0)
            break;
        const rows = await store.listMismatched(budget);
        if (isFailure(rows)) {
            recordFailure(rows, 1);
            debugVector.debug('[Reconcile] listing mismatched rows failed for store {store}: {error}', {
                store: store.name,
                error: rows.message,
            });
            continue;
        }
        budget -= rows.length;
        const upserted = [];
        for (const row of rows) {
            const embedded = await deps.embedText(row.sourceText);
            if (isFailure(embedded)) {
                recordFailure(embedded, 1);
                debugVector.debug('[Reconcile] re-embed refused ({store}/{pointId}): {code}', {
                    store: store.name,
                    pointId: row.pointId,
                    code: embedded.code,
                });
                continue;
            }
            const { vector } = embedded;
            // Durable row first: observed dims are the truth even when the index
            // upsert fails afterwards (the re-upsert leg heals the point later).
            const persisted = await row.persistReembedded(vector);
            if (isFailure(persisted)) {
                recordFailure(persisted, 1);
                debugVector.debug('[Reconcile] persisting the re-embedded vector failed ({store}/{pointId}): {error}', {
                    store: store.name,
                    pointId: row.pointId,
                    error: persisted.message,
                });
                continue;
            }
            if (vector.length !== deps.space.dimensions) {
                // Model/config disagreement: the collection would reject this
                // vector — surface it instead of silently indexing garbage.
                counts.failed++;
                debugVector.debug('[Reconcile] re-embedded vector has unexpected dimensions ({store}/{pointId}): {observed} vs {expected} — check EMBEDDING_DIMENSIONS', { store: store.name, pointId: row.pointId, observed: vector.length, expected: deps.space.dimensions });
                continue;
            }
            const indexed = await deps.upsertPoint(row.pointId, vector, {
                ...row.payload,
                model: embedded.space.model,
                dimensions: vector.length,
                space: spaceId(embedded.space),
            });
            if (isFailure(indexed)) {
                recordFailure(indexed, 1);
                debugVector.debug('[Reconcile] re-embed upsert failed ({store}/{pointId}): {error}', {
                    store: store.name,
                    pointId: row.pointId,
                    error: indexed.message,
                });
                continue;
            }
            upserted.push(row.pointId);
            counts.reembedded++;
        }
        await retractStale(store, upserted);
    }
    // ── Phase B2: idempotent re-upsert of current rows (missing-point heal) ──
    for (const store of deps.stores) {
        if (budget <= 0)
            break;
        const rows = await store.listCurrent(budget);
        if (isFailure(rows)) {
            recordFailure(rows, 1);
            debugVector.debug('[Reconcile] listing current rows failed for store {store}: {error}', {
                store: store.name,
                error: rows.message,
            });
            continue;
        }
        budget -= rows.length;
        const upserted = [];
        for (const row of rows) {
            const indexed = await deps.upsertPoint(row.pointId, row.vector, { ...row.payload, dimensions: row.vector.length });
            if (isFailure(indexed)) {
                recordFailure(indexed, 1);
                debugVector.debug('[Reconcile] re-upsert failed ({store}/{pointId}): {error}', {
                    store: store.name,
                    pointId: row.pointId,
                    error: indexed.message,
                });
                continue;
            }
            upserted.push(row.pointId);
            counts.reupserted++;
        }
        await retractStale(store, upserted);
    }
    return counts;
}
//# sourceMappingURL=reconcile.js.map