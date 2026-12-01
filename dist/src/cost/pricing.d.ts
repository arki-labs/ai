/**
 * AI Model Pricing
 *
 * Current pricing for LLM and embedding models.
 * Prices are in USD per 1,000 tokens.
 *
 * @module cost/pricing
 *
 * Last updated: 2025-01
 *
 * @example
 * ```typescript
 * import { LLM_PRICING, getModelPricing, calculateLLMCost } from '@arki/ai/cost';
 *
 * // Get pricing for a model
 * const pricing = getModelPricing('claude-sonnet-4-20250514');
 *
 * // Calculate cost
 * const cost = calculateLLMCost('gpt-4o', 1000, 500);
 * ```
 */
import type { ModelPricing } from './types.js';
/**
 * Current pricing for LLM models.
 * Prices are in USD per 1,000 tokens.
 */
export declare const LLM_PRICING: Record<string, ModelPricing>;
/**
 * Default pricing for unknown models.
 * Uses conservative estimates to prevent undercharging.
 */
export declare const DEFAULT_PRICING: ModelPricing;
/**
 * Get pricing for a model.
 *
 * @param model - Model identifier
 * @returns Model pricing or default if unknown
 */
export declare function getModelPricing(model: string): ModelPricing;
/**
 * Check if a model has known pricing.
 *
 * @param model - Model identifier
 * @returns True if pricing is known
 */
export declare function hasKnownPricing(model: string): boolean;
/**
 * Providers whose models run on your own machine: a call costs nothing per token.
 */
export declare const LOCAL_PROVIDERS: readonly ["ollama"];
/**
 * How a price was worked out: `local` (the model runs on your machine, so 0), `list-price` (the
 * model is in `LLM_PRICING`) or `default-rate` (an unknown hosted model, priced at
 * `DEFAULT_PRICING` so it is never undercharged).
 */
export declare const PRICE_BASES: readonly ['local', 'list-price', 'default-rate'];
export type PriceBasis = (typeof PRICE_BASES)[number];
/** The cost of one call in USD, and how it was worked out. */
export type Price = {
    readonly usd: number;
    readonly basis: PriceBasis;
};
/** The tokens of one call, and the provider and model that served it. */
export type PricedCall = {
    /**
     * The provider: `ollama`, `openai`, ... An AI SDK provider id such as `ollama.chat` counts as
     * its first segment. Omit it and a model is priced as hosted.
     */
    readonly provider?: string;
    readonly model: string;
    readonly inputTokens: number;
    readonly outputTokens: number;
};
/** Does `provider` run its models locally? `ollama` and AI SDK ids such as `ollama.chat` do. */
export declare function isLocalProvider(provider: string): boolean;
/**
 * Price one call and say how the price was worked out. A local provider costs 0 (`local`). A
 * hosted model uses its list price (`list-price`), or `DEFAULT_PRICING` when it is unknown
 * (`default-rate`), so a dashboard can tell a real price from a guess.
 *
 * @example
 * ```ts
 * priceOf({ provider: 'ollama', model: 'gemma4:latest', inputTokens: 100, outputTokens: 100 });
 * // { usd: 0, basis: 'local' }
 * priceOf({ model: 'gpt-4o', inputTokens: 1000, outputTokens: 500 });
 * // { usd: 0.0075, basis: 'list-price' }
 * ```
 */
export declare function priceOf(call: PricedCall): Price;
/** The USD cost of `inputTokens` and `outputTokens` at `pricing`. */
export declare function usdAt(pricing: ModelPricing, inputTokens: number, outputTokens: number): number;
/**
 * Calculate LLM cost from token counts. Pass the provider to price a local model at 0;
 * `priceOf` also says how the price was worked out.
 *
 * @param model - Model identifier
 * @param inputTokens - Number of input tokens
 * @param outputTokens - Number of output tokens
 * @param options - `provider`: the provider that served the call (`ollama` costs 0)
 * @returns Cost in USD
 *
 * @example
 * ```ts
 * calculateLLMCost('gpt-4o', 1000, 500); // 0.0075
 * calculateLLMCost('gemma4:latest', 100, 100, { provider: 'ollama' }); // 0
 * ```
 */
export declare function calculateLLMCost(model: string, inputTokens: number, outputTokens: number, options?: {
    readonly provider?: string;
}): number;
/**
 * Estimate tokens from text.
 *
 * Uses a simple heuristic of ~4 characters per token for English text.
 * For more accurate counts, use a proper tokenizer.
 *
 * @param text - Text to estimate
 * @returns Estimated token count
 */
export declare function estimateTokens(text: string): number;
/**
 * Estimate tokens from word count.
 *
 * Uses ~1.3 tokens per word for English text.
 *
 * @param wordCount - Number of words
 * @returns Estimated token count
 */
export declare function estimateTokensFromWords(wordCount: number): number;
/**
 * Get all supported models.
 *
 * @returns Array of model identifiers
 */
export declare function getSupportedModels(): string[];
/**
 * Get models by provider.
 *
 * @param provider - Provider name prefix
 * @returns Array of model identifiers
 */
export declare function getModelsByProvider(provider: 'claude' | 'gpt' | 'gemini' | 'mistral' | 'llama' | 'text-embedding'): string[];
//# sourceMappingURL=pricing.d.ts.map