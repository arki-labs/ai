/**
 * Factory for creating Vector Search Providers
 */
import { debugVector } from '../debug.js';
import { MockVectorProvider } from './providers/mock.js';
import { QdrantVectorProvider } from './providers/qdrant.js';
/**
 * Factory function to create vector search providers
 */
export function createVectorProvider(config) {
    debugVector.debug('[Factory] Creating vector search provider (type: {type})', { type: config.type });
    switch (config.type) {
        case 'qdrant': {
            if (!config.config) {
                debugVector.debug('[Factory] Qdrant provider requires configuration');
                throw new Error('Qdrant provider requires configuration');
            }
            debugVector.debug('[Factory] Initializing Qdrant provider');
            return new QdrantVectorProvider(config.config, { space: config.space });
        }
        case 'mock': {
            debugVector.debug('[Factory] Initializing Mock provider');
            return new MockVectorProvider({ space: config.space });
        }
        default: {
            // Type-safe exhaustive check
            const _exhaustive = config;
            void _exhaustive; // Mark as used
            debugVector.debug('[Factory] Unknown provider type');
            throw new Error(`Unknown provider type`);
        }
    }
}
/**
 * Helper function to create a Qdrant provider
 */
export function createQdrantProvider(config, space) {
    debugVector.debug('[Factory] Creating Qdrant provider via helper function');
    return new QdrantVectorProvider(config, { space });
}
/**
 * Helper function to create a Mock provider for testing
 */
export function createMockProvider(space) {
    debugVector.debug('[Factory] Creating Mock provider via helper function');
    return new MockVectorProvider({ space });
}
//# sourceMappingURL=factory.js.map