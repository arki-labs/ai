/**
 * Cost Estimator
 *
 * Provides cost estimation utilities for LLM operations.
 * This is a general-purpose estimator that can be extended
 * for application-specific needs.
 *
 * @module cost/estimator
 */
import type { Price } from './pricing.js';
import type { CostEstimate, ModelPricing } from './types.js';
/**
 * General-purpose cost estimator for LLM operations.
 *
 * Provides methods to estimate costs before operations are performed,
 * helping with budget planning and cost control.
 *
 * @example
 * ```typescript
 * const estimator = new CostEstimator();
 *
 * // Estimate LLM cost
 * const cost = estimator.estimateLLMCost('gpt-4o-mini', 1000, 500);
 *
 * // Create detailed estimate
 * const estimate = estimator.createEstimate(
 *   'Generate summary',
 *   'gpt-4o-mini',
 *   1000,
 *   500
 * );
 * ```
 */
export declare class CostEstimator {
    /** The rate for a hosted model with no list price; `DEFAULT_PRICING` when unset. */
    private readonly fallbackPricing;
    /**
     * @param options - `fallbackPricing`: the rate for a hosted model with no list price, in place of
     *   `DEFAULT_PRICING`. Its prices still carry the basis `default-rate`.
     */
    constructor(options?: {
        readonly fallbackPricing?: ModelPricing;
    });
    /**
     * Estimate cost for an LLM operation.
     *
     * @param model - Model identifier
     * @param inputTokens - Estimated input token count
     * @param outputTokens - Estimated output token count
     * @returns Cost in USD
     */
    estimateLLMCost(model: string, inputTokens: number, outputTokens: number): number;
    /**
     * Estimate the price of an LLM operation and say how it was worked out, like `priceOf`:
     * `list-price` for a known model, `default-rate` for a guess on an unknown hosted model, `local`
     * for a provider that runs on your machine.
     *
     * @param model - Model identifier
     * @param inputTokens - Estimated input token count
     * @param outputTokens - Estimated output token count
     * @param options - `provider`: the provider that will serve the call (`ollama` costs 0)
     * @returns The price in USD and its basis
     */
    estimateLLMPrice(model: string, inputTokens: number, outputTokens: number, options?: {
        readonly provider?: string;
    }): Price;
    /**
     * Estimate tokens from text content.
     *
     * Uses a simple heuristic of ~4 characters per token.
     * For more accurate counts, use a proper tokenizer.
     *
     * @param text - Text to estimate
     * @returns Estimated token count
     */
    estimateTokens(text: string): number;
    /**
     * Estimate tokens from word count.
     *
     * Uses ~1.3 tokens per word for English text.
     *
     * @param wordCount - Number of words
     * @returns Estimated token count
     */
    estimateTokensFromWordCount(wordCount: number): number;
    /**
     * Get pricing info for a model.
     *
     * @param model - Model identifier
     * @returns Pricing info (the estimator's `fallbackPricing` if unknown)
     */
    getModelPricing(model: string): ModelPricing;
    /**
     * Check if a model has known pricing.
     *
     * @param model - Model identifier
     * @returns True if pricing is known
     */
    hasKnownPricing(model: string): boolean;
    /**
     * Create a cost estimate object for an LLM operation.
     *
     * @param operation - Description of the operation
     * @param model - Model identifier
     * @param inputTokens - Estimated input tokens
     * @param outputTokens - Estimated output tokens
     * @returns Cost estimate object, with the price `basis` so a default-rate guess is never passed off as a list price
     */
    createEstimate(operation: string, model: string, inputTokens: number, outputTokens: number): CostEstimate;
    /**
     * Estimate cost for text embedding.
     *
     * @param text - Text to embed
     * @param model - Embedding model (defaults to text-embedding-3-small)
     * @returns Cost in USD
     */
    estimateEmbeddingCost(text: string, model?: string): number;
    /**
     * Estimate cost for embedding multiple texts.
     *
     * @param texts - Array of texts to embed
     * @param model - Embedding model
     * @returns Cost in USD
     */
    estimateBatchEmbeddingCost(texts: string[], model?: string): number;
    /**
     * Estimate total cost for multiple operations.
     *
     * @param estimates - Array of cost estimates
     * @returns Total cost in USD
     */
    sumEstimates(estimates: CostEstimate[]): number;
}
/**
 * Create a new CostEstimator instance.
 *
 * @param options - Optional configuration
 * @returns Configured CostEstimator
 */
export declare function createCostEstimator(options?: {
    readonly fallbackPricing?: ModelPricing;
}): CostEstimator;
/**
 * Default cost estimator instance for convenience.
 */
export declare const costEstimator: CostEstimator;
//# sourceMappingURL=estimator.d.ts.map