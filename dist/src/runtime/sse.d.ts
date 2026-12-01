import type { RuntimeEvent, RuntimeFailure } from './types.js';
/** A RuntimeEvent as JSON carries it: `run:error` holds its failure's envelope, every other event is itself. */
export type RuntimeWireEvent = Exclude<RuntimeEvent, {
    type: 'run:error';
}> | {
    type: 'run:error';
    failure: unknown;
};
/**
 * Server: serialize a RuntimeEvent stream as an SSE `Response`. A source that throws ends with a
 * `run:error` frame carrying its failure (a provider failure stays itself, an abort is `Cancelled`,
 * anything else is `UnexpectedDefect`). When the client goes away the response stops reading the
 * source and calls its `return()`; also pass the request's `signal` to `runToolLoop` so the model
 * call in flight is aborted at once.
 */
export declare function toRuntimeEventStreamResponse(events: AsyncIterable<RuntimeEvent>, init?: ResponseInit): Response;
/**
 * Client: decode an SSE `Response` (or raw body stream) back into RuntimeEvents. Every frame is
 * checked by a schema. The stream always ends with one terminal event: the server's `run:finish`
 * or `run:error`, or a `run:error` of its own when a frame is malformed (`InvalidInput`), the body
 * breaks (`ConnectionLost`, or `Cancelled` on an abort) or ends before a terminal event (`ConnectionLost`).
 */
export declare function readRuntimeEventStream(input: Response | ReadableStream<Uint8Array>, signal?: AbortSignal | null): AsyncIterable<RuntimeEvent>;
/**
 * The failure a non-OK response carries. The body is `{ error: envelope }` (what `@arki/http`
 * answers with), revived under {@link RUNTIME_FAILURES}; any other body is `InvalidEnvelope`.
 */
export declare function readFailureResponse(response: Response): Promise<RuntimeFailure>;
/**
 * Client convenience: fetch a runtime endpoint and stream its RuntimeEvents. Pass `init.signal` to
 * cancel: the request and the body read stop, and the stream ends with `Cancelled`. A failed
 * request ends with `ConnectionLost`; a non-OK response with the failure its body carries.
 */
export declare function fetchRuntimeEventStream(input: string | URL | Request, init?: RequestInit): AsyncIterable<RuntimeEvent>;
//# sourceMappingURL=sse.d.ts.map