/**
 * Base Input Sanitizer
 *
 * Provides general-purpose input sanitization for LLM operations.
 * Applications can extend this class to add domain-specific sanitization.
 *
 * @module safety/input-sanitizer
 */
import { PIIRedactor } from './pii-redactor.js';
import { PromptInjectionDetector } from './prompt-injection.js';
import type { BaseIssueType, SanitizationIssue, SanitizationReport, SanitizationResult, SanitizerConfig } from './types.js';
/**
 * Base input sanitizer for LLM operations.
 *
 * Provides core sanitization capabilities:
 * - Prompt injection detection and blocking
 * - PII detection and redaction
 * - Dangerous character stripping
 * - Input length enforcement
 * - Whitespace normalization
 *
 * Applications should extend this class to add domain-specific
 * sanitization rules (e.g., content appropriateness for children).
 *
 * @example
 * ```typescript
 * // Basic usage
 * const sanitizer = new BaseInputSanitizer();
 * const report = sanitizer.sanitize('Hello, contact me at john@example.com');
 *
 * if (report.result === 'blocked') {
 *   throw new Error(report.blockedReason);
 * }
 *
 * // Use sanitizedInput for LLM
 * await llm.generate(report.sanitizedInput);
 * ```
 *
 * @example
 * ```typescript
 * // Custom configuration
 * const sanitizer = new BaseInputSanitizer({
 *   maxInputLength: 5000,
 *   redactPII: true,
 *   detectPromptInjection: true,
 * });
 * ```
 */
export declare class BaseInputSanitizer<TIssueType extends string = BaseIssueType> {
    protected readonly config: Required<Omit<SanitizerConfig, 'customInjectionPatterns' | 'customPIIPatterns'>>;
    protected readonly injectionDetector: PromptInjectionDetector;
    protected readonly piiRedactor: PIIRedactor;
    /**
     * Creates a new BaseInputSanitizer.
     *
     * @param config - Configuration options for sanitization
     */
    constructor(config?: SanitizerConfig);
    /**
     * Sanitizes the input text and returns a comprehensive report.
     *
     * @param input - The raw user input to sanitize
     * @returns A SanitizationReport with the result and any issues found
     */
    sanitize(input: string): SanitizationReport<TIssueType>;
    /**
     * Quick check to see if an input is likely to be blocked.
     *
     * @param input - The input to check
     * @returns True if the input would likely be blocked
     */
    wouldBlock(input: string): boolean;
    /**
     * Removes dangerous control characters from the input.
     */
    protected stripDangerousCharacters(input: string): string;
    /**
     * Normalizes whitespace in the input.
     */
    protected normalizeWhitespace(input: string): string;
    /**
     * Creates a standardized SanitizationReport.
     */
    protected createReport(originalInput: string, sanitizedInput: string | null, result: SanitizationResult, issuesFound: SanitizationIssue<TIssueType>[], blockedReason: string | null): SanitizationReport<TIssueType>;
    /**
     * Gets the current configuration.
     */
    getConfig(): typeof this.config;
}
/**
 * Creates a new BaseInputSanitizer instance.
 *
 * @param config - Configuration options
 * @returns Configured BaseInputSanitizer
 */
export declare function createInputSanitizer(config?: SanitizerConfig): BaseInputSanitizer;
//# sourceMappingURL=input-sanitizer.d.ts.map