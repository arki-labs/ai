/**
 * `createVectorIndex` — the one place an app's vector store is constructed,
 * so the collection name, payload shape and vector size have one source of
 * truth. Qdrant when `QDRANT_URL` is set (and `VECTOR_BACKEND` is not `mock`),
 * the in-memory mock otherwise (dev / e2e). The vector size is the embedding
 * space's, so index-time and query-time vectors share one space.
 *
 * `durable` says whether a point written here outlives the process — the
 * reconciler acknowledges erasure tombstones only against a durable index.
 */
import type { EmbeddingSpace } from '@arki/embeddings';
import { InvalidEnvironment } from '@arki/env/core';
import type { VectorSearchProvider } from '../types.js';
export type VectorIndexOptions<P extends Record<string, unknown>> = {
    /** Collection (Qdrant) holding every point of this app. */
    collection: string;
    /** Payload fields filtered on; each gets a keyword index. Keys of `P`, by construction. */
    payloadIndexes: readonly (keyof P & string)[];
    /** Reads `QDRANT_URL`, `QDRANT_API_KEY`, `QDRANT_REPLICATION_FACTOR`, `VECTOR_BACKEND`. */
    env: NodeJS.ProcessEnv;
};
export type VectorIndex<P extends Record<string, unknown>> = {
    provider: VectorSearchProvider<P>;
    /** `true` for Qdrant; `false` for the in-memory mock. */
    durable: boolean;
};
/**
 * Build the app's vector index for one embedding space. Returns `InvalidEnvironment` (from
 * `@arki/env/core`) when `QDRANT_URL` is not an http(s) URL or `QDRANT_REPLICATION_FACTOR` is not a
 * whole number of 1 or more, so a bad value fails the boot instead of the first collection call.
 */
export declare function createVectorIndex<P extends Record<string, unknown>>(space: EmbeddingSpace, { collection, payloadIndexes, env }: VectorIndexOptions<P>): VectorIndex<P> | ReturnType<typeof InvalidEnvironment>;
//# sourceMappingURL=vector-index.d.ts.map