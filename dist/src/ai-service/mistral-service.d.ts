/**
 * Mistral AI LLM Service using Vercel AI SDK
 *
 * Uses Mistral's API for their suite of models.
 * Free tier: 1 billion tokens/month, various rate limits by model
 */
import type { ProviderFailure } from '../failures.js';
import type { GenerateOptions, LLMProvider, Message, StreamOptions } from './types.js';
export type MistralServiceConfig = {
    model?: string;
    temperature?: number;
    maxRetries?: number;
};
/**
 * Mistral AI LLM Service
 *
 * Uses Mistral's API for their suite of models.
 * Recommended models:
 * - mistral-small-latest (fast, efficient)
 * - mistral-medium-latest (balanced)
 * - mistral-large-latest (highest quality)
 * - open-mistral-7b (open source)
 * - open-mixtral-8x7b (open source, MoE)
 */
export declare class MistralService implements LLMProvider {
    readonly name = "mistral";
    readonly model: string;
    private readonly defaultTemperature;
    private readonly defaultMaxRetries;
    constructor(config?: MistralServiceConfig);
    /**
     * Check if Mistral is available (has API key configured)
     */
    isAvailable(): boolean;
    /**
     * Generate text from a single prompt. A missing API key, a full rate limiter, a provider error
     * and a cut-off answer are returned as a `ProviderFailure`, never thrown.
     */
    generateText(prompt: string, options?: GenerateOptions): Promise<string | ProviderFailure>;
    /**
     * Generate text from conversation messages. Fails like {@link generateText}.
     */
    generateConversation(messages: Message[], options?: GenerateOptions): Promise<string | ProviderFailure>;
    /**
     * Stream text generation from a prompt. Takes a rate-limit slot first; when the stream fails or
     * stops early, its last item is the `ProviderFailure`.
     */
    streamText(prompt: string, options?: StreamOptions): AsyncGenerator<string | ProviderFailure, void, unknown>;
    /**
     * Stream conversation generation. Fails like {@link streamText}.
     */
    streamConversation(messages: Message[], options?: StreamOptions): AsyncGenerator<string | ProviderFailure, void, unknown>;
    /** The names and signal of one call, for the failure boundary. */
    private call;
    /** `ProviderUnauthorized` when no API key is set, so no request is sent. */
    private missingKey;
    /** Log a failed call at DEBUG and hand the failure back. */
    private failed;
    /**
     * Run one stream: a missing key or a full rate limiter ends it before any request is sent;
     * otherwise it yields the text of `start()`'s parts. Either way a failure is the last item, and
     * `onError` sees it first.
     */
    private stream;
    /** Take a slot from the same rate limiter `generateText` uses; `RateLimited` when none is free. */
    private rateLimitSlot;
}
/**
 * Factory function for creating Mistral service instances
 */
export declare function createMistralService(config?: MistralServiceConfig): MistralService;
//# sourceMappingURL=mistral-service.d.ts.map