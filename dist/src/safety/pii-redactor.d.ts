/**
 * PII Redaction
 *
 * Detects and redacts Personally Identifiable Information (PII) from text
 * before sending to LLMs.
 *
 * @module safety/pii-redactor
 */
import type { PIIPattern, SanitizationIssue } from './types.js';
/**
 * Default patterns for detecting PII.
 * These patterns cover common PII types that should be redacted
 * before sending to external LLM services.
 */
export declare const DEFAULT_PII_PATTERNS: PIIPattern[];
/**
 * Result of PII detection and redaction.
 */
export type PIIRedactionResult = {
    /** The text with PII redacted */
    redactedText: string;
    /** List of issues found during redaction */
    issues: SanitizationIssue<'pii_detected'>[];
    /** Number of PII instances found */
    piiCount: number;
    /** Whether any PII was found */
    hasPII: boolean;
};
/**
 * Detects and redacts Personally Identifiable Information from text.
 *
 * PII should be removed from user input before sending to external LLM
 * services to protect user privacy and comply with data protection regulations.
 *
 * @example
 * ```typescript
 * const redactor = new PIIRedactor();
 *
 * // Check for PII
 * if (redactor.hasPII('Contact me at john@example.com')) {
 *   console.log('Input contains PII');
 * }
 *
 * // Redact PII
 * const result = redactor.redact('My email is john@example.com');
 * console.log(result.redactedText); // "My email is [EMAIL REDACTED]"
 * ```
 */
export declare class PIIRedactor {
    private readonly patterns;
    /** Each pattern's scan copy (`g` set, `y` cleared), built once. */
    private readonly scans;
    /**
     * Creates a new PIIRedactor.
     *
     * @param customPatterns - Additional patterns to include alongside defaults
     * @param replaceDefaults - If true, use only custom patterns (no defaults)
     */
    constructor(customPatterns?: PIIPattern[], replaceDefaults?: boolean);
    /**
     * Detects and redacts PII from the input text.
     *
     * @param input - The text to check and redact
     * @returns Result containing redacted text and issues found
     */
    redact(input: string): PIIRedactionResult;
    /**
     * Quick check to determine if input contains PII.
     *
     * @param input - The text to check
     * @returns True if any PII pattern matches
     */
    hasPII(input: string): boolean;
    /**
     * Detects PII without redacting (useful for validation).
     *
     * @param input - The text to check
     * @returns Array of issues found
     */
    detect(input: string): SanitizationIssue<'pii_detected'>[];
    /**
     * Gets all patterns being used by this redactor.
     *
     * @returns Array of PII patterns
     */
    getPatterns(): readonly PIIPattern[];
}
/**
 * Creates a new PIIRedactor instance.
 *
 * @param customPatterns - Additional patterns to include
 * @param replaceDefaults - If true, use only custom patterns
 * @returns Configured PIIRedactor
 */
export declare function createPIIRedactor(customPatterns?: PIIPattern[], replaceDefaults?: boolean): PIIRedactor;
//# sourceMappingURL=pii-redactor.d.ts.map