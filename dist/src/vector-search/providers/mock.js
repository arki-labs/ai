/**
 * Mock Vector Search Provider for testing and development
 */
import { VectorSearchError } from '../../errors.js';
export class MockVectorProvider {
    space;
    documents = new Map();
    constructor({ space }) {
        this.space = space;
    }
    /** Refuse a vector of the wrong size, exactly as the Qdrant provider does, so tests see dimension bugs. */
    checkDimensions(vector, where) {
        if (vector.length !== this.space.dimensions) {
            throw new VectorSearchError(`${where} dimension mismatch: got ${vector.length}, collection is ${this.space.dimensions}.`);
        }
    }
    async upsertVector(id, vector, metadata) {
        // eslint-disable-next-line unicorn/prefer-spread -- an ArrayLike (a typed array or array-like) has no iterator in its type
        const embedding = Array.from(vector);
        this.checkDimensions(embedding, `upsertVector "${id}"`);
        this.documents.set(id, { id, embedding, metadata });
    }
    async searchByVector(vector, limit = 10, filter) {
        // eslint-disable-next-line unicorn/prefer-spread -- an ArrayLike (a typed array or array-like) has no iterator in its type
        const query = Array.from(vector);
        this.checkDimensions(query, 'searchByVector');
        const results = [];
        for (const doc of this.documents.values()) {
            // Payload filter: every key in `filter` must equal the doc's metadata.
            // Mirrors Qdrant's `must` match-clauses — this is what enforces tenant
            // isolation (userId) and kind scoping in tests.
            if (filter && !this.matchesFilter(doc.metadata, filter))
                continue;
            results.push({
                id: doc.id,
                score: this.cosineSimilarity(query, doc.embedding),
                metadata: doc.metadata,
            });
        }
        return results.sort((a, b) => b.score - a.score).slice(0, limit);
    }
    async scroll(filter, { limit, offset }) {
        const matching = [...this.documents.values()].filter(doc => this.matchesFilter(doc.metadata, filter));
        const start = offset === undefined ? 0 : Number(offset);
        const items = matching.slice(start, start + limit).map(doc => ({ id: doc.id, metadata: doc.metadata }));
        const end = start + items.length;
        return end < matching.length ? { items, next: String(end) } : { items };
    }
    matchesFilter(metadata, filter) {
        const meta = (metadata ?? {});
        // Mirrors the Qdrant provider's flat-filter semantics:
        //   scalar → equality, array → IN, {gt|gte|lt|lte} → numeric range.
        return Object.entries(filter).every(([key, value]) => {
            const actual = meta[key];
            if (Array.isArray(value))
                return value.includes(actual);
            if (typeof value === 'object' && value !== null) {
                if (typeof actual !== 'number')
                    return false;
                const range = value;
                if (range.gt !== undefined && !(actual > range.gt))
                    return false;
                if (range.gte !== undefined && !(actual >= range.gte))
                    return false;
                if (range.lt !== undefined && !(actual < range.lt))
                    return false;
                if (range.lte !== undefined && !(actual <= range.lte))
                    return false;
                return true;
            }
            return actual === value;
        });
    }
    async deleteDocument(id) {
        this.documents.delete(id);
    }
    async deleteDocumentsBatch(ids) {
        for (const id of ids) {
            this.documents.delete(id);
        }
    }
    /**
     * Clear all documents from the mock store
     */
    clearAll() {
        this.documents.clear();
    }
    /**
     * Get all documents (for testing)
     */
    getAllDocuments() {
        return [...this.documents.values()];
    }
    /**
     * Get document by ID (for testing)
     */
    getDocument(id) {
        return this.documents.get(id);
    }
    /**
     * Get document count (for testing)
     */
    getDocumentCount() {
        return this.documents.size;
    }
    cosineSimilarity(a, b) {
        if (a.length !== b.length)
            return 0;
        let dotProduct = 0;
        let magnitudeA = 0;
        let magnitudeB = 0;
        for (const [i, element] of a.entries()) {
            dotProduct += element * b[i];
            magnitudeA += element * element;
            magnitudeB += b[i] * b[i];
        }
        const magnitude = Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);
        return magnitude === 0 ? 0 : dotProduct / magnitude;
    }
}
//# sourceMappingURL=mock.js.map