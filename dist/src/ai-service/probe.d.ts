import type { LLMProviderConfig } from './factory.js';
import type { LLMProviderName } from './provider-names.js';
import { ProviderUnavailable } from '../failures.js';
/** How long the probe waits for a server that does not answer, in milliseconds. */
export declare const DEFAULT_PROBE_TIMEOUT_MS = 2000;
export type ProbeOptions = Pick<LLMProviderConfig, 'provider' | 'model' | 'baseURL' | 'apiKey'> & {
    /** Give up on a server that has not answered after this many milliseconds. Default 2000. */
    readonly timeoutMs?: number;
    /** The HTTP client. Tests pass a stub; defaults to the global `fetch`. */
    readonly fetch?: typeof fetch;
};
/** The provider and model `createLLMProvider` would use with the same config, known to be usable. */
export type ReadyProvider = {
    readonly provider: LLMProviderName;
    readonly model: string;
};
/**
 * Check that the provider `createLLMProvider(options)` would build can be called. It resolves the
 * provider and model exactly as `createLLMProvider` does (explicit option, then `LLM_PROVIDER` /
 * `LLM_MODEL`, then the default).
 *
 * - **Ollama:** the server answers `GET /api/tags` and lists the model (`name` and `name:latest`
 *   count as the same model).
 * - **OpenAI with `baseURL`** (an OpenAI-compatible server): it answers `GET <baseURL>/models`.
 * - **A cloud provider:** its API key is set (`apiKey`, or the provider's key variable). The key
 *   is not sent anywhere, so a wrong key still passes.
 *
 * It never throws: an unusable provider is the returned `ProviderUnavailable` failure.
 *
 * @example
 * ```ts
 * const ready = await probeLLMProvider();
 * if (ProviderUnavailable.is(ready)) return showSetupScreen(ready.data.problem);
 * const llm = createLLMProvider(ready);
 * ```
 */
export declare function probeLLMProvider(options?: ProbeOptions): Promise<ReadyProvider | ProviderUnavailable>;
//# sourceMappingURL=probe.d.ts.map