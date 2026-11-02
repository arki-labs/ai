/**
 * Dot units: `vectorIndex(...)` (the app's vector index) and `llm(...)` (the app's
 * text-generation provider, checked at boot).
 *
 * `vectorIndex(...)` — the app's vector index as a Dot unit, sized by an embedding space.
 * The embedder itself comes from `embeddings()` in `@arki/embeddings/dot`.
 *
 * Resolved ONCE at boot from the thunks (no module-level cache): the index is Qdrant or the
 * in-memory mock (`createVectorIndex`), sized by `space`. With no space (no embedding provider
 * configured) the app still boots: `vectorIndex.provider` is `null`, so features degrade instead
 * of failing the boot. Tests inject `provider` and never touch env.
 */
import type { Embedder, EmbeddingSpace } from '@arki/embeddings';
import type { LLMProviderConfig } from '../ai-service/factory.js';
import type { ProbeOptions } from '../ai-service/probe.js';
import type { LLMProviderWithUsage } from '../ai-service/types.js';
import type { VectorSearchProvider } from '../types.js';
export type VectorIndexPluginOptions<P extends Record<string, unknown>> = {
    /** Collection holding every point of this app. */
    readonly collection: string;
    /** Payload fields filtered on (each gets a keyword index). */
    readonly payloadIndexes: readonly (keyof P & string)[];
    /**
     * The embedding space every point is in, or an `Embedder` whose `space` is read; `null` = no
     * embedding provider configured (the index provider is `null`). A function is called once, at boot.
     */
    readonly space: EmbeddingSpace | Pick<Embedder, 'space'> | null | (() => EmbeddingSpace | Pick<Embedder, 'space'> | null);
    /** Where to read `QDRANT_*` and `VECTOR_BACKEND`. Defaults to `process.env`. */
    readonly env?: () => NodeJS.ProcessEnv;
    /** Use this provider instead of building one; treated as not durable unless `durable: true`. */
    readonly provider?: VectorSearchProvider<P>;
    readonly durable?: boolean;
};
/**
 * Publish `vectorIndex`, sized by `space`. It no longer publishes `embedder`: mount `embeddings()`
 * from `@arki/embeddings/dot` for that.
 *
 * @example
 * ```ts
 * defineApp('reader').infra(
 *   vectorIndex<VectorPayload>({ collection: 'reader_embeddings', payloadIndexes: ['userId', 'kind'], space: () => embedder.space }),
 * );
 * ```
 */
export declare function vectorIndex<P extends Record<string, unknown>>(options: VectorIndexPluginOptions<P>): Omit<import("@arki/dot/unit").Unit<import("@arki/dot/unit").WireNeeds<import("@arki/dot/unit").EmptyShape>, import("@arki/dot/unit").ProvidedValues<{
    vectorIndex: import("@arki/failure").Failure<"env.invalid_environment", {
        report: string;
    }> | import("../index.js").VectorIndex<P> | {
        provider: null;
        durable: false;
    };
}>, import("@arki/dot/unit").EmptyShape, "vectorIndex", import("@arki/dot/unit").EmptyOwnership, import("@arki/dot/unit").EmptyPhases>, "factories" | "hooks" | "logging"> & import("@arki/dot/unit").LoggingSlot<import("@arki/dot/unit").DotLoggingHandle<undefined>> & import("@arki/dot/unit").FactoryContract<import("@arki/dot/unit").ProvidedValues<{
    vectorIndex: import("@arki/failure").Failure<"env.invalid_environment", {
        report: string;
    }> | import("../index.js").VectorIndex<P> | {
        provider: null;
        durable: false;
    };
}>> & {
    readonly factories: {
        readonly vectorIndex: (ctx: never) => import("@arki/failure").Failure<"env.invalid_environment", {
            report: string;
        }> | import("../index.js").VectorIndex<P> | {
            provider: null;
            durable: false;
        };
    };
    readonly hooks: import("@arki/dot/unit").PhaseHooks<never, {
        readonly configure: undefined;
        readonly start: undefined;
        readonly stop: undefined;
        readonly dispose: undefined;
    }, import("@arki/dot/unit").DotConfigureContext> & import("@arki/dot/unit").BootSlot<import("@arki/dot/unit").CtxOf<import("@arki/dot/unit").EmptyShape> & import("@arki/dot/unit").ProvidedValues<{
        vectorIndex: import("@arki/failure").Failure<"env.invalid_environment", {
            report: string;
        }> | import("../index.js").VectorIndex<P> | {
            provider: null;
            durable: false;
        };
    }> & import("@arki/dot/unit").KernelCtx, undefined>;
} & import("@arki/dot/unit").InfraRole;
export type LlmPluginOptions = LLMProviderConfig & {
    /**
     * Run `probeLLMProvider` at boot (default `true`). An unusable provider then fails boot with
     * the returned `ProviderUnavailable` failure, which `dot doctor --json` reports. Pass `false`
     * for an app that must boot without a model (it can call `probeLLMProvider` itself later).
     */
    readonly probe?: boolean;
    /** How long the boot probe waits for a server, in milliseconds. Default 2000. */
    readonly probeTimeoutMs?: number;
    /** The HTTP client the probe uses. Tests pass a stub. */
    readonly fetch?: ProbeOptions['fetch'];
    /** Publish this provider instead of building one, unprobed. Tests pass `createFakeLLMProvider(...)`. */
    readonly instance?: LLMProviderWithUsage;
};
/**
 * Publish `llm`: the app's model provider, built once at boot by `createLLMProvider`. `dot
 * explain` lists it; with `probe` (the default) boot checks the provider first, so `dot doctor`
 * reports a stopped Ollama, a missing model or a missing key as `ai.provider_unavailable`.
 *
 * Pass a function to read config at boot instead of at module load.
 *
 * @example
 * ```ts
 * defineApp('studio').infra(llm(() => ({ provider: env.LLM_PROVIDER, model: env.LLM_MODEL })));
 * // in a feature: services.llm.generateStructuredResult(prompt, schema)
 * ```
 */
export declare function llm(options?: LlmPluginOptions | (() => LlmPluginOptions)): Omit<import("@arki/dot/unit").Unit<import("@arki/dot/unit").WireNeeds<import("@arki/dot/unit").EmptyShape>, import("@arki/dot/unit").ProvidedValues<{
    llm: Promise<import("@arki/failure").Failure<"ai.provider_unavailable", {
        provider: "anthropic" | "google" | "groq" | "mistral" | "ollama" | "openai";
        model: string;
        problem: "missing_key" | "model_missing" | "unreachable";
    }> | LLMProviderWithUsage>;
}>, import("@arki/dot/unit").EmptyShape, "llm", import("@arki/dot/unit").EmptyOwnership, import("@arki/dot/unit").EmptyPhases>, "factories" | "hooks" | "logging"> & import("@arki/dot/unit").LoggingSlot<import("@arki/dot/unit").DotLoggingHandle<undefined>> & import("@arki/dot/unit").FactoryContract<import("@arki/dot/unit").ProvidedValues<{
    llm: Promise<import("@arki/failure").Failure<"ai.provider_unavailable", {
        provider: "anthropic" | "google" | "groq" | "mistral" | "ollama" | "openai";
        model: string;
        problem: "missing_key" | "model_missing" | "unreachable";
    }> | LLMProviderWithUsage>;
}>> & {
    readonly factories: {
        readonly llm: (ctx: never) => Promise<import("@arki/failure").Failure<"ai.provider_unavailable", {
            provider: "anthropic" | "google" | "groq" | "mistral" | "ollama" | "openai";
            model: string;
            problem: "missing_key" | "model_missing" | "unreachable";
        }> | LLMProviderWithUsage>;
    };
    readonly hooks: import("@arki/dot/unit").PhaseHooks<never, {
        readonly configure: undefined;
        readonly start: undefined;
        readonly stop: undefined;
        readonly dispose: undefined;
    }, import("@arki/dot/unit").DotConfigureContext> & import("@arki/dot/unit").BootSlot<import("@arki/dot/unit").CtxOf<import("@arki/dot/unit").EmptyShape> & import("@arki/dot/unit").ProvidedValues<{
        llm: Promise<import("@arki/failure").Failure<"ai.provider_unavailable", {
            provider: "anthropic" | "google" | "groq" | "mistral" | "ollama" | "openai";
            model: string;
            problem: "missing_key" | "model_missing" | "unreachable";
        }> | LLMProviderWithUsage>;
    }> & import("@arki/dot/unit").KernelCtx, undefined>;
} & import("@arki/dot/unit").InfraRole;
//# sourceMappingURL=index.d.ts.map