/**
 * Generic Anthropic Service using Vercel AI SDK
 * Provides helper methods for structured data generation
 */
import type { ModelMessage } from 'ai';
import type { SchemaOutput, StandardSchemaV1 } from '@arki/schema';
import type { ProviderFailure } from '../failures.js';
import type { AIServiceConfig } from '../validation.js';
import { RateLimited } from '../failures.js';
import type { GenerateOptions } from './types.js';
type ChatMessage = ModelMessage;
/**
 * A system prompt part that can optionally be cached via Anthropic's prompt caching.
 * When `cacheControl` is set, the content is marked for caching at Anthropic's edge,
 * reducing cost by ~90% on cache hits (5-minute TTL).
 */
export type SystemPart = {
    text: string;
    cacheControl?: {
        type: 'ephemeral';
    };
};
/** Options for {@link AnthropicService.streamConversation}. */
type AnthropicStreamOptions = {
    temperature?: number;
    systemPrompt?: string | SystemPart[];
    signal?: AbortSignal;
    telemetry?: GenerateOptions['telemetry'];
    onStart?: () => void;
    onToken?: (chunk: string) => void;
    onComplete?: (text: string) => void;
    /** Called with the failure that ends the stream, just before the stream yields it. */
    onError?: (failure: ProviderFailure) => void;
};
export type AnthropicServiceConfig = Pick<AIServiceConfig, 'model' | 'temperature' | 'maxRetries'>;
export declare class AnthropicService {
    readonly name = "anthropic";
    private model;
    private defaultTemperature;
    private defaultMaxRetries;
    constructor(config?: AnthropicServiceConfig);
    /**
     * The `temperature` to send: the per-call value, else the service default. `undefined` for a
     * model that rejects sampling parameters, so the request keeps the model's own sampling. An
     * explicit per-call value is dropped with a debug log instead of failing the request.
     */
    private temperatureFor;
    /**
     * Generate structured data from a single text prompt.
     *
     * Convenience wrapper over {@link generateStructuredDataFromMessages} that
     * mirrors the API surface of `OpenAIService.generateStructuredData`, so
     * both services are interchangeable for callers that only need
     * single-prompt structured generation.
     */
    generateStructuredData<S extends StandardSchemaV1>(prompt: string, schema: S, options?: {
        temperature?: number;
        maxRetries?: number;
        systemPrompt?: string | SystemPart[];
        signal?: AbortSignal;
        telemetry?: GenerateOptions['telemetry'];
    }): Promise<SchemaOutput<S> | ProviderFailure>;
    /**
     * Generate structured data from message payloads (supports multimodal content)
     */
    generateStructuredDataFromMessages<S extends StandardSchemaV1>(messages: ChatMessage[], schema: S, options?: {
        temperature?: number;
        maxRetries?: number;
        systemPrompt?: string | SystemPart[];
        signal?: AbortSignal;
        telemetry?: GenerateOptions['telemetry'];
    }): Promise<SchemaOutput<S> | ProviderFailure>;
    /**
     * Generate plain text (helper for future use cases)
     */
    generateText(prompt: string, options?: {
        temperature?: number;
        maxRetries?: number;
        systemPrompt?: string;
        signal?: AbortSignal;
        telemetry?: GenerateOptions['telemetry'];
    }): Promise<string | ProviderFailure>;
    /**
     * Plain-text multi-turn generation. Sends the full conversation history and
     * returns the model's natural-language reply (no JSON schema), preserving its
     * own voice. The system prompt goes through {@link buildSystemParam} so an
     * identical-every-turn prompt can be Anthropic prompt-cached.
     */
    generateConversation(messages: ChatMessage[], options?: {
        temperature?: number;
        maxRetries?: number;
        systemPrompt?: string | SystemPart[];
        signal?: AbortSignal;
        telemetry?: GenerateOptions['telemetry'];
    }): Promise<string | ProviderFailure>;
    /**
     * Streaming variant of {@link generateConversation}. Takes a rate-limit slot
     * before streaming starts, so an over-limit caller gets `RateLimited` up front
     * rather than mid-stream. Otherwise it resolves to a generator that yields each
     * text delta for a typing-indicator UX; when the stream fails or stops early, its
     * last item is the `ProviderFailure`.
     */
    streamConversation(messages: ChatMessage[], options?: AnthropicStreamOptions): Promise<AsyncGenerator<string | ProviderFailure, void, unknown> | RateLimited>;
    private streamConversationChunks;
    /** The names and signal of one call, for the failure boundary. */
    private call;
    /** Log a failed call at DEBUG; the result passes through unchanged. */
    private logged;
    /**
     * Reserves a rate-limit slot without wrapping a function — used by streaming
     * methods so the limit is checked before the generator starts yielding.
     */
    private consumeRateLimitSlot;
}
export {};
//# sourceMappingURL=anthropic-service.d.ts.map