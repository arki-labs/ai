/**
 * Spans for the I/O of `@arki/ai`: the Qdrant calls, transcription, the Mastra tool loop and the
 * reconciler. Only the OpenTelemetry API is used, so without an SDK every call here does nothing.
 * A failure (returned or thrown) records its code in `failure.code`. A throw sets the span status to error.
 * A returned failure sets it only when it is a fault (`isFault`, status 500 or higher): a 4xx such as a
 * rate limit or a refused key is an answer the caller handles, so its status stays unset.
 */
import type { Span } from '@opentelemetry/api';
import type { Failure } from '@arki/failure';
/** The name of the tracer every `@arki/ai` span comes from. */
export declare const AI_TRACER_NAME = "@arki/ai";
/** Mark `span` as failed with `code`: for a throw, which is always an error. */
export declare function failSpan(span: Span, code: string): void;
/** Record a returned `failure` on `span`: always its `failure.code`, error status only for a fault. */
export declare function recordFailure(span: Span, failure: Failure): void;
/**
 * Run `run` inside a span called `name`. A returned failure is recorded with `recordFailure`. A thrown
 * error is recorded on the span and rethrown; its code is the failure's own, or `thrownCode` for a throw
 * that is not a failure (by default `UnexpectedDefect`, a bug).
 */
export declare function observeAi<T>(name: string, run: (span: Span) => Promise<T>, { attributes, thrownCode }?: {
    attributes?: Record<string, string | number | boolean>;
    thrownCode?: string;
}): Promise<T>;
/**
 * Pass the events of `events` through inside a span called `name`. The first failure `failureOf` names
 * for an event is recorded with `recordFailure`; a throw marks the span failed. It ends when the stream
 * ends or the consumer stops reading.
 */
export declare function observeAiStream<E>(name: string, events: AsyncIterable<E>, failureOf: (event: E) => Failure | undefined): AsyncGenerator<E, void, undefined>;
//# sourceMappingURL=observe.d.ts.map