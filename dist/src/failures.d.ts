/** The local rate limiter has no free slot, or the provider answered 429. `retryAfterMs` is set
 * when the limiter or the provider's `Retry-After` header said how long to wait.
 * @fix Wait retryAfterMs milliseconds (when set), then try again.
 * @verify bun run test -- src/utils/rate-limiter.test.ts src/ai-service/provider-failure.test.ts
 */
export declare const RateLimited: import("@arki/failure").FailureDefinition<"ai.rate_limited", import("@standard-schema/spec").StandardSchemaV1<{
    retryAfterMs?: number | undefined;
}, {
    retryAfterMs?: number | undefined;
}>>;
export type RateLimited = ReturnType<typeof RateLimited>;
/** The operation's estimated cost would take the user over the limit of one budget period.
 * @fix Wait for the budget period to reset, or raise its limit.
 * @verify bun run test -- src/utils/rate-limiter.test.ts src/cost/budget-manager.test.ts
 */
export declare const BudgetExceeded: import("@arki/failure").FailureDefinition<"ai.budget_exceeded", import("@standard-schema/spec").StandardSchemaV1<{
    period: string;
    currentSpendUsd: number;
    remainingUsd: number;
}, {
    period: string;
    currentSpendUsd: number;
    remainingUsd: number;
}>>;
export type BudgetExceeded = ReturnType<typeof BudgetExceeded>;
/**
 * Why `probeLLMProvider` found a provider unusable: the server did not answer, the model is not
 * installed, or the provider's API key is not set.
 */
export declare const PROVIDER_PROBLEMS: readonly ['unreachable', 'model_missing', 'missing_key'];
/** The configured model provider cannot be used right now. `probeLLMProvider` returns it instead of throwing.
 * @fix For Ollama, start it (`ollama serve`) and pull the model (`ollama pull <model>`). For a cloud provider, set its API key.
 * @verify bun run test -- src/ai-service/probe.test.ts src/dot/index.test.ts
 */
export declare const ProviderUnavailable: import("@arki/failure").FailureDefinition<"ai.provider_unavailable", import("@standard-schema/spec").StandardSchemaV1<{
    provider: "anthropic" | "google" | "groq" | "mistral" | "ollama" | "openai";
    model: string;
    problem: "missing_key" | "model_missing" | "unreachable";
}, {
    provider: "anthropic" | "google" | "groq" | "mistral" | "ollama" | "openai";
    model: string;
    problem: "missing_key" | "model_missing" | "unreachable";
}>>;
export type ProviderUnavailable = ReturnType<typeof ProviderUnavailable>;
/**
 * Why a cost circuit breaker refused a call: it was already `open`, or this call's estimated cost
 * would take it over its cost threshold (`cost_threshold`, which also opens it).
 */
export declare const CIRCUIT_OPEN_REASONS: readonly ['open', 'cost_threshold'];
/** The cost circuit breaker refused the call; the operation did not run. `retryAfterMs` says when it half-opens.
 * @fix Wait retryAfterMs milliseconds and try again, or raise costThresholdUsd if the threshold is too low.
 * @verify bun run test -- src/cost/circuit-breaker.test.ts
 */
export declare const CircuitOpen: import("@arki/failure").FailureDefinition<"ai.circuit_open", import("@standard-schema/spec").StandardSchemaV1<{
    reason: "cost_threshold" | "open";
    retryAfterMs: number;
    cumulativeCostUsd: number;
    costThresholdUsd: number;
}, {
    reason: "cost_threshold" | "open";
    retryAfterMs: number;
    cumulativeCostUsd: number;
    costThresholdUsd: number;
}>>;
export type CircuitOpen = ReturnType<typeof CircuitOpen>;
/** A search asked for `keyword` mode, but the `SemanticSearchService` was built with no keyword search provider.
 * @fix Pass a KeywordSearchProvider to the SemanticSearchService constructor, or search in `semantic` mode.
 * @verify bun run test -- src/semantic-search/search-service.test.ts
 */
export declare const KeywordSearchUnavailable: import("@arki/failure").FailureDefinition<"ai.keyword_search_unavailable", undefined>;
export type KeywordSearchUnavailable = ReturnType<typeof KeywordSearchUnavailable>;
/** The provider refused the credentials (401 or 403), or no API key was set for it. This is a configuration
 * fault of this app, not a bad request from its caller, so the status is 500.
 * @fix Set a valid API key for the provider, or pick a provider you have access to.
 * @verify bun run test -- src/ai-service/provider-failure.test.ts
 */
export declare const ProviderUnauthorized: import("@arki/failure").FailureDefinition<"ai.unauthorized", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
    status?: number | undefined;
}, {
    provider: string;
    model: string;
    status?: number | undefined;
}>>;
export type ProviderUnauthorized = ReturnType<typeof ProviderUnauthorized>;
/** The provider's content filter stopped the answer, or the model refused to answer.
 * @fix Change the prompt, or show the user that the request was refused.
 * @verify bun run test -- src/ai-service/provider-failure.test.ts
 */
export declare const ContentFiltered: import("@arki/failure").FailureDefinition<"ai.content_filtered", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
}, {
    provider: string;
    model: string;
}>>;
export type ContentFiltered = ReturnType<typeof ContentFiltered>;
/** The answer stopped early: the output token limit (`length`) or another non-`stop` finish.
 * @fix Raise maxTokens, shorten the prompt, or ask for a shorter answer.
 * @verify bun run test -- src/ai-service/provider-failure.test.ts src/ai-service/factory.test.ts
 */
export declare const IncompleteGeneration: import("@arki/failure").FailureDefinition<"ai.incomplete", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
    finishReason: string;
}, {
    provider: string;
    model: string;
    finishReason: string;
}>>;
export type IncompleteGeneration = ReturnType<typeof IncompleteGeneration>;
/** The model answered, but the answer is not usable: no text, malformed JSON, or JSON the schema rejects.
 * @fix Make the schema simpler, describe the fields in the prompt, or use a stronger model.
 * @verify bun run test -- src/ai-service/provider-failure.test.ts src/ai-service/factory.test.ts
 */
export declare const InvalidOutput: import("@arki/failure").FailureDefinition<"ai.invalid_output", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
    reason: string;
}, {
    provider: string;
    model: string;
    reason: string;
}>>;
export type InvalidOutput = ReturnType<typeof InvalidOutput>;
/** The provider could not answer: a server error, a timeout, a network failure, or a request it rejected.
 * @fix Retry later or fall back to another provider; a 4xx status means the request needs changing.
 * @verify bun run test -- src/ai-service/provider-failure.test.ts
 */
export declare const ProviderFailed: import("@arki/failure").FailureDefinition<"ai.provider_failed", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
    status?: number | undefined;
}, {
    provider: string;
    model: string;
    status?: number | undefined;
}>>;
export type ProviderFailed = ReturnType<typeof ProviderFailed>;
/** The caller aborted the call through its AbortSignal.
 * @fix Nothing to fix: start a new call if the answer is still needed.
 * @verify bun run test -- src/ai-service/provider-failure.test.ts
 */
export declare const Cancelled: import("@arki/failure").FailureDefinition<"ai.cancelled", undefined>;
export type Cancelled = ReturnType<typeof Cancelled>;
/** Every provider of a provider router failed or is tripped. `failures` lists each provider's failure code.
 * `retryAfterMs` is the shortest Retry-After wait among the rate-limited providers, when one said how long.
 * @fix Look at each provider's failure code: wait out rate limits, fix keys, or add a provider.
 * @verify bun run test -- src/ai-service/provider-router.test.ts
 */
export declare const AllProvidersFailed: import("@arki/failure").FailureDefinition<"ai.all_providers_failed", import("@standard-schema/spec").StandardSchemaV1<{
    failures: {
        provider: string;
        code: string;
    }[];
    retryAfterMs?: number | undefined;
}, {
    failures: {
        provider: string;
        code: string;
    }[];
    retryAfterMs?: number | undefined;
}>>;
export type AllProvidersFailed = ReturnType<typeof AllProvidersFailed>;
/** A provider router was built with no provider that can run (none enabled, or none has an API key).
 * @fix Enable a provider and set its API key, or run Ollama locally.
 * @verify bun run test -- src/ai-service/provider-router.test.ts
 */
export declare const NoProviderConfigured: import("@arki/failure").FailureDefinition<"ai.no_provider_configured", undefined>;
export type NoProviderConfigured = ReturnType<typeof NoProviderConfigured>;
/** The connection to an AI endpoint broke before the answer was complete: the request failed, the body
 * stopped mid-read, or a run's event stream ended without a `run:finish` or `run:error`.
 * @fix Retry; if it keeps happening, check the network and the endpoint's logs.
 * @verify bun run test -- src/runtime/sse.test.ts src/react/hooks/hooks.test.ts
 */
export declare const ConnectionLost: import("@arki/failure").FailureDefinition<"ai.connection_lost", undefined>;
export type ConnectionLost = ReturnType<typeof ConnectionLost>;
/** The input sanitizer blocked the prompt (for example a prompt injection attempt), so no request was sent.
 * @fix Show the user that the input was refused, or change the sanitizer's rules if this input is allowed.
 * @verify bun run test -- src/ai-service/openai-service.test.ts
 */
export declare const InputBlocked: import("@arki/failure").FailureDefinition<"ai.input_blocked", import("@standard-schema/spec").StandardSchemaV1<{
    reason: string;
}, {
    reason: string;
}>>;
export type InputBlocked = ReturnType<typeof InputBlocked>;
/** The model answered in the right shape, but the answer is not backed by its source: a summary or
 * passage that is not in the transcript, an unknown reference, a rejected self-review, or an order
 * that drops or repeats an item. `reason` says which check refused it.
 * @fix Retry, use a stronger model, or show the user that no grounded answer was found.
 * @verify bun run test -- src/capabilities/episode-analysis.test.ts src/capabilities/queue.test.ts src/capabilities/ask.test.ts
 */
export declare const UngroundedOutput: import("@arki/failure").FailureDefinition<"ai.ungrounded_output", import("@standard-schema/spec").StandardSchemaV1<{
    reason: string;
}, {
    reason: string;
}>>;
export type UngroundedOutput = ReturnType<typeof UngroundedOutput>;
/** A flow node ran longer than its `timeoutMs`. The node is not retried: it may still be stopping.
 * @fix Raise the node's timeoutMs, or make the node faster.
 * @verify bun run test -- src/orchestration/flow.failures.test.ts
 */
export declare const FlowTimedOut: import("@arki/failure").FailureDefinition<"ai.flow_timed_out", import("@standard-schema/spec").StandardSchemaV1<{
    nodeId: string;
    timeoutMs: number;
}, {
    nodeId: string;
    timeoutMs: number;
}>>;
export type FlowTimedOut = ReturnType<typeof FlowTimedOut>;
/** A flow took more steps than its `maxSteps`, usually a `next` that loops.
 * @fix Make the loop end, or raise maxSteps.
 * @verify bun run test -- src/orchestration/flow.failures.test.ts
 */
export declare const FlowStepLimitReached: import("@arki/failure").FailureDefinition<"ai.flow_step_limit", import("@standard-schema/spec").StandardSchemaV1<{
    nodeId: string;
    maxSteps: number;
}, {
    nodeId: string;
    maxSteps: number;
}>>;
export type FlowStepLimitReached = ReturnType<typeof FlowStepLimitReached>;
/** A flow node still threw after all its attempts. The last error is the `cause`.
 * @fix Read the cause; fix the node or raise its retries.
 * @verify bun run test -- src/orchestration/flow.failures.test.ts
 */
export declare const FlowNodeFailed: import("@arki/failure").FailureDefinition<"ai.flow_node_failed", import("@standard-schema/spec").StandardSchemaV1<{
    nodeId: string;
    attempts: number;
}, {
    nodeId: string;
    attempts: number;
}>>;
export type FlowNodeFailed = ReturnType<typeof FlowNodeFailed>;
/** The vector index, or the database behind it, could not be reached or refused the call. `reason` is the underlying message.
 * @fix Check that the vector store (Qdrant) is up and reachable; the reconciler tries again on its next run.
 * @verify bun run test -- src/vector-search/reconcile.test.ts
 */
export declare const VectorStoreUnavailable: import("@arki/failure").FailureDefinition<"ai.vector_store_unavailable", import("@standard-schema/spec").StandardSchemaV1<{
    operation: string;
    reason: string;
}, {
    operation: string;
    reason: string;
}>>;
export type VectorStoreUnavailable = ReturnType<typeof VectorStoreUnavailable>;
/**
 * Every failure a provider call returns: the refusals above plus `UnexpectedDefect` for a throw
 * this package does not know (a bug, never an expected outcome).
 */
export declare const PROVIDER_FAILURES: readonly [import("@arki/failure").FailureDefinition<"ai.rate_limited", import("@standard-schema/spec").StandardSchemaV1<{
    retryAfterMs?: number | undefined;
}, {
    retryAfterMs?: number | undefined;
}>>, import("@arki/failure").FailureDefinition<"ai.unauthorized", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
    status?: number | undefined;
}, {
    provider: string;
    model: string;
    status?: number | undefined;
}>>, import("@arki/failure").FailureDefinition<"ai.content_filtered", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
}, {
    provider: string;
    model: string;
}>>, import("@arki/failure").FailureDefinition<"ai.incomplete", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
    finishReason: string;
}, {
    provider: string;
    model: string;
    finishReason: string;
}>>, import("@arki/failure").FailureDefinition<"ai.invalid_output", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
    reason: string;
}, {
    provider: string;
    model: string;
    reason: string;
}>>, import("@arki/failure").FailureDefinition<"ai.provider_failed", import("@standard-schema/spec").StandardSchemaV1<{
    provider: string;
    model: string;
    status?: number | undefined;
}, {
    provider: string;
    model: string;
    status?: number | undefined;
}>>, import("@arki/failure").FailureDefinition<"ai.cancelled", undefined>, import("@arki/failure").FailureDefinition<"failure.unexpected_defect", undefined>];
/** One of {@link PROVIDER_FAILURES}. */
export type ProviderFailure = ReturnType<(typeof PROVIDER_FAILURES)[number]>;
/** True when `value` is one of {@link PROVIDER_FAILURES}. */
export declare function isProviderFailure(value: unknown): value is ProviderFailure;
//# sourceMappingURL=failures.d.ts.map