/**
 * OpenRouter LLM Service using Vercel AI SDK
 *
 * OpenRouter is an API aggregator that provides access to many LLM models
 * through a unified OpenAI-compatible API. Includes many free models.
 */
import { createOpenAI } from '@ai-sdk/openai';
import { generateText, streamText } from 'ai';
import { isFailure } from '@arki/failure';
import { debugService } from '../debug.js';
import { env } from '../env.js';
import { ProviderUnauthorized, RateLimited } from '../failures.js';
import { rateLimiters } from '../utils/rate-limiter.js';
import { finishFailure, providerFailure, readTextParts } from './provider-failure.js';
import { aiTelemetry } from './telemetry.js';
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
export class OpenRouterService {
    name = 'openrouter';
    model;
    defaultTemperature;
    defaultMaxRetries;
    client;
    constructor(config = {}) {
        this.model = config.model ?? 'meta-llama/llama-3.2-3b-instruct:free';
        this.defaultTemperature = config.temperature ?? 0.7;
        this.defaultMaxRetries = config.maxRetries ?? 2;
        // Create OpenAI-compatible client with OpenRouter base URL
        this.client = createOpenAI({
            baseURL: 'https://openrouter.ai/api/v1',
            apiKey: env.OPENROUTER_API_KEY ?? '',
            headers: {
                // Optional: OpenRouter attribution headers
                ...(config.siteUrl && { 'HTTP-Referer': config.siteUrl }),
                ...(config.siteName && { 'X-Title': config.siteName }),
            },
        });
        debugService.debug('[OpenRouter] Service initialized (model: {model}, temperature: {temperature})', {
            model: this.model,
            temperature: this.defaultTemperature,
        });
    }
    /**
     * Check if OpenRouter is available (has API key configured)
     */
    isAvailable() {
        return !!env.OPENROUTER_API_KEY;
    }
    /**
     * Generate text from a single prompt. A missing API key, a full rate limiter, a provider error
     * and a cut-off answer are returned as a `ProviderFailure`, never thrown.
     */
    async generateText(prompt, options = {}) {
        const missing = this.missingKey();
        if (missing)
            return missing;
        debugService.debug('[OpenRouter] Generating text (prompt length: {length})', { length: prompt.length });
        return rateLimiters.openrouter.execute('generateText', async () => {
            try {
                const result = await generateText({
                    model: this.client(this.model),
                    instructions: options.systemPrompt,
                    prompt,
                    temperature: options.temperature ?? this.defaultTemperature,
                    maxOutputTokens: options.maxTokens,
                    maxRetries: options.maxRetries ?? this.defaultMaxRetries,
                    abortSignal: options.signal,
                    ...aiTelemetry('openrouter.generateText', options.telemetry),
                });
                return finishFailure(result.finishReason, this.call(options)) ?? result.text;
            }
            catch (error) {
                return this.failed('generateText', providerFailure(error, this.call(options)));
            }
        });
    }
    /**
     * Generate text from conversation messages. Fails like {@link generateText}.
     */
    async generateConversation(messages, options = {}) {
        const missing = this.missingKey();
        if (missing)
            return missing;
        debugService.debug('[OpenRouter] Generating conversation (messages: {messages})', { messages: messages.length });
        return rateLimiters.openrouter.execute('generateConversation', async () => {
            try {
                const result = await generateText({
                    model: this.client(this.model),
                    messages: messages.map(msg => ({ role: msg.role, content: msg.content })),
                    temperature: options.temperature ?? this.defaultTemperature,
                    maxOutputTokens: options.maxTokens,
                    maxRetries: options.maxRetries ?? this.defaultMaxRetries,
                    abortSignal: options.signal,
                    ...aiTelemetry('openrouter.generateConversation', options.telemetry),
                });
                return finishFailure(result.finishReason, this.call(options)) ?? result.text;
            }
            catch (error) {
                return this.failed('generateConversation', providerFailure(error, this.call(options)));
            }
        });
    }
    /**
     * Stream text generation from a prompt. Takes a rate-limit slot first; when the stream fails or
     * stops early, its last item is the `ProviderFailure`.
     */
    async *streamText(prompt, options = {}) {
        debugService.debug('[OpenRouter] Streaming text (prompt length: {length})', { length: prompt.length });
        yield* this.stream('streamText', options, () => streamText({
            model: this.client(this.model),
            instructions: options.systemPrompt,
            prompt,
            temperature: options.temperature ?? this.defaultTemperature,
            maxOutputTokens: options.maxTokens,
            abortSignal: options.signal,
            ...aiTelemetry('openrouter.streamText', options.telemetry),
        }).fullStream);
    }
    /**
     * Stream conversation generation. Fails like {@link streamText}.
     */
    async *streamConversation(messages, options = {}) {
        debugService.debug('[OpenRouter] Streaming conversation (messages: {messages})', { messages: messages.length });
        yield* this.stream('streamConversation', options, () => streamText({
            model: this.client(this.model),
            messages: messages.map(msg => ({ role: msg.role, content: msg.content })),
            temperature: options.temperature ?? this.defaultTemperature,
            maxOutputTokens: options.maxTokens,
            abortSignal: options.signal,
            ...aiTelemetry('openrouter.streamConversation', options.telemetry),
        }).fullStream);
    }
    /** The names and signal of one call, for the failure boundary. */
    call(options) {
        return { provider: this.name, model: this.model, signal: options.signal };
    }
    /** `ProviderUnauthorized` when no API key is set, so no request is sent. */
    missingKey() {
        return this.isAvailable() ? undefined : ProviderUnauthorized({ provider: this.name, model: this.model });
    }
    /** Log a failed call at DEBUG and hand the failure back. */
    failed(operation, failure) {
        debugService.debug('[OpenRouter] {operation} failed: {code}', { operation, code: failure.code });
        return failure;
    }
    /**
     * Run one stream: a missing key or a full rate limiter ends it before any request is sent;
     * otherwise it yields the text of `start()`'s parts. Either way a failure is the last item, and
     * `onError` sees it first.
     */
    async *stream(operation, options, start) {
        const call = this.call(options);
        let chunks;
        const refused = this.missingKey() ?? (await this.rateLimitSlot(operation));
        if (refused) {
            chunks = [refused];
        }
        else {
            try {
                chunks = readTextParts(start(), call);
            }
            catch (error) {
                chunks = [providerFailure(error, call)];
            }
        }
        let fullText = '';
        for await (const chunk of chunks) {
            if (isFailure(chunk)) {
                const failure = this.failed(operation, chunk);
                options.onError?.(failure);
                yield failure;
                return;
            }
            fullText += chunk;
            options.onChunk?.(chunk);
            yield chunk;
        }
        options.onComplete?.(fullText);
        debugService.debug('[OpenRouter] {operation} completed (total length: {length})', { operation, length: fullText.length });
    }
    /** Take a slot from the same rate limiter `generateText` uses; `RateLimited` when none is free. */
    async rateLimitSlot(operation) {
        const slot = await rateLimiters.openrouter.execute(operation, () => Promise.resolve());
        return RateLimited.is(slot) ? slot : undefined;
    }
}
/**
 * Factory function for creating OpenRouter service instances
 */
export function createOpenRouterService(config) {
    return new OpenRouterService(config);
}
//# sourceMappingURL=openrouter-service.js.map