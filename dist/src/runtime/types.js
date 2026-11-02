import { InvalidInput, REVIVAL_FAILURES, UnexpectedDefect } from '@arki/failure';
import { Cancelled, ConnectionLost, isProviderFailure, PROVIDER_FAILURES } from '../failures.js';
/**
 * Every failure a `run:error` can carry. It is also the allowlist the SSE transport serializes and
 * revives, so a failure keeps its code and data (a rate limit keeps its Retry-After) across the wire.
 */
export const RUNTIME_FAILURES = [
    ...PROVIDER_FAILURES,
    ConnectionLost,
    InvalidInput,
    ...REVIVAL_FAILURES,
];
/** An abort raised by `fetch` or a stream: a DOM `AbortError`, or the `TimeoutError` of `AbortSignal.timeout`. */
export function isAbortError(error) {
    return error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError');
}
/** A broken connection to an AI endpoint: `Cancelled` when the caller aborted it, `ConnectionLost` otherwise. */
export function connectionFailure(error, signal) {
    return signal?.aborted || isAbortError(error) ? Cancelled({ cause: error }) : ConnectionLost({ cause: error });
}
/**
 * The failure for a value a run's source threw: an abort is `Cancelled`, a provider failure stays
 * itself, anything else is a bug (`UnexpectedDefect`).
 */
export function thrownRunFailure(error, signal) {
    if (signal?.aborted || isAbortError(error))
        return Cancelled({ cause: error });
    if (isProviderFailure(error))
        return error;
    return UnexpectedDefect({ cause: error });
}
//# sourceMappingURL=types.js.map