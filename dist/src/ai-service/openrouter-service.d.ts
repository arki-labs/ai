/**
 * OpenRouter LLM Service using Vercel AI SDK
 *
 * OpenRouter is an API aggregator that provides access to many LLM models
 * through a unified OpenAI-compatible API. Includes many free models.
 */
import type { ProviderFailure } from '../failures.js';
import type { GenerateOptions, LLMProvider, Message, StreamOptions } from './types.js';
export type OpenRouterServiceConfig = {
    model?: string;
    temperature?: number;
    maxRetries?: number;
    /** Site URL for OpenRouter attribution (optional) */
    siteUrl?: string;
    /** Site name for OpenRouter attribution (optional) */
    siteName?: string;
};
/**
 * OpenRouter LLM Service
 *
 * Provides access to many models through OpenRouter's aggregated API.
 * Free models available:
 * - meta-llama/llama-3.2-3b-instruct:free
 * - meta-llama/llama-3.1-8b-instruct:free
 * - google/gemma-2-9b-it:free
 * - microsoft/phi-3-mini-128k-instruct:free
 * - qwen/qwen-2-7b-instruct:free
 */
export declare class OpenRouterService implements LLMProvider {
    readonly name = "openrouter";
    readonly model: string;
    private readonly defaultTemperature;
    private readonly defaultMaxRetries;
    private readonly client;
    constructor(config?: OpenRouterServiceConfig);
    /**
     * Check if OpenRouter is available (has API key configured)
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
 * Factory function for creating OpenRouter service instances
 */
export declare function createOpenRouterService(config?: OpenRouterServiceConfig): OpenRouterService;
//# sourceMappingURL=openrouter-service.d.ts.map