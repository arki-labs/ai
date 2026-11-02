/**
 * Generic Search Interface Component
 */
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useRef, useEffect } from 'react';
/**
 * Generic Search Interface Component
 */
export function SearchInterface({ query, results, suggestions, isSearching, onQueryChange, onSearch, onSuggestionSelect, placeholder = 'Search...', className = '', renderResult, renderEmptyState, renderLoadingState, showSuggestions = true, debounce = true, }) {
    const [showSuggestionsDropdown, setShowSuggestionsDropdown] = useState(false);
    const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
    const inputRef = useRef(null);
    const suggestionsRef = useRef(null);
    // Handle click outside to close suggestions
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (suggestionsRef.current &&
                !suggestionsRef.current.contains(event.target) &&
                inputRef.current &&
                !inputRef.current.contains(event.target)) {
                setShowSuggestionsDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    const handleInputChange = (e) => {
        const value = e.target.value;
        onQueryChange(value);
        setShowSuggestionsDropdown(true);
        setSelectedSuggestionIndex(-1);
        if (debounce) {
            // Debounced search is handled by the hook
            onSearch(value);
        }
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!debounce) {
            onSearch(query);
        }
        setShowSuggestionsDropdown(false);
    };
    const handleSuggestionClick = (suggestion) => {
        onQueryChange(suggestion);
        onSearch(suggestion);
        if (onSuggestionSelect) {
            onSuggestionSelect(suggestion);
        }
        setShowSuggestionsDropdown(false);
    };
    const handleKeyDown = (e) => {
        if (!showSuggestionsDropdown || suggestions.length === 0)
            return;
        switch (e.key) {
            case 'ArrowDown': {
                e.preventDefault();
                setSelectedSuggestionIndex((prev) => prev < suggestions.length - 1 ? prev + 1 : prev);
                break;
            }
            case 'ArrowUp': {
                e.preventDefault();
                setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : -1));
                break;
            }
            case 'Enter': {
                if (selectedSuggestionIndex >= 0) {
                    e.preventDefault();
                    handleSuggestionClick(suggestions[selectedSuggestionIndex]);
                }
                break;
            }
            case 'Escape': {
                setShowSuggestionsDropdown(false);
                setSelectedSuggestionIndex(-1);
                break;
            }
        }
    };
    const defaultRenderResult = (result, index) => (_jsxs("div", { className: "p-4 border-b last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800", children: ['preview' in result && typeof result.preview === 'string' && result.preview ? (_jsx("p", { className: "text-gray-700 dark:text-gray-300 mb-2", children: result.preview })) : null, _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("span", { className: "text-sm text-gray-500", children: ["Score: ", (result.score * 100).toFixed(1), "%"] }), result.metadata && (_jsxs("span", { className: "text-sm text-gray-500", children: [JSON.stringify(result.metadata).slice(0, 50), "..."] }))] })] }, result.id || index));
    const defaultRenderEmptyState = () => (_jsx("div", { className: "text-center py-8 text-gray-500", children: query ? 'No results found' : 'Enter a query to search' }));
    const defaultRenderLoadingState = () => (_jsxs("div", { className: "text-center py-8", children: [_jsx("div", { className: "inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-white" }), _jsx("p", { className: "mt-2 text-gray-500", children: "Searching..." })] }));
    return (_jsxs("div", { className: `search-interface ${className}`, children: [_jsxs("form", { onSubmit: handleSubmit, className: "relative mb-4", children: [_jsx("input", { ref: inputRef, type: "text", value: query, onChange: handleInputChange, onKeyDown: handleKeyDown, onFocus: () => setShowSuggestionsDropdown(true), placeholder: placeholder, className: "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" }), !debounce && (_jsx("button", { type: "submit", className: "absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1 bg-blue-500 text-white rounded hover:bg-blue-600", children: "Search" })), showSuggestions && showSuggestionsDropdown && suggestions.length > 0 && (_jsx("div", { ref: suggestionsRef, className: "absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border rounded-lg shadow-lg max-h-60 overflow-y-auto", children: suggestions.map((suggestion, index) => (_jsx("div", { className: `px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${index === selectedSuggestionIndex
                                ? 'bg-gray-100 dark:bg-gray-700'
                                : ''}`, onClick: () => handleSuggestionClick(suggestion), children: suggestion }, index))) }))] }), _jsx("div", { className: "search-results border rounded-lg", children: isSearching
                    ? renderLoadingState
                        ? renderLoadingState()
                        : defaultRenderLoadingState()
                    : results.length > 0
                        ? results.map((result, index) => renderResult
                            ? renderResult(result, index)
                            : defaultRenderResult(result, index))
                        : renderEmptyState
                            ? renderEmptyState()
                            : defaultRenderEmptyState() })] }));
}
//# sourceMappingURL=SearchInterface.js.map