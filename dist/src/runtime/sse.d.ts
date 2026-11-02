import { z } from 'zod';
import type { RuntimeEvent, RuntimeFailure } from './types.js';
/** A RuntimeEvent as JSON carries it: `run:error` holds its failure's envelope, every other event is itself. */
export type RuntimeWireEvent = Exclude<RuntimeEvent, {
    type: 'run:error';
}> | {
    type: 'run:error';
    failure: unknown;
};
/** JSON text, parsed. Text that is not JSON is a schema issue like any other, so `parse` returns `InvalidInput`. */
export declare const jsonTextSchema: z.ZodPipe<z.ZodString, z.ZodTransform<unknown, string>>;
/** One {@link RuntimeWireEvent}. A two-way type test in `sse.test.ts` locks it to the type. */
export declare const runtimeWireEventSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"run:start">;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"text:delta">;
    delta: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"tool:start">;
    tool: z.ZodString;
    args: z.ZodUnknown;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"tool:result">;
    tool: z.ZodString;
    result: z.ZodUnknown;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"tool:failure">;
    tool: z.ZodString;
    failure: z.ZodPipe<z.ZodObject<{
        code: z.ZodString;
        message: z.ZodString;
        remediation: z.ZodOptional<z.ZodString>;
        data: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<{
        code: string;
        message: string;
        data: unknown;
        remediation: string | undefined;
    }, {
        code: string;
        message: string;
        remediation?: string | undefined;
        data: unknown;
    }>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"tool:error">;
    tool: z.ZodString;
    error: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"run:finish">;
    text: z.ZodString;
    usage: z.ZodOptional<z.ZodObject<{
        inputTokens: z.ZodOptional<z.ZodNumber>;
        outputTokens: z.ZodOptional<z.ZodNumber>;
        totalTokens: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"run:error">;
    failure: z.ZodUnknown;
}, z.core.$strip>], "type">;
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