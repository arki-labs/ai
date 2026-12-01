/**
 * Generic Semantic Search Service
 * Provides advanced search capabilities with caching, analytics, and hybrid search
 */
import type { EmbedFailure, Embedder } from '@arki/embeddings';
import type { VectorSearchProvider } from '../types.js';
import type { SearchOptions } from '../validation.js';
import type { SearchCache } from './cache.js';
import { KeywordSearchUnavailable, VectorStoreUnavailable } from '../failures.js';
import { SearchAnalyticsCollector } from './analytics.js';
export type SemanticSearchConfig<TMetadata = Record<string, unknown>> = {
    vectorProvider: VectorSearchProvider;
    /** Embeds queries and documents; its space must be the store's (`vectorProvider.space`). */
    embedder: Embedder;
    cache?: SearchCache<SearchResult<TMetadata>[]>;
    analytics?: SearchAnalyticsCollector;
    enableCache?: boolean;
    cacheTTL?: number;
};
export type { SearchOptions } from '../validation.js';
export type SearchResult<TMetadata = Record<string, unknown>> = {
    id: string;
    text?: string;
    preview?: string;
    score: number;
    highlights?: string[];
    metadata?: TMetadata;
};
export type KeywordSearchProvider<TMetadata = Record<string, unknown>> = {
    search(query: string, options?: SearchOptions): Promise<SearchResult<TMetadata>[]>;
};
export declare class SemanticSearchService<TMetadata = Record<string, unknown>> {
    private config;
    private keywordProvider?;
    private cache;
    private analytics;
    constructor(config: SemanticSearchConfig<TMetadata>, keywordProvider?: KeywordSearchProvider<TMetadata> | undefined);
    /**
     * Perform advanced search with multiple strategies
     */
    search(options: SearchOptions & {
        mode?: 'semantic';
    }): Promise<SearchResult<TMetadata>[] | EmbedFailure>;
    search(options: SearchOptions): Promise<SearchResult<TMetadata>[] | EmbedFailure | KeywordSearchUnavailable>;
    /**
     * Perform vector-based semantic search
     */
    private performVectorSearch;
    /**
     * Perform keyword search using provided provider
     */
    private performKeywordSearch;
    /**
     * Merge results from different search strategies
     */
    private mergeResults;
    /**
     * Post-process results
     */
    private postProcessResults;
    /**
     * Create text preview with context
     */
    private createPreview;
    /**
     * Highlight matching terms in text
     */
    private highlightText;
    /**
     * Generate cache key for search options
     */
    private generateCacheKey;
    /**
     * Get search suggestions based on history
     */
    getSuggestions(prefix: string, limit?: number): Promise<string[]>;
    /**
     * Index documents for vector search, `batchSize` documents per embed call (default 100).
     *
     * Returns the embedder's failure, or `SpaceMismatch`, before any point of that batch is written.
     * Returns `VectorStoreUnavailable` (operation `index`) when the store refuses a write: every write
     * of that batch has settled by then, and the earlier batches are stored. Its `reason` says how
     * many documents were written. A write replaces the point with the same id, so indexing the same
     * documents again is safe.
     *
     * @throws FailureError (`invariant`) when `batchSize` is not a positive integer: the caller chose
     * the number, so a bad one is a bug, and it would otherwise loop forever. Also when the store holds
     * a sparse vector per point (`vectorProvider.sparseSpace`): this service builds dense vectors only,
     * so every write would be refused; index such a store with the code that builds its sparse vectors.
     */
    indexDocuments(documents: {
        id: string;
        text: string;
        metadata?: TMetadata;
    }[], batchSize?: number): Promise<{
        success: boolean;
        count: number;
    } | EmbedFailure | VectorStoreUnavailable>;
    /**
     * Clear the search cache
     */
    clearCache(): Promise<void>;
    /**
     * Get search analytics metrics
     */
    getMetrics(): import("./analytics.js").SearchMetrics;
    /**
     * Destroy the service and clean up resources
     */
    destroy(): void;
}
//# sourceMappingURL=search-service.d.ts.map