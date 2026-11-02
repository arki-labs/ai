/**
 * Generic Search Interface Component
 */
import React from 'react';
import type { SearchResult } from '../hooks/useSemanticSearch.js';
export type SearchInterfaceProps<TMetadata = Record<string, unknown>> = {
    query: string;
    results: SearchResult<TMetadata>[];
    suggestions: string[];
    isSearching: boolean;
    onQueryChange: (query: string) => void;
    onSearch: (query: string) => void;
    onSuggestionSelect?: (suggestion: string) => void;
    placeholder?: string;
    className?: string;
    renderResult?: (result: SearchResult<TMetadata>, index: number) => React.ReactNode;
    renderEmptyState?: () => React.ReactNode;
    renderLoadingState?: () => React.ReactNode;
    showSuggestions?: boolean;
    debounce?: boolean;
};
/**
 * Generic Search Interface Component
 */
export declare function SearchInterface<TMetadata = Record<string, unknown>>({ query, results, suggestions, isSearching, onQueryChange, onSearch, onSuggestionSelect, placeholder, className, renderResult, renderEmptyState, renderLoadingState, showSuggestions, debounce, }: SearchInterfaceProps<TMetadata>): React.JSX.Element;
//# sourceMappingURL=SearchInterface.d.ts.map