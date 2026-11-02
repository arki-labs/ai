/**
 * Groq LLM Service using Vercel AI SDK
 *
 * Groq provides an OpenAI-compatible API with fast inference on open models.
 * Free tier: 14,400 requests/day, 240 requests/minute
 */
import type { ProviderFailure } from '../failures.js';
import type { GenerateOptions, LLMProvider, Message, StreamOptions } from './types.js';
export type GroqServiceConfig = {
    model?: string;
    temperature?: number;
    maxRetries?: number;
};
/**
 * Groq LLM Service
 *
 * Uses Groq's OpenAI-compatible API for fast inference on open models.
 * Recommended models (Groq retired the Llama 3.x fleet — verify against
 * https://api.groq.com/openai/v1/models before adding new ids):
 * - openai/gpt-oss-20b (fast, cheap default)
 * - openai/gpt-oss-120b (larger)
 * - qwen/qwen3.6-27b
 */
export declare class GroqService implements LLMProvider {
    readonly name = "groq";
    readonly model: string;
    private readonly defaultTemperature;
    private readonly defaultMaxRetries;
    private readonly client;
    constructor(config?: GroqServiceConfig);
    /**
     * Check if Groq is available (has API key configured)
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
 * Factory function for creating Groq service instances
 */
export declare function createGroqService(config?: GroqServiceConfig): GroqService;
//# sourceMappingURL=groq-service.d.ts.map