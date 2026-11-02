/**
 * LLM Provider Factory
 *
 * Returns a `StructuredLLMProvider` wired to the configured backend.
 * Provider selection is driven by the `LLM_PROVIDER` environment variable
 * (default: "ollama"). Per-call model and temperature overrides are accepted
 * via the `config` parameter.
 *
 * Usage:
 *   const llm = createLLMProvider({ model: 'gpt-4o-mini', temperature: 0.3 });
 *   const result = await llm.generateStructuredData(prompt, schema);
 *
 * To switch providers at runtime, set:
 *   LLM_PROVIDER=anthropic   LLM_MODEL=claude-sonnet-5-5
 *   LLM_PROVIDER=groq         LLM_MODEL=openai/gpt-oss-20b
 *   LLM_PROVIDER=google       LLM_MODEL=gemini-2.0-flash
 *   LLM_PROVIDER=mistral      LLM_MODEL=mistral-small-latest
 */
import type { LanguageModel } from 'ai';
import type { LLMProviderName } from './provider-names.js';
import type { LLMProviderWithUsage } from './types.js';
/** Default Claude model when `LLM_PROVIDER=anthropic` and no `LLM_MODEL` is set. */
export declare const DEFAULT_ANTHROPIC_MODEL = "claude-sonnet-5-5";
export type LLMProviderConfig = {
    /** Explicit provider override for a capability. */
    provider?: LLMProviderName;
    /** Endpoint override: native Ollama or OpenAI-compatible chat completions. */
    baseURL?: string;
    /** Credential for the endpoint override; otherwise uses OPENAI_API_KEY. */
    apiKey?: string;
    /** Override the default model for the active provider. */
    model?: string;
    /** Default temperature for all calls (0–1). */
    temperature?: number;
    /** Maximum retries on transient failures. */
    maxRetries?: number;
    /**
     * Run every call at temperature 0 with this seed, overriding any per-call temperature, so the
     * same input gets the same answer (as far as the provider honours a seed; Ollama does).
     * Defaults to `AI_DETERMINISTIC_SEED`; meant for tests on a real local model.
     */
    deterministicSeed?: number;
};
/**
 * The model id `createLLMProvider` uses for this config: the explicit `model`,
 * else `LLM_MODEL`, else the provider default. Use it to record which model
 * produced an output.
 */
export declare function resolveLlmModel(config?: Pick<LLMProviderConfig, 'provider' | 'model'>): string;
/** The provider `createLLMProvider` uses for this config: the explicit `provider`, else `LLM_PROVIDER`, else Ollama. */
export declare function resolveLlmProvider(config?: Pick<LLMProviderConfig, 'provider'>): LLMProviderName;
/** The native Ollama address for this config: `baseURL`, else `OLLAMA_BASE_URL`, without a trailing `/v1`. */
export declare function resolveOllamaBaseUrl(config?: Pick<LLMProviderConfig, 'baseURL'>): string;
/**
 * Create a provider-agnostic `LLMProviderWithUsage` (a `StructuredLLMProvider` that also reports
 * token usage) from environment config.
 *
 * Reads `LLM_PROVIDER` (default "ollama", local first) and `LLM_MODEL` (optional) from the
 * environment, then accepts per-call overrides via `config`.
 */
export declare function createLLMProvider(config?: LLMProviderConfig): LLMProviderWithUsage;
/** What the adapter needs besides the model: names for results and spans, and call defaults. */
type AdapterSettings = {
    readonly provider: string;
    readonly model: string;
    readonly temperature: number;
    readonly maxRetries: number;
    readonly deterministicSeed: number | undefined;
};
/**
 * Wrap any AI SDK `LanguageModel` as an `LLMProviderWithUsage`. `createLLMProvider` uses it for
 * real providers and `@arki/ai/testing` for its fake, so both run the same schema check.
 * Internal: not exported from the package root.
 */
export declare function adaptLanguageModel(languageModel: LanguageModel | ((signal?: AbortSignal) => LanguageModel), settings: AdapterSettings): LLMProviderWithUsage;
export {};
//# sourceMappingURL=factory.d.ts.map