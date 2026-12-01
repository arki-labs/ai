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
import type { ModelMessage } from 'ai';
import type { SchemaOutput, StandardSchemaV1 } from '@arki/schema';
import type { ProviderFailure } from '../failures.js';
import type { GenerateOptions } from './types.js';
type ChatMessage = ModelMessage;
export type OllamaServiceConfig = {
    /** Disable extended reasoning for latency-sensitive structured extraction. */
    think?: boolean;
    /** Model tag, e.g. `gemma4`, `qwen3.6`, `llama3.2-vision:11b`. */
    model?: string;
    /**
     * Base URL of the Ollama daemon. Defaults to `OLLAMA_HOST` env, then
     * `OLLAMA_BASE_URL` env (with `/v1` suffix stripped if present), then
     * `http://localhost:11434`.
     */
    host?: string;
    /** Default sampling temperature (0–2). */
    temperature?: number;
    /** Per-call retry budget. Local models rarely need >1 retry. */
    maxRetries?: number;
    /**
     * How long the daemon should keep the model resident in memory
     * after a call completes. Forwarded as `keep_alive` to the Ollama
     * provider's `chat` settings.
     *
     * Format accepts duration strings like `'5m'`, `'20m'`, `'1h'`,
     * or `0` to unload immediately. Defaults to Ollama's built-in
     * 5-minute idle unload.
     *
     * Why a caller might set this: pipelines that issue many vision
     * calls back-to-back pay a 10-20s reload cost every time the model
     * unloads between calls. A longer keep-alive amortizes that cost.
     */
    keepAlive?: string | number;
    /**
     * Run every call at temperature 0 with this seed, overriding any per-call temperature, so the
     * same input gets the same answer. Defaults to `AI_DETERMINISTIC_SEED`; meant for tests.
     */
    deterministicSeed?: number;
};
export type OllamaGenerationOptions = Pick<GenerateOptions, 'telemetry'> & {
    temperature?: number;
    maxRetries?: number;
    systemPrompt?: string;
    /**
     * Per-token streaming callback. When provided, the service uses
     * `streamText` so each delta token (the raw text the model emits
     * mid-generation) is forwarded to this callback. The structured
     * output is still parsed + Zod-validated at the end of the stream,
     * so the caller gets the same `T` return value as the non-streaming
     * path — `onToken` is purely a side-channel for observability
     * (debug panes, smoke tests, log files, …).
     *
     * NB: with constrained decoding, partial output is always a valid
     * JSON prefix — useful when you want to render structured output
     * progressively. For *parsed* partial objects (DeepPartial<T> as
     * the model fills fields in), expose `partialOutputStream` from the
     * underlying `streamText` result instead.
     */
    onToken?: (chunk: string) => void;
    /**
     * Abort signal forwarded to the AI SDK (`abortSignal`). When the
     * signal aborts, the streaming/non-streaming request is cancelled
     * AND the upstream Ollama daemon stops generating — without this,
     * a cockatiel timeout would hand control back to the caller while
     * the model kept burning cycles on a now-orphaned response.
     */
    signal?: AbortSignal;
};
/**
 * Streaming options for {@link OllamaService.streamConversation}. Extends the
 * base generation options with lifecycle callbacks that mirror
 * `OpenAIService`'s stream surface, so the three providers stay interchangeable
 * for streaming callers (e.g. a chat copilot endpoint).
 */
export type OllamaStreamOptions = OllamaGenerationOptions & {
    onStart?: () => void;
    onComplete?: (text: string) => void;
    /** Called with the failure that ends the stream, just before the stream yields it. */
    onError?: (failure: ProviderFailure) => void;
};
/**
 * Local-first LLM service. Mirrors `OpenAIService` / `AnthropicService`
 * for the `generateStructured*` methods — drop-in compatible for callers
 * typed against the `DiscoveryLlmAdapter` boundary.
 */
export declare class OllamaService {
    readonly name = "ollama";
    private readonly provider;
    private readonly model;
    private readonly defaultTemperature;
    private readonly deterministicSeed;
    private readonly defaultMaxRetries;
    private readonly keepAlive;
    private readonly think;
    constructor(config?: OllamaServiceConfig);
    /** The sampling settings of one call: the asked temperature, or temperature 0 + the seed in deterministic mode. */
    private sampling;
    /** The names and signal of one call, for the failure boundary. */
    private call;
    /** Log a failed call at DEBUG; the result passes through unchanged. */
    private logged;
    /**
     * Build the ai-sdk-ollama LanguageModel for this call. Threads
     * `keep_alive` into the chat settings so the daemon doesn't unload
     * the model between calls (default Ollama unload is 5 min idle).
     */
    private buildModel;
    /**
     * Single-prompt structured generation. Convenience wrapper around
     * {@link generateStructuredDataFromMessages}.
     */
    generateStructuredData<S extends StandardSchemaV1>(prompt: string, schema: S, options?: OllamaGenerationOptions): Promise<SchemaOutput<S> | ProviderFailure>;
    /**
     * Multi-message structured generation. Uses AI SDK v6's
     * `generateText({ output: Output.object({ schema }) })` — the
     * stable replacement for the deprecated `generateObject`. Cascade
     * JSON repair is auto-applied by `ai-sdk-ollama`'s enhanced
     * functions (`enableTextRepair: true` by default).
     */
    generateStructuredDataFromMessages<S extends StandardSchemaV1>(messages: ChatMessage[], schema: S, options?: OllamaGenerationOptions): Promise<SchemaOutput<S> | ProviderFailure>;
    /**
     * Plain-text multi-turn generation. Sends the full conversation history to
     * the model and returns its natural-language reply *without* forcing a JSON
     * schema — unlike {@link generateStructuredDataFromMessages}, this preserves
     * the model's own voice and formatting. The anti-leak / role system prompt is
     * threaded via `options.systemPrompt`.
     */
    generateConversation(messages: ChatMessage[], options?: OllamaGenerationOptions): Promise<string | ProviderFailure>;
    /**
     * Streaming variant of {@link generateConversation}. Yields each text delta as
     * the model emits it (for a typing-indicator UX) and invokes the optional
     * lifecycle callbacks. The abort signal cancels both the stream and the
     * upstream Ollama generation. When the stream fails or stops early, its last
     * item is the `ProviderFailure` (an abort is `Cancelled`).
     */
    streamConversation(messages: ChatMessage[], options?: OllamaStreamOptions): AsyncGenerator<string | ProviderFailure, void, unknown>;
}
export {};
//# sourceMappingURL=ollama-service.d.ts.map