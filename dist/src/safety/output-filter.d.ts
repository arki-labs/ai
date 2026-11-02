/**
 * Output Content Filter
 *
 * Provides pattern-based content analysis for LLM outputs.
 * Applications can configure custom patterns and thresholds
 * for domain-specific content filtering.
 *
 * @module safety/output-filter
 */
import type { ContentFilterResult, OutputFilterConfig, SuggestedEdit } from './types.js';
/**
 * Base output content filter for analyzing LLM-generated content.
 *
 * Provides a configurable framework for:
 * - Pattern-based content scoring across categories
 * - Threshold-based rating (safe/needs_review/blocked)
 * - Flagged segment identification
 * - Suggested edit generation
 *
 * Applications configure this with their own patterns and thresholds
 * for domain-specific content filtering.
 *
 * @example
 * ```typescript
 * const filter = new OutputContentFilter({
 *   categoryPatterns: {
 *     violence: [
 *       { pattern: /\bfight\w*\b/gi, weight: 0.5, description: 'Physical conflict' },
 *     ],
 *     profanity: [
 *       { pattern: /\bdamn\b/gi, weight: 0.3, description: 'Mild profanity' },
 *     ],
 *   },
 *   thresholds: {
 *     violence: 0.3,
 *     profanity: 0.2,
 *   },
 *   replacements: [
 *     { original: 'fight', replacement: 'disagree' },
 *   ],
 * });
 *
 * const result = filter.analyze('The characters fight over the prize.');
 * ```
 */
export declare class OutputContentFilter<TCategory extends string = string> {
    private readonly config;
    private readonly categories;
    private readonly replacementMap;
    private readonly scans;
    /**
     * Creates a new OutputContentFilter instance.
     *
     * @param config - Configuration with patterns, thresholds, and replacements
     */
    constructor(config: OutputFilterConfig<TCategory>);
    /**
     * Analyzes content and returns a comprehensive filter result.
     *
     * @param content - The generated content to analyze
     * @returns A ContentFilterResult with ratings, scores, and suggestions
     */
    analyze(content: string): ContentFilterResult<TCategory, Record<TCategory, number>>;
    /**
     * Quick check to determine if content would likely be blocked.
     * Useful for early rejection before full analysis.
     *
     * @param content - The content to check
     * @returns True if the content would likely be blocked
     */
    wouldBlock(content: string): boolean;
    /**
     * Applies suggested edits to content and returns the modified version.
     *
     * @param content - The original content
     * @param edits - The suggested edits to apply
     * @returns The modified content with edits applied
     */
    applyEdits(content: string, edits: SuggestedEdit[]): string;
    /**
     * Gets the configured thresholds.
     *
     * @returns The threshold configuration
     */
    getThresholds(): Record<TCategory, number>;
    /**
     * Gets the categories being analyzed.
     *
     * @returns Array of category names
     */
    getCategories(): TCategory[];
    /**
     * Calculates scores for each content category.
     */
    private calculateScores;
    /**
     * Calculates a weighted score based on pattern matches.
     */
    private calculatePatternScore;
    /**
     * Checks if content passes all configured thresholds.
     */
    private checkThresholds;
    /**
     * Finds and returns flagged segments in the content.
     */
    private findFlaggedSegments;
    /**
     * Gets a suggested replacement for a flagged word.
     */
    private getSuggestedReplacement;
    /**
     * Generates suggested edits based on flagged segments.
     */
    private generateSuggestedEdits;
    /**
     * Preserves the case pattern of the original text in the replacement.
     */
    private preserveCase;
    /**
     * Determines the overall content rating based on category scores.
     */
    private determineRating;
}
/**
 * Creates a new OutputContentFilter instance.
 *
 * @param config - Configuration with patterns, thresholds, and replacements
 * @returns Configured OutputContentFilter
 */
export declare function createOutputContentFilter<TCategory extends string>(config: OutputFilterConfig<TCategory>): OutputContentFilter<TCategory>;
//# sourceMappingURL=output-filter.d.ts.map