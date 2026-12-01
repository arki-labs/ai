/**
 * Generic OpenAI Service using Vercel AI SDK
 * Provides reusable AI generation capabilities with built-in
 * rate limiting and optional input sanitization.
 */
import type { ModelMessage } from 'ai';
import { streamText } from 'ai';
import type { SchemaOutput, StandardSchemaV1 } from '@arki/schema';
import type { ProviderFailure } from '../failures.js';
import type { AIServiceConfig as OpenAIServiceConfig, GenerationOptions as ValidatedGenerationOptions } from '../validation.js';
import { InputBlocked, RateLimited } from '../failures.js';
import type { GenerateOptions } from './types.js';
type ChatMessage = ModelMessage;
export type { AIServiceConfig as OpenAIServiceConfig } from '../validation.js';
export type GenerationOptions = ValidatedGenerationOptions & Pick<GenerateOptions, 'telemetry'> & {
    /**
     * Forwarded as `abortSignal` to the AI SDK so the upstream HTTP
     * call is cancelled when the signal aborts. Required for cockatiel
     * timeouts to actually stop work upstream.
     */
    signal?: AbortSignal;
};
export type OpenAIStreamOptions = {
    onStart?: () => void;
    onToken?: (token: string) => void;
    onComplete?: (text: string) => void;
    /** Called with the failure that ends the stream, just before the stream yields it. */
    onError?: (failure: ProviderFailure) => void;
} & GenerationOptions;
/**
 * Generic OpenAI Service for various AI tasks.
 *
 * All API-calling methods are rate-limited (60 RPM for OpenAI).
 * Input sanitization (prompt injection detection, PII redaction) is opt-in
 * via the `sanitize` constructor option.
 */
export declare class OpenAIService {
    readonly name = "openai";
    private model;
    private defaultTemperature;
    private defaultMaxRetries;
    private sanitizer;
    constructor(config?: OpenAIServiceConfig);
    /**
     * Generate structured data from a prompt. A blocked input is `InputBlocked`; every way the
     * provider call can fail (rate limit, refusal, cut-off, outage, cancel) is a returned `ProviderFailure`.
     */
    generateStructuredData<S extends StandardSchemaV1>(prompt: string, schema: S, options?: GenerationOptions): Promise<SchemaOutput<S> | ProviderFailure | InputBlocked>;
    /**
     * Generate structured data using explicit message payloads.
     * Supports multimodal content (e.g., including images).
     */
    generateStructuredDataFromMessages<S extends StandardSchemaV1>(messages: ChatMessage[], schema: S, options?: GenerationOptions): Promise<SchemaOutput<S> | ProviderFailure | InputBlocked>;
    /**
     * Generate text completion.
     */
    generateText(prompt: string, options?: GenerationOptions): Promise<string | ProviderFailure | InputBlocked>;
    /**
     * Generate text with conversation context.
     */
    generateConversation(messages: ChatMessage[], options?: GenerationOptions): Promise<string | ProviderFailure | InputBlocked>;
    /**
     * Stream text generation. Takes a rate-limit slot before the stream starts, so an over-limit
     * caller gets `RateLimited` (and a blocked input `InputBlocked`) up front; otherwise resolves to
     * a generator of text chunks whose last item is the `ProviderFailure` when the stream fails or stops early.
     */
    streamText(prompt: string, options?: OpenAIStreamOptions): Promise<AsyncGenerator<string | ProviderFailure, void, unknown> | RateLimited | InputBlocked>;
    private streamTextChunks;
    /**
     * Stream conversation with context. Fails like {@link streamText}.
     */
    streamConversation(messages: ChatMessage[], options?: OpenAIStreamOptions): Promise<AsyncGenerator<string | ProviderFailure, void, unknown> | RateLimited | InputBlocked>;
    private streamConversationChunks;
    /**
     * Create a raw AI SDK text stream (useful for tRPC streaming endpoints). The caller reads it and
     * owns its errors: read `fullStream` through `readTextParts` to get failures as values.
     */
    createTextStream(prompt: string, systemPrompt?: string): ReturnType<typeof streamText> | InputBlocked;
    /**
     * Batch process multiple prompts. Each slot holds the answer or that prompt's failure
     * (`ProviderFailure` or `InputBlocked`); use `partition` from `@arki/failure` to split them.
     */
    batchGenerate<S extends StandardSchemaV1>(prompts: string[], schema?: S, options?: GenerationOptions): Promise<(SchemaOutput<S> | string | ProviderFailure | InputBlocked)[]>;
    /**
     * Check if content is appropriate/safe.
     * Note: Input sanitization is intentionally skipped here since the
     * purpose is to analyze raw text for safety.
     */
    moderateContent(text: string): Promise<{
        safe: boolean;
        categories?: string[];
        confidence?: number;
    } | ProviderFailure>;
    /** The names and signal of one call, for the failure boundary. */
    private call;
    /**
     * Wraps an async function with rate limiting. A refused call returns `RateLimited` and never runs
     * `fn`; any failure is logged at DEBUG and returned.
     */
    private withRateLimit;
    /**
     * The text of one stream, with the lifecycle callbacks. A throw while starting the stream, an
     * `error` part, an abort or a finish other than `stop` ends it with one `ProviderFailure`, which
     * `onError` sees first.
     */
    private streamChunks;
    /**
     * Consumes a rate limit slot without wrapping a function.
     * Used for streaming methods where the rate limit check must happen
     * before the generator starts yielding.
     */
    private consumeRateLimitSlot;
    /**
     * Sanitizes a single text input if sanitization is enabled.
     * Returns the original text unchanged when sanitization is disabled, and `InputBlocked` when the
     * sanitizer refuses it (e.g., prompt injection detected).
     */
    private sanitizeInput;
    /**
     * Sanitizes all user-role messages in a conversation.
     * System and assistant messages are trusted and passed through unchanged.
     * Returns `InputBlocked` when any user message is blocked.
     */
    private sanitizeMessages;
}
//# sourceMappingURL=openai-service.d.ts.map