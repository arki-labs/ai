/**
 * Generic Anthropic Service using Vercel AI SDK
 * Provides helper methods for structured data generation
 */
import { anthropic } from '../anthropic.js';
import { generateText, Output, streamText } from 'ai';
import { isFailure } from '@arki/failure';
import { debugService } from '../debug.js';
import { RateLimited } from '../failures.js';
import { modelSchema } from './model-schema.js';
import { finishFailure, providerFailure, readTextParts } from './provider-failure.js';
import { aiTelemetry } from './telemetry.js';
import { rateLimiters } from '../utils/rate-limiter.js';
import { validateInput } from './validate-input.js';
import { aiServiceConfigSchema } from '../validation-schemas.js';
import { DEFAULT_ANTHROPIC_MODEL } from './factory.js';
/**
 * Converts a system prompt (string or SystemPart[]) into the format expected by
 * the Vercel AI SDK. When parts have `cacheControl`, they are passed via
 * `providerOptions.anthropic.cacheControl` for Anthropic's prompt caching.
 */
function buildSystemParam(systemPrompt) {
    if (!systemPrompt)
        return undefined;
    if (typeof systemPrompt === 'string')
        return systemPrompt;
    return systemPrompt.map((part) => ({
        role: 'system',
        content: part.text,
        providerOptions: part.cacheControl ? { anthropic: { cacheControl: part.cacheControl } } : undefined,
    }));
}
export class AnthropicService {
    name = 'anthropic';
    model;
    defaultTemperature;
    defaultMaxRetries;
    constructor(config = {}) {
        const validConfig = validateInput(aiServiceConfigSchema, {
            provider: 'anthropic',
            ...config,
        });
        this.model = validConfig.model || DEFAULT_ANTHROPIC_MODEL;
        this.defaultTemperature = validConfig.temperature ?? 0.2;
        this.defaultMaxRetries = validConfig.maxRetries ?? 2;
        debugService.debug('[Anthropic] Service initialized (model: {model}, temperature: {temperature}, maxRetries: {maxRetries})', { model: this.model, temperature: this.defaultTemperature, maxRetries: this.defaultMaxRetries });
    }
    /**
     * Generate structured data from a single text prompt.
     *
     * Convenience wrapper over {@link generateStructuredDataFromMessages} that
     * mirrors the API surface of `OpenAIService.generateStructuredData`, so
     * both services are interchangeable for callers that only need
     * single-prompt structured generation.
     */
    async generateStructuredData(prompt, schema, options = {}) {
        return this.generateStructuredDataFromMessages([{ role: 'user', content: prompt }], schema, options);
    }
    /**
     * Generate structured data from message payloads (supports multimodal content)
     */
    async generateStructuredDataFromMessages(messages, schema, options = {}) {
        debugService.debug('[Anthropic] Generating structured data (messages: {messages}, temperature: {temperature})', {
            messages: messages.length,
            temperature: options.temperature ?? this.defaultTemperature,
        });
        const system = buildSystemParam(options.systemPrompt);
        const result = await rateLimiters.anthropic.execute('generateStructuredDataFromMessages', async () => {
            try {
                debugService.debug('[Anthropic] Calling Anthropic API for structured generation');
                const response = await generateText({
                    model: anthropic(this.model),
                    instructions: system,
                    messages,
                    output: Output.object({ schema: modelSchema(schema, 'Anthropic structured generation') }),
                    maxRetries: options.maxRetries ?? this.defaultMaxRetries,
                    temperature: options.temperature ?? this.defaultTemperature,
                    abortSignal: options.signal,
                    ...aiTelemetry('anthropic.generateStructuredData'),
                });
                debugService.debug('[Anthropic] Structured data generated (cache: creation={creation}, read={read})', {
                    creation: response.usage.inputTokenDetails.cacheWriteTokens ?? 0,
                    read: response.usage.inputTokenDetails.cacheReadTokens ?? 0,
                });
                return finishFailure(response.finishReason, this.call(options)) ?? response.output;
            }
            catch (error) {
                return providerFailure(error, this.call(options));
            }
        });
        return this.logged('generateStructuredDataFromMessages', result);
    }
    /**
     * Generate plain text (helper for future use cases)
     */
    async generateText(prompt, options = {}) {
        debugService.debug('[Anthropic] Generating text (prompt length: {length})', { length: prompt.length });
        try {
            const result = await generateText({
                model: anthropic(this.model),
                instructions: options.systemPrompt,
                prompt,
                temperature: options.temperature ?? this.defaultTemperature,
                maxRetries: options.maxRetries ?? this.defaultMaxRetries,
                abortSignal: options.signal,
                ...aiTelemetry('anthropic.generateText'),
            });
            return this.logged('generateText', finishFailure(result.finishReason, this.call(options)) ?? result.text);
        }
        catch (error) {
            return this.logged('generateText', providerFailure(error, this.call(options)));
        }
    }
    /**
     * Plain-text multi-turn generation. Sends the full conversation history and
     * returns the model's natural-language reply (no JSON schema), preserving its
     * own voice. The system prompt goes through {@link buildSystemParam} so an
     * identical-every-turn prompt can be Anthropic prompt-cached.
     */
    async generateConversation(messages, options = {}) {
        debugService.debug('[Anthropic] generateConversation (messages: {messages})', { messages: messages.length });
        const system = buildSystemParam(options.systemPrompt);
        const result = await rateLimiters.anthropic.execute('generateConversation', async () => {
            try {
                const response = await generateText({
                    model: anthropic(this.model),
                    instructions: system,
                    messages,
                    maxRetries: options.maxRetries ?? this.defaultMaxRetries,
                    temperature: options.temperature ?? this.defaultTemperature,
                    abortSignal: options.signal,
                    ...aiTelemetry('anthropic.generateConversation'),
                });
                return finishFailure(response.finishReason, this.call(options)) ?? response.text;
            }
            catch (error) {
                return providerFailure(error, this.call(options));
            }
        });
        return this.logged('generateConversation', result);
    }
    /**
     * Streaming variant of {@link generateConversation}. Takes a rate-limit slot
     * before streaming starts, so an over-limit caller gets `RateLimited` up front
     * rather than mid-stream. Otherwise it resolves to a generator that yields each
     * text delta for a typing-indicator UX; when the stream fails or stops early, its
     * last item is the `ProviderFailure`.
     */
    async streamConversation(messages, options = {}) {
        const slot = await this.consumeRateLimitSlot('streamConversation');
        if (RateLimited.is(slot))
            return slot;
        return this.streamConversationChunks(messages, options);
    }
    async *streamConversationChunks(messages, options) {
        const call = this.call(options);
        options.onStart?.();
        let chunks;
        try {
            const result = streamText({
                model: anthropic(this.model),
                instructions: buildSystemParam(options.systemPrompt),
                messages,
                temperature: options.temperature ?? this.defaultTemperature,
                abortSignal: options.signal,
                ...aiTelemetry('anthropic.streamConversation'),
            });
            chunks = readTextParts(result.fullStream, call);
        }
        catch (error) {
            chunks = [providerFailure(error, call)];
        }
        let fullText = '';
        for await (const chunk of chunks) {
            if (isFailure(chunk)) {
                const failure = this.logged('streamConversation', chunk);
                options.onError?.(failure);
                yield failure;
                return;
            }
            fullText += chunk;
            options.onToken?.(chunk);
            yield chunk;
        }
        options.onComplete?.(fullText);
    }
    /** The names and signal of one call, for the failure boundary. */
    call(options) {
        return { provider: this.name, model: this.model, signal: options.signal };
    }
    /** Log a failed call at DEBUG; the result passes through unchanged. */
    logged(operation, result) {
        const value = result;
        if (isFailure(value))
            debugService.debug('[Anthropic] {operation} failed: {code}', { operation, code: value.code });
        return result;
    }
    /**
     * Reserves a rate-limit slot without wrapping a function — used by streaming
     * methods so the limit is checked before the generator starts yielding.
     */
    async consumeRateLimitSlot(key) {
        const result = await rateLimiters.anthropic.execute(key, () => Promise.resolve());
        if (RateLimited.is(result)) {
            debugService.debug('[Anthropic] Rate limit exceeded for {key} (retry after: {after}ms)', {
                key,
                after: result.data.retryAfterMs,
            });
            return result;
        }
        return;
    }
}
//# sourceMappingURL=anthropic-service.js.map