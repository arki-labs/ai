/**
 * QDrant vector search provider
 * Production-ready implementation with advanced features
 */
import type { EmbeddingSpace } from '@arki/embeddings';
import type { SparseSpace, SparseVector } from '@arki/embeddings/sparse';
import type { VectorScrollPage, VectorSearchProvider, VectorSearchResult } from '../../types.js';
/** Numeric range condition accepted in flat `searchByVector` filters. */
export type RangeCondition = {
    gt?: number;
    gte?: number;
    lt?: number;
    lte?: number;
};
export type QdrantConfig = {
    url: string;
    apiKey?: string;
    collectionName: string;
    createCollectionIfNotExists?: boolean;
    /**
     * Collection replication factor. Requires a Qdrant cluster with at least this
     * many nodes; single-node deployments MUST leave this at 1 (the default) or
     * collection creation degrades. Overridable per-deployment.
     */
    replicationFactor?: number;
    /**
     * Payload fields to create a `keyword` index on when the collection is
     * ensured. Filtering on an unindexed payload field forces a full scan, so any
     * field used in a `searchByVector` / `scroll` filter belongs here
     * (e.g. `['userId', 'kind']`). Idempotent — re-asserted on every startup.
     */
    payloadIndexes?: string[];
};
export type QdrantSearchFilter = {
    must?: {
        key: string;
        match?: string | number | boolean | Record<string, unknown>;
        range?: {
            gt?: number;
            gte?: number;
            lt?: number;
            lte?: number;
        };
    }[];
    should?: {
        key: string;
        match?: string | number | boolean | Record<string, unknown>;
    }[];
    mustNot?: {
        key: string;
        match?: string | number | boolean | Record<string, unknown>;
    }[];
};
export declare class QdrantVectorProvider<TMetadata = Record<string, unknown>> implements VectorSearchProvider<TMetadata> {
    private config;
    readonly space: EmbeddingSpace;
    readonly sparseSpace?: SparseSpace;
    private client;
    private collectionName;
    private vectorSize;
    private createIfNotExists;
    private replicationFactor;
    private payloadIndexes;
    constructor(config: QdrantConfig, { space, sparseSpace }: {
        space: EmbeddingSpace;
        sparseSpace?: SparseSpace;
    });
    /**
     * One Qdrant call inside an `ai.vector.<operation>` span. A client error is a store problem, so a
     * throw marks the span with `ai.vector_store_unavailable`; the error itself is thrown on unchanged.
     */
    private observe;
    private getClient;
    private ensureCollection;
    /** Fail loud when an existing collection's vector size differs from config. */
    private assertVectorSize;
    /** A sparse vector as Qdrant takes it, refused when it cannot belong to this store's sparse space. */
    private sparseOf;
    /** Create keyword payload indexes for every configured field. Idempotent. */
    private ensurePayloadIndexes;
    upsertVector(id: string, values: ArrayLike<number>, metadata?: TMetadata, sparse?: SparseVector): Promise<void>;
    searchByVector(values: ArrayLike<number>, limit?: number, filter?: Record<string, unknown>): Promise<VectorSearchResult<TMetadata>[]>;
    searchBySparseVector(sparse: SparseVector, limit?: number, filter?: Record<string, unknown>): Promise<VectorSearchResult<TMetadata>[]>;
    /** Scored points as results, each with the caller's original ID. */
    private toResults;
    scroll(filter: Record<string, unknown>, { limit, offset }: {
        limit: number;
        offset?: string;
    }): Promise<VectorScrollPage<TMetadata>>;
    deleteDocument(id: string): Promise<void>;
    deleteDocumentsBatch(ids: string[]): Promise<void>;
    getCollectionStats(): Promise<{
        vectorCount: number;
        indexedSize: number;
        segmentsCount: number;
    }>;
    optimizeCollection(): Promise<void>;
    /**
     * Flat provider-agnostic filter → Qdrant-native `must` clauses:
     *   scalar          → match: { value }   (equality)
     *   array           → match: { any }     (IN-semantics)
     *   {gt|gte|lt|lte} → range              (numeric range)
     */
    private flatFilter;
    private buildQdrantFilter;
    /**
     * Clear the entire collection (use with caution!)
     */
    clearCollection(): Promise<void>;
    /**
     * The payload of the point with this ID, or null when no such point exists. A Qdrant error
     * (unreachable, auth, server error) is thrown as the client threw it, never read as "not found".
     */
    getDocument(id: string): Promise<TMetadata | null>;
}
//# sourceMappingURL=qdrant.d.ts.map