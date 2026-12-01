import { infra } from '@arki/dot/unit';
import { isFailure } from '@arki/failure';
import { createLLMProvider } from '../ai-service/factory.js';
import { probeLLMProvider } from '../ai-service/probe.js';
import { createVectorIndex } from '../vector-search/vector-index.js';
/** `process.env`, or an empty map on runtimes without `process`. */
function processEnv() {
    return typeof process === 'undefined' ? {} : process.env;
}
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
export function vectorIndex(options) {
    const { collection, payloadIndexes, env = processEnv, provider, durable = false } = options;
    return infra({
        name: 'vectorIndex',
        provides: {
            // A bad QDRANT_* value is returned as InvalidEnvironment, which fails the boot.
            // `VectorIndex` is named from its own module so the emitted `.d.ts` does not import the root entry,
            // which re-exports Zod schemas (TYPES_E001).
            vectorIndex: () => {
                const chosen = typeof options.space === 'function' ? options.space() : options.space;
                if (chosen === null)
                    return { provider: null, durable: false };
                if (provider)
                    return { provider, durable };
                const space = 'space' in chosen ? chosen.space : chosen;
                return createVectorIndex(space, { collection, payloadIndexes, env: env() });
            },
        },
    });
}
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
export function llm(options = {}) {
    return infra({
        name: 'llm',
        provides: {
            llm: async () => {
                const config = typeof options === 'function' ? options() : options;
                if (config.instance)
                    return config.instance;
                if (config.probe ?? true) {
                    const ready = await probeLLMProvider({
                        ...config,
                        ...(config.probeTimeoutMs === undefined ? {} : { timeoutMs: config.probeTimeoutMs }),
                    });
                    if (isFailure(ready))
                        return ready;
                }
                return createLLMProvider(config);
            },
        },
    });
}
//# sourceMappingURL=index.js.map