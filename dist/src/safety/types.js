/**
 * Safety Types
 *
 * Type definitions for input sanitization and safety checks
 * for AI/LLM operations.
 *
 * @module safety/types
 */
// ============================================
// Result Types
// ============================================
/**
 * Result of the sanitization process.
 * - clean: Input passed all checks without modification
 * - sanitized: Input was modified to remove problematic content
 * - blocked: Input was rejected entirely due to severe violations
 */
export const SANITIZATION_RESULTS = ['clean', 'sanitized', 'blocked'];
// ============================================
// Issue Types
// ============================================
/**
 * Base categories of issues that can be found during input sanitization.
 * Applications can extend this with custom issue types.
 */
export const BASE_ISSUE_TYPES = [
    'prompt_injection',
    'pii_detected',
    'length_exceeded',
    'dangerous_characters',
];
/**
 * Default configuration for the sanitizer.
 */
export const DEFAULT_SANITIZER_CONFIG = {
    maxInputLength: 10_000,
    detectPromptInjection: true,
    redactPII: true,
    stripDangerousCharacters: true,
    normalizeWhitespace: true,
};
// ============================================
// Output Content Filtering Types
// ============================================
/**
 * Rating assigned to generated content.
 * - safe: Content is appropriate for the target audience
 * - needs_review: Content may have issues requiring human review
 * - blocked: Content is not appropriate and should not be shown
 */
export const CONTENT_RATINGS = ['safe', 'needs_review', 'blocked'];
/**
 * Default configuration values for output filter.
 */
export const DEFAULT_OUTPUT_FILTER_CONFIG = {
    blockingMultiplier: 2,
};
//# sourceMappingURL=types.js.map