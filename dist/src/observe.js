import { context, SpanStatusCode, trace } from '@opentelemetry/api';
import { isFailure, isFault, UnexpectedDefect } from '@arki/failure';
/** The name of the tracer every `@arki/ai` span comes from. */
export const AI_TRACER_NAME = '@arki/ai';
/** Mark `span` as failed with `code`: for a throw, which is always an error. */
export function failSpan(span, code) {
    span.setAttribute('failure.code', code);
    span.setStatus({ code: SpanStatusCode.ERROR });
}
/** Record a returned `failure` on `span`: always its `failure.code`, error status only for a fault. */
export function recordFailure(span, failure) {
    span.setAttribute('failure.code', failure.code);
    if (isFault(failure))
        span.setStatus({ code: SpanStatusCode.ERROR });
}
/**
 * Run `run` inside a span called `name`. A returned failure is recorded with `recordFailure`. A thrown
 * error is recorded on the span and rethrown; its code is the failure's own, or `thrownCode` for a throw
 * that is not a failure (by default `UnexpectedDefect`, a bug).
 */
export async function observeAi(name, run, { attributes, thrownCode = UnexpectedDefect.code } = {}) {
    const span = trace.getTracer(AI_TRACER_NAME).startSpan(name, attributes === undefined ? {} : { attributes });
    try {
        const result = await context.with(trace.setSpan(context.active(), span), () => run(span));
        // Seen as `unknown`: whatever `T` is, a returned failure marks the span.
        const outcome = result;
        if (isFailure(outcome))
            recordFailure(span, outcome);
        return result;
    }
    catch (error) {
        span.recordException(error instanceof Error ? error : new Error(String(error)));
        failSpan(span, isFailure(error) ? error.code : thrownCode);
        throw error;
    }
    finally {
        span.end();
    }
}
/**
 * Pass the events of `events` through inside a span called `name`. The first failure `failureOf` names
 * for an event is recorded with `recordFailure`; a throw marks the span failed. It ends when the stream
 * ends or the consumer stops reading.
 */
export async function* observeAiStream(name, events, failureOf) {
    const span = trace.getTracer(AI_TRACER_NAME).startSpan(name);
    let failed = false;
    try {
        for await (const event of events) {
            const failure = failureOf(event);
            if (failure !== undefined && !failed) {
                failed = true;
                recordFailure(span, failure);
            }
            yield event;
        }
    }
    catch (error) {
        span.recordException(error instanceof Error ? error : new Error(String(error)));
        failSpan(span, isFailure(error) ? error.code : UnexpectedDefect.code);
        throw error;
    }
    finally {
        span.end();
    }
}
//# sourceMappingURL=observe.js.map