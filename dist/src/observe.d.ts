/**
 * Spans for the I/O of `@arki/ai`: the Qdrant calls, transcription, the Mastra tool loop and the
 * reconciler. Only the OpenTelemetry API is used, so without an SDK every call here does nothing.
 * A failure (returned or thrown) sets the span status to error and records its code in `failure.code`.
 */
import type { Span } from '@opentelemetry/api';
/** The name of the tracer every `@arki/ai` span comes from. */
export declare const AI_TRACER_NAME = "@arki/ai";
/** Mark `span` as failed with `code`. */
export declare function failSpan(span: Span, code: string): void;
/**
 * Run `run` inside a span called `name`. A returned failure marks the span failed with its code. A thrown
 * error is recorded on the span and rethrown; its code is the failure's own, or `thrownCode` for a throw
 * that is not a failure (by default `UnexpectedDefect`, a bug).
 */
export declare function observeAi<T>(name: string, run: (span: Span) => Promise<T>, { attributes, thrownCode }?: {
    attributes?: Record<string, string | number | boolean>;
    thrownCode?: string;
}): Promise<T>;
/**
 * Pass the events of `events` through inside a span called `name`. The span is marked failed with the
 * code of the first event `failureOf` names a failure for, or of a throw. It ends when the stream
 * ends or the consumer stops reading.
 */
export declare function observeAiStream<E>(name: string, events: AsyncIterable<E>, failureOf: (event: E) => {
    code: string;
} | undefined): AsyncGenerator<E, void, undefined>;
//# sourceMappingURL=observe.d.ts.map