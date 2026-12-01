/**
 * Ollama Service — local-first LLM provider for `@arki/ai`.
 *
 * Targets a locally-running Ollama daemon (default `http://localhost:11434`)
 * via the `ai-sdk-ollama` AI SDK v6 provider — *not* the OpenAI-compat
 * shim and not raw `ollama-js`. The choice gives us, in one swap:
 *
 *   1. **Constrained decoding via Ollama's native `format` param.** The
 *      provider feeds the JSON Schema (derived from the Zod schema by
 *      AI SDK's `Output.object()`) directly into Ollama's grammar
 *      engine. Result: every emitted token is a valid prefix of the
 *      schema.
 *   2. **Cascade JSON repair, automatic.** When constrained decoding
 *      produces output that nonetheless fails Zod parsing (a refinement
 *      like `.min(5)` on an array, a stray trailing comma from a
 *      smaller model, etc.), `ai-sdk-ollama`'s enhanced `generateText`
 *      / `streamText` runs `jsonrepair` then an Ollama-specific
 *      fallback transparently — controlled by `enableTextRepair`
 *      (default `true`).
 *   3. **v6-idiomatic `generateText({ output: Output.object(...) })`.**
 *      Same SDK surface as our `OpenAIService` and `AnthropicService`,
 *      so the three providers remain interchangeable through the
 *      `DiscoveryLlmAdapter` boundary. The deprecated
 *      `generateObject` / `streamObject` paths are NOT used — they emit
 *      deprecation warnings under `ai@^6` and are scheduled for
 *      removal.
 *
 * No API key, no egress, no per-call cost. Per `@arki/ai/AGENTS.md`
 * LAW 1, this is the **default** LLM provider in Arki — cloud
 * providers are explicit fall-throughs.
 */
import { Output } from 'ai';
import { createOllama, generateText, streamText } from 'ai-sdk-ollama';
import { z } from '@arki/contracts';
import { isFailure } from '@arki/failure';
import { debugService } from '../debug.js';
import { ConfigurationError } from '../errors.js';
import { deterministicSeedSchema } from '../setting-schemas.js';
import { modelSchema } from './model-schema.js';
import { finishFailure, providerFailure, readTextParts } from './provider-failure.js';
import { aiTelemetry } from './telemetry.js';
const DEFAULT_MODEL = 'gemma4';
const DEFAULT_TEMPERATURE = 0.7;
const DEFAULT_MAX_RETRIES = 1;
/**
 * Resolve the Ollama daemon host with sensible fallbacks.
 *
 * `OLLAMA_BASE_URL` is what the discovery feature uses, plus many
 * `@ai-sdk/openai`-against-`/v1` setups. The `ai-sdk-ollama` provider
 * expects a host without the `/v1` suffix, so we strip it when present.
 * That way operators can keep one env var across both call paths.
 * A host that is not an http or https URL throws `ConfigurationError` when the service is built.
 */
function resolveHost(explicit) {
    const raw = explicit ?? process.env['OLLAMA_HOST'] ?? process.env['OLLAMA_BASE_URL'] ?? 'http://localhost:11434';
    const host = raw.replace(/\/v1\/?$/, '');
    if (!ollamaHostSchema.safeParse(host).success)
        throw new ConfigurationError(`Ollama host "${host}" is not an http or https URL. Fix \`host\`, OLLAMA_HOST or OLLAMA_BASE_URL, e.g. http://localhost:11434.`);
    return host;
}
const ollamaHostSchema = z.url({ protocol: /^https?$/ });
/**
 * `AI_DETERMINISTIC_SEED`, read on its own: the service reads only its own settings, so a bad
 * variable it never uses (say `QDRANT_URL`) cannot stop it. An empty value counts as unset.
 */
function deterministicSeedFromEnv() {
    const raw = process.env['AI_DETERMINISTIC_SEED'];
    const parsed = deterministicSeedSchema.safeParse(raw === '' ? undefined : raw);
    if (!parsed.success)
        throw new ConfigurationError(`AI_DETERMINISTIC_SEED must be a whole number, got "${raw ?? ''}".`);
    return parsed.data;
}
/**
 * Local-first LLM service. Mirrors `OpenAIService` / `AnthropicService`
 * for the `generateStructured*` methods — drop-in compatible for callers
 * typed against the `DiscoveryLlmAdapter` boundary.
 */
export class OllamaService {
    name = 'ollama';
    provider;
    model;
    defaultTemperature;
    deterministicSeed;
    defaultMaxRetries;
    keepAlive;
    think;
    constructor(config = {}) {
        this.model = config.model ?? DEFAULT_MODEL;
        this.defaultTemperature = config.temperature ?? DEFAULT_TEMPERATURE;
        this.deterministicSeed = config.deterministicSeed ?? deterministicSeedFromEnv();
        this.defaultMaxRetries = config.maxRetries ?? DEFAULT_MAX_RETRIES;
        this.keepAlive = config.keepAlive;
        this.think = config.think;
        const host = resolveHost(config.host);
        this.provider = createOllama({ baseURL: host });
        debugService.debug('[Ollama] Service initialized (model: {model}, host: {host}, temperature: {temperature}, maxRetries: {maxRetries}, keepAlive: {keepAlive})', {
            model: this.model,
            host,
            temperature: this.defaultTemperature,
            maxRetries: this.defaultMaxRetries,
            keepAlive: this.keepAlive ?? 'default',
        });
    }
    /** The sampling settings of one call: the asked temperature, or temperature 0 + the seed in deterministic mode. */
    sampling(options) {
        if (this.deterministicSeed === undefined) {
            return { temperature: options.temperature ?? this.defaultTemperature, seed: undefined };
        }
        return { temperature: 0, seed: this.deterministicSeed };
    }
    /** The names and signal of one call, for the failure boundary. */
    call(options) {
        return { provider: this.name, model: this.model, signal: options.signal };
    }
    /** Log a failed call at DEBUG; the result passes through unchanged. */
    logged(operation, result) {
        const value = result;
        if (isFailure(value)) {
            debugService.debug('[Ollama] {operation} failed (model={model}): {code}', { operation, model: this.model, code: value.code });
        }
        return result;
    }
    /**
     * Build the ai-sdk-ollama LanguageModel for this call. Threads
     * `keep_alive` into the chat settings so the daemon doesn't unload
     * the model between calls (default Ollama unload is 5 min idle).
     */
    buildModel() {
        return this.provider(this.model, {
            ...(this.keepAlive === undefined ? {} : { keep_alive: this.keepAlive }),
            ...(this.think === undefined ? {} : { think: this.think }),
        });
    }
    /**
     * Single-prompt structured generation. Convenience wrapper around
     * {@link generateStructuredDataFromMessages}.
     */
    async generateStructuredData(prompt, schema, options = {}) {
        return this.generateStructuredDataFromMessages([{ role: 'user', content: prompt }], schema, options);
    }
    /**
     * Multi-message structured generation. Uses AI SDK v6's
     * `generateText({ output: Output.object({ schema }) })` — the
     * stable replacement for the deprecated `generateObject`. Cascade
     * JSON repair is auto-applied by `ai-sdk-ollama`'s enhanced
     * functions (`enableTextRepair: true` by default).
     */
    async generateStructuredDataFromMessages(messages, schema, options = {}) {
        const { temperature, seed } = this.sampling(options);
        const maxRetries = options.maxRetries ?? this.defaultMaxRetries;
        const output = Output.object({ schema: modelSchema(schema, 'Ollama structured generation') });
        debugService.debug('[Ollama] generateText (model={model}, messages={messages}, temperature={temperature}, stream={stream})', { model: this.model, messages: messages.length, temperature, stream: !!options.onToken });
        try {
            // Streaming path — emit token deltas to `onToken` as the model
            // generates, then await the assembled + Zod-validated output. An
            // error part or an early finish ends the stream with a failure.
            if (options.onToken) {
                const result = await streamText({
                    model: this.buildModel(),
                    instructions: options.systemPrompt,
                    messages,
                    output,
                    temperature,
                    seed,
                    maxRetries,
                    abortSignal: options.signal,
                    ...aiTelemetry('ollama.generateStructuredData', options.telemetry),
                });
                for await (const chunk of readTextParts(result.fullStream, this.call(options))) {
                    if (isFailure(chunk))
                        return this.logged('generateStructuredData', chunk);
                    options.onToken(chunk);
                }
                return await result.output;
            }
            // Non-streaming path — single round-trip, full structured output
            // arrives in `result.output`.
            const result = await generateText({
                model: this.buildModel(),
                instructions: options.systemPrompt,
                messages,
                output,
                temperature,
                seed,
                maxRetries,
                abortSignal: options.signal,
                ...aiTelemetry('ollama.generateStructuredData', options.telemetry),
            });
            return this.logged('generateStructuredData', finishFailure(result.finishReason, this.call(options)) ?? result.output);
        }
        catch (error) {
            return this.logged('generateStructuredData', providerFailure(error, this.call(options)));
        }
    }
    /**
     * Plain-text multi-turn generation. Sends the full conversation history to
     * the model and returns its natural-language reply *without* forcing a JSON
     * schema — unlike {@link generateStructuredDataFromMessages}, this preserves
     * the model's own voice and formatting. The anti-leak / role system prompt is
     * threaded via `options.systemPrompt`.
     */
    async generateConversation(messages, options = {}) {
        const { temperature, seed } = this.sampling(options);
        const maxRetries = options.maxRetries ?? this.defaultMaxRetries;
        debugService.debug('[Ollama] generateConversation (model={model}, messages={messages}, temperature={temperature})', { model: this.model, messages: messages.length, temperature });
        try {
            const result = await generateText({
                model: this.buildModel(),
                instructions: options.systemPrompt,
                messages,
                temperature,
                seed,
                maxRetries,
                abortSignal: options.signal,
                ...aiTelemetry('ollama.generateConversation', options.telemetry),
            });
            return this.logged('generateConversation', finishFailure(result.finishReason, this.call(options)) ?? result.text);
        }
        catch (error) {
            return this.logged('generateConversation', providerFailure(error, this.call(options)));
        }
    }
    /**
     * Streaming variant of {@link generateConversation}. Yields each text delta as
     * the model emits it (for a typing-indicator UX) and invokes the optional
     * lifecycle callbacks. The abort signal cancels both the stream and the
     * upstream Ollama generation. When the stream fails or stops early, its last
     * item is the `ProviderFailure` (an abort is `Cancelled`).
     */
    async *streamConversation(messages, options = {}) {
        const { temperature, seed } = this.sampling(options);
        const maxRetries = options.maxRetries ?? this.defaultMaxRetries;
        debugService.debug('[Ollama] streamConversation (model={model}, messages={messages}, temperature={temperature})', {
            model: this.model,
            messages: messages.length,
            temperature,
        });
        const call = this.call(options);
        options.onStart?.();
        let chunks;
        try {
            const result = await streamText({
                model: this.buildModel(),
                instructions: options.systemPrompt,
                messages,
                temperature,
                seed,
                maxRetries,
                abortSignal: options.signal,
                ...aiTelemetry('ollama.streamConversation', options.telemetry),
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
}
//# sourceMappingURL=ollama-service.js.map