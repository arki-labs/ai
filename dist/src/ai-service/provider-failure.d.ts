/**
 * The one boundary between AI SDK throws and `@arki/ai` failures. Every provider call (the
 * adapter, the provider services, the router, the tool-loop runtimes) maps what the SDK threw or
 * streamed through `providerFailure`, checks the finish reason through `finishFailure`, and reads
 * streams through `streamText` parts with `readTextParts`, so the same SDK error always becomes the
 * same returned failure.
 */
import type { FinishReason, TextStreamPart, ToolSet } from 'ai';
import type { ProviderFailure } from '../failures.js';
/** Which call failed: the names a failure carries, and the caller's signal (an abort is `Cancelled`). */
export type ProviderCall = {
    readonly provider: string;
    readonly model: string;
    readonly signal?: AbortSignal | undefined;
};
/**
 * The wait a 429 asked for, from `retry-after-ms` (milliseconds) or `retry-after` (seconds or an
 * HTTP date). Undefined when neither header is there or readable.
 */
export declare function retryAfterMs(headers: Readonly<Record<string, string>> | undefined, now?: number): number | undefined;
/**
 * Map anything a provider call threw, or an `error` part it streamed, to a returned failure.
 * A rate limit keeps its Retry-After, 401/403 is `ProviderUnauthorized`, a bad answer is
 * `InvalidOutput`, a server or network failure is `ProviderFailed`, an abort is `Cancelled`.
 * Anything else is a bug, returned as `UnexpectedDefect` and logged.
 */
export declare function providerFailure(error: unknown, call: ProviderCall): ProviderFailure;
/**
 * The failure a finish reason means, or undefined for `stop`. `content-filter` is
 * `ContentFiltered`, `error` is `ProviderFailed`, and `length`, `tool-calls` and `other` are
 * `IncompleteGeneration`: the text that came back is not the whole answer.
 */
export declare function finishFailure(finishReason: FinishReason, call: ProviderCall): ProviderFailure | undefined;
/**
 * The text of a `streamText` `fullStream`, chunk by chunk. An `error` part, an `abort` part, a
 * finish other than `stop`, or a stream that ends with no finish yields one failure and ends the
 * stream: a stream that stops early never looks complete.
 */
export declare function readTextParts(parts: AsyncIterable<TextStreamPart<ToolSet>>, call: ProviderCall): AsyncGenerator<string | ProviderFailure, void, unknown>;
//# sourceMappingURL=provider-failure.d.ts.map