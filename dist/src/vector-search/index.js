/**
 * Vector search providers and utilities
 */
export { QdrantVectorProvider } from './providers/qdrant.js';
export { MockVectorProvider } from './providers/mock.js';
export { createVectorProvider as createVectorSearchProvider, createQdrantProvider, createMockProvider } from './factory.js';
// The app's one vector index (Qdrant or mock) for one embedding space
export { createVectorIndex } from './vector-index.js';
// Postgres → index reconciler (tombstone drain + dimension migration + re-upsert)
export { ROW_CAP_PER_RUN, runVectorReconciliation, TOMBSTONE_CAP_PER_RUN, } from './reconcile.js';
//# sourceMappingURL=index.js.map