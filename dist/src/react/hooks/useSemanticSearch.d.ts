import type { RuntimeFailure } from '../../runtime/types.js';
import type { SearchMode } from '../../types.js';
export type SearchResult<TMetadata = Record<string, unknown>> = {
    id: string;
    score: number;
    data?: Record<string, unknown>;
    highlights?: string[];
    metadata?: TMetadata;
};
export type SearchFilters = Record<string, string | number | boolean | string[] | number[]>;
export type UseSemanticSearchOptions = {
    apiEndpoint?: string;
    mode?: SearchMode;
    limit?: number;
    debounceMs?: number;
    minQueryLength?: number;
    onSearch?: (query: string) => void;
    onResults?: (results: SearchResult[]) => void;
    /**
     * Hears why a search failed: the failure the server answered with (its `{ error: envelope }` body,
     * revived), `InvalidInput` for a body that is not a list of results, or `ConnectionLost`.
     */
    onError?: (failure: RuntimeFailure) => void;
};
export type UseSemanticSearchReturn<TMetadata = Record<string, unknown>> = {
    query: string;
    results: SearchResult<TMetadata>[];
    isSearching: boolean;
    error: RuntimeFailure | null;
    search: (query: string, filters?: SearchFilters) => Promise<void>;
    setQuery: (query: string) => void;
    clearResults: () => void;
    suggestions: string[];
    getSuggestions: (prefix: string) => Promise<void>;
};
/**
 * Hook for semantic search functionality. Results are checked by {@link searchResultSchema}, so their
 * `metadata` is a plain record: check it with your own schema to type it.
 */
export declare function useSemanticSearch(options?: UseSemanticSearchOptions): UseSemanticSearchReturn;
//# sourceMappingURL=useSemanticSearch.d.ts.map