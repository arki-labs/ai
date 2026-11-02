/**
 * Mock Vector Search Provider for testing and development
 */
import type { EmbeddingSpace } from '@arki/embeddings';
import type { VectorScrollPage, VectorSearchProvider, VectorSearchResult } from '../../types.js';
export type MockDocument<TMetadata = Record<string, unknown>> = {
    id: string;
    embedding: number[];
    metadata?: TMetadata;
};
export declare class MockVectorProvider<TMetadata = Record<string, unknown>> implements VectorSearchProvider<TMetadata> {
    readonly space: EmbeddingSpace;
    private documents;
    constructor({ space }: {
        space: EmbeddingSpace;
    });
    /** Refuse a vector of the wrong size, exactly as the Qdrant provider does, so tests see dimension bugs. */
    private checkDimensions;
    upsertVector(id: string, vector: ArrayLike<number>, metadata?: TMetadata): Promise<void>;
    searchByVector(vector: ArrayLike<number>, limit?: number, filter?: Record<string, unknown>): Promise<VectorSearchResult<TMetadata>[]>;
    scroll(filter: Record<string, unknown>, { limit, offset }: {
        limit: number;
        offset?: string;
    }): Promise<VectorScrollPage<TMetadata>>;
    private matchesFilter;
    deleteDocument(id: string): Promise<void>;
    deleteDocumentsBatch(ids: string[]): Promise<void>;
    /**
     * Clear all documents from the mock store
     */
    clearAll(): void;
    /**
     * Get all documents (for testing)
     */
    getAllDocuments(): MockDocument<TMetadata>[];
    /**
     * Get document by ID (for testing)
     */
    getDocument(id: string): MockDocument<TMetadata> | undefined;
    /**
     * Get document count (for testing)
     */
    getDocumentCount(): number;
    private cosineSimilarity;
}
//# sourceMappingURL=mock.d.ts.map