/**
 * Factory for creating Vector Search Providers
 */
import type { EmbeddingSpace } from '@arki/embeddings';
import type { VectorSearchProvider } from '../types.js';
import type { QdrantConfig } from '../validation.js';
import { MockVectorProvider } from './providers/mock.js';
import { QdrantVectorProvider } from './providers/qdrant.js';
export type VectorProviderType = 'mock' | 'qdrant';
export type VectorProviderConfig = {
    type: VectorProviderType;
    /** The embedding space every vector in the store belongs to; its `dimensions` sizes the collection. */
    space: EmbeddingSpace;
    config?: unknown;
};
export type QdrantProviderConfig = {
    type: 'qdrant';
    config: QdrantConfig;
} & VectorProviderConfig;
export type MockProviderConfig = {
    type: 'mock';
    config?: never;
} & VectorProviderConfig;
export type ProviderConfig = QdrantProviderConfig | MockProviderConfig;
/**
 * Factory function to create vector search providers
 */
export declare function createVectorProvider<TMetadata = Record<string, unknown>>(config: ProviderConfig): VectorSearchProvider<TMetadata>;
/**
 * Helper function to create a Qdrant provider
 */
export declare function createQdrantProvider<TMetadata = Record<string, unknown>>(config: QdrantConfig, space: EmbeddingSpace): QdrantVectorProvider<TMetadata>;
/**
 * Helper function to create a Mock provider for testing
 */
export declare function createMockProvider<TMetadata = Record<string, unknown>>(space: EmbeddingSpace): MockVectorProvider<TMetadata>;
//# sourceMappingURL=factory.d.ts.map