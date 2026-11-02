/**
 * The providers `createLLMProvider` can build, written once. `LLM_PROVIDER`, the provider
 * config and the `ProviderUnavailable` failure all read this list. It imports nothing, so a
 * failure schema can use it without loading the environment.
 */
export declare const LLM_PROVIDERS: readonly ['ollama', 'openai', 'anthropic', 'groq', 'google', 'mistral'];
/** One of {@link LLM_PROVIDERS}. */
export type LLMProviderName = (typeof LLM_PROVIDERS)[number];
//# sourceMappingURL=provider-names.d.ts.map