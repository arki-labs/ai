/**
 * Provider Router for LLM Services
 *
 * Implements weighted round-robin rotation and automatic failover
 * between multiple LLM providers.
 */
import type { LanguageModel } from 'ai';
import type { ProviderFailure } from '../failures.js';
import type { GenerateOptions, LLMProvider, Message, ProviderConfig, ProviderHealth, ProviderResult, StreamOptions } from './types.js';
import { AllProvidersFailed, NoProviderConfigured } from '../failures.js';
/** What a router call returns when it does not succeed: one provider's final failure, or every provider's. */
export type ProviderRouterFailure = ProviderFailure | AllProvidersFailed;
/** Stream options for the router: `onError` gets the failure that ends the router's stream, never one it recovered from. */
export type ProviderRouterStreamOptions = Omit<StreamOptions, 'onError'> & {
    onError?: (failure: ProviderRouterFailure) => void;
};
/**
 * Result from resolving a LanguageModel via the router.
 */
export type ResolvedLanguageModel = {
    /** The AI SDK LanguageModel ready for use with streamText/generateText */
    model: LanguageModel;
    /** The provider that was selected */
    providerName: ProviderConfig['name'];
};
/**
 * Configuration for the ProviderRouter
 */
export type ProviderRouterConfig = {
    /** List of provider configurations */
    providers: ProviderConfig[];
    /** Maximum consecutive failures before marking provider as unhealthy */
    maxConsecutiveFailures?: number;
    /** Time in ms to wait before retrying an unhealthy provider */
    healthCheckIntervalMs?: number;
    /** Default temperature for all providers */
    defaultTemperature?: number;
};
/**
 * Provider Router
 *
 * Manages multiple LLM providers with:
 * - Weighted round-robin selection
 * - Failover to the next provider on an outage (`RateLimited`, `ProviderFailed`, `ProviderUnauthorized`)
 * - Health tracking and recovery
 *
 * Build it with `createProviderRouter` (or `ProviderRouter.create`): a config with no usable
 * provider returns `NoProviderConfigured` there, at boot, instead of a router that fails every call.
 * Every call returns its failure; nothing is thrown.
 */
export declare class ProviderRouter {
    private readonly providers;
    private readonly configs;
    private readonly healthStatus;
    /** The failure that last counted against each provider, for `AllProvidersFailed`. */
    private readonly lastFailures;
    private readonly maxConsecutiveFailures;
    private readonly healthCheckIntervalMs;
    private currentIndex;
    private totalWeight;
    /** Private: `create` checks that at least one provider can run. */
    private constructor();
    /**
     * Build a router, or return `NoProviderConfigured` when no provider is enabled with an API key.
     * This is a configuration fault: check it at boot.
     */
    static create(config: ProviderRouterConfig): ProviderRouter | NoProviderConfigured;
    /**
     * Create a provider instance based on config
     */
    private createProvider;
    /**
     * Get all healthy provider configs that are currently available.
     */
    private getHealthyConfigs;
    /**
     * Select the next config using weighted round-robin.
     */
    private selectNextWeightedConfig;
    /**
     * The providers one fallback call tries, each once: the healthy ones (the first picked by
     * weighted round-robin, the rest in config order), then the tripped ones whose health check
     * interval has passed (a half-open retry: one more outage trips them again).
     */
    private attemptOrder;
    /**
     * `AllProvidersFailed` for the providers this call tried, plus every provider it skipped because
     * it is tripped (with the failure that tripped it). `retryAfterMs` is the shortest Retry-After.
     */
    private allFailed;
    /**
     * Get the next healthy provider using weighted round-robin
     */
    getNextProvider(): LLMProvider | null;
    /**
     * Try to recover an unhealthy provider after the health check interval
     */
    private tryRecoverProvider;
    /**
     * Report a failure for a provider, for calls made outside the router (for example `streamText`
     * on the model from `toLanguageModel`). Pass the `ProviderFailure` or the raw error the AI SDK
     * gave you: it is mapped through the same boundary as the router's own calls. Only an outage
     * (`RateLimited`, `ProviderFailed`, `ProviderUnauthorized`) counts against the provider's
     * health; a cancel or a bug does not.
     */
    reportFailure(providerName: string, error: unknown): void;
    /** Count one outage against a provider; it is tripped after `maxConsecutiveFailures` in a row. */
    private recordOutage;
    /**
     * Report a success for a provider
     */
    reportSuccess(providerName: string): void;
    /**
     * Run `operation` on one provider after another until one succeeds. Only an outage
     * (`RateLimited`, `ProviderFailed`, `ProviderUnauthorized`) moves on to the next provider and
     * counts against the provider's health. `Cancelled`, `UnexpectedDefect` (an unknown throw from
     * `operation`) and a refused, cut-off or unusable answer are returned at once. When every
     * provider failed or is tripped, returns `AllProvidersFailed` with each provider's failure code.
     */
    executeWithFallback<T>(operation: (provider: LLMProvider) => Promise<T | ProviderFailure>): Promise<ProviderResult<T> | ProviderRouterFailure>;
    /**
     * Stream from one provider after another. A provider is replaced only when it fails with an
     * outage BEFORE its first chunk; after the first chunk its failure is final (the stream ends with
     * it), so the caller never reads the same text twice. Like `executeWithFallback`, `Cancelled`,
     * `UnexpectedDefect` and refusals end the stream at once, and the last item is
     * `AllProvidersFailed` when every provider failed or is tripped.
     */
    streamWithFallback(operation: (provider: LLMProvider) => AsyncGenerator<string | ProviderFailure, void, unknown>): AsyncGenerator<string | ProviderRouterFailure, void, unknown>;
    /**
     * Convenience method: Generate text with automatic failover
     */
    generateText(prompt: string, options?: GenerateOptions): Promise<ProviderResult<string> | ProviderRouterFailure>;
    /**
     * Convenience method: Generate conversation with automatic failover
     */
    generateConversation(messages: Message[], options?: GenerateOptions): Promise<ProviderResult<string> | ProviderRouterFailure>;
    /**
     * Convenience method: Stream text with automatic failover
     */
    streamText(prompt: string, options?: ProviderRouterStreamOptions): AsyncGenerator<string | ProviderRouterFailure, void, unknown>;
    /**
     * Convenience method: Stream conversation with automatic failover
     */
    streamConversation(messages: Message[], options?: ProviderRouterStreamOptions): AsyncGenerator<string | ProviderRouterFailure, void, unknown>;
    /**
     * Get current health status of all providers
     */
    getHealthStatus(): Map<string, ProviderHealth>;
    /**
     * Get list of available provider names
     */
    getAvailableProviders(): string[];
    /**
     * Get list of healthy provider names
     */
    getHealthyProviderNames(): string[];
    /**
     * Reset health status for a specific provider
     */
    resetProviderHealth(providerName: string): void;
    /**
     * Reset health status for all providers
     */
    resetAllHealth(): void;
    /**
     * Resolve the next healthy provider as an AI SDK LanguageModel.
     *
     * This bridges the ProviderRouter's health-aware selection with the
     * Vercel AI SDK's `streamText()` / `generateText()` functions, which
     * require a `LanguageModel` instance.
     *
     * @returns The resolved model and provider name for health reporting, or `AllProvidersFailed`
     *   when every provider is tripped (with the failure that tripped each)
     *
     * @example
     * ```ts
     * const router = createProviderRouter({ providers: [...] });
     * if (isFailure(router)) throw router; // NoProviderConfigured: a boot-time configuration fault
     * const resolved = router.toLanguageModel();
     * if (isFailure(resolved)) return resolved;
     *
     * const result = streamText({
     *   model: resolved.model,
     *   messages,
     *   onEnd: () => router.reportSuccess(resolved.providerName),
     *   onError: ({ error }) => router.reportFailure(resolved.providerName, error),
     * });
     * ```
     */
    toLanguageModel(): ResolvedLanguageModel | AllProvidersFailed;
}
/**
 * Build a ProviderRouter, or return `NoProviderConfigured` when no listed provider is enabled
 * with an API key. Check the result at boot.
 */
export declare function createProviderRouter(config: ProviderRouterConfig): ProviderRouter | NoProviderConfigured;
/**
 * Create a ProviderRouter with default free-tier providers
 *
 * Automatically enables providers that have API keys configured. Returns `NoProviderConfigured`
 * when none of them has a key.
 */
export declare function createDefaultProviderRouter(options?: {
    defaultTemperature?: number;
}): ProviderRouter | NoProviderConfigured;
//# sourceMappingURL=provider-router.d.ts.map