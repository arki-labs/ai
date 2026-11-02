import { sleep } from '@arki/async';
import { isFailure } from '@arki/failure';
import { debugOrchestration } from '../debug.js';
import { Cancelled, FlowNodeFailed, FlowStepLimitReached, FlowTimedOut } from '../failures.js';
/** A broken flow definition: the start node or a `next` target does not exist. A caller bug, thrown. */
export class FlowError extends Error {
    nodeId;
    attempt;
    cause;
    constructor(message, options) {
        super(message);
        this.name = 'FlowError';
        this.nodeId = options?.nodeId;
        this.attempt = options?.attempt;
        this.cause = options?.cause;
    }
}
const DEFAULT_MAX_STEPS = 100;
const DEFAULT_RETRY_DELAY_MS = 250;
const DEFAULT_RETRY_BACKOFF = 2;
/** Why `runAttempt` stopped a node: the caller's abort or the node's timeout. */
class FlowInterruptedError extends FlowError {
    reason;
    constructor(reason, message, nodeId) {
        super(message, { nodeId });
        this.reason = reason;
    }
}
function isStatePatch(value) {
    return !isFailure(value);
}
function isNodeFailure(value) {
    return isFailure(value);
}
/** Bound the attempt on interruption; never retry work that may still be stopping. */
async function runAttempt(operation, signal, timeoutMs, nodeId) {
    const controller = new AbortController();
    const interrupted = new Promise((_, reject) => {
        controller.signal.addEventListener('abort', () => {
            const reason = controller.signal.reason;
            reject(reason instanceof Error ? reason : new FlowInterruptedError('aborted', 'Flow aborted by signal', nodeId));
        }, { once: true });
    });
    const abort = () => controller.abort(new FlowInterruptedError('aborted', 'Flow aborted by signal', nodeId));
    signal?.addEventListener('abort', abort, { once: true });
    if (signal?.aborted)
        abort();
    const timer = timeoutMs
        ? setTimeout(() => {
            controller.abort(new FlowInterruptedError('timeout', `Flow node timed out after ${timeoutMs}ms`, nodeId));
        }, timeoutMs)
        : undefined;
    try {
        try {
            const result = await Promise.race([
                interrupted,
                (async () => {
                    controller.signal.throwIfAborted();
                    return operation(controller.signal);
                })(),
            ]);
            controller.signal.throwIfAborted();
            return result;
        }
        catch (error) {
            controller.signal.throwIfAborted();
            throw error;
        }
    }
    finally {
        if (timer)
            clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
    }
}
export class Flow {
    nodes;
    start;
    maxSteps;
    mergeState;
    onEvent;
    signal;
    onCheckpoint;
    constructor(config) {
        this.nodes = new Map(Object.entries(config.nodes));
        this.start = config.start;
        this.maxSteps = config.maxSteps ?? DEFAULT_MAX_STEPS;
        this.mergeState = config.mergeState ?? ((state, patch) => ({ ...state, ...patch }));
        this.onEvent = config.onEvent;
        this.signal = config.signal;
        this.onCheckpoint = config.onCheckpoint;
        if (!this.nodes.has(this.start)) {
            throw new FlowError(`Flow start node not found: ${this.start}`);
        }
    }
    emit(event) {
        this.onEvent?.(event);
    }
    /** Emit `flow:failed` for an expected early stop and hand the failure back for `run` to return. */
    stopped(nodeId, failure, steps) {
        debugOrchestration.debug('[Flow] Stopped at {node}: {code}', { node: nodeId, code: failure.code });
        this.emit({ type: 'flow:failed', nodeId, failure, steps, timestamp: Date.now() });
        return failure;
    }
    /**
     * Run the flow from its start node. Returns the final state, a node's own refusal, or a
     * {@link FlowFailure}. Throws `FlowError` only for a broken definition (a `next` to a missing node).
     */
    async run(initialState, ctx) {
        let state = initialState;
        let current = this.start;
        let steps = 0;
        debugOrchestration.debug('[Flow] Starting (start: {start})', { start: current });
        this.emit({ type: 'flow:start', state, timestamp: Date.now() });
        while (current) {
            if (this.signal?.aborted)
                return this.stopped(current, Cancelled(), steps);
            steps += 1;
            if (steps > this.maxSteps)
                return this.stopped(current, FlowStepLimitReached({ nodeId: current, maxSteps: this.maxSteps }), steps);
            const node = this.nodes.get(current);
            if (!node)
                throw new FlowError(`Flow node not found: ${current}`, { nodeId: current });
            // Cooperative pause point — held at the node boundary, never mid-node. A consumer
            // can park the flow here (pause/step); abort during the hold is honored next.
            if (this.onCheckpoint) {
                await this.onCheckpoint(node.id, state);
                if (this.signal?.aborted)
                    return this.stopped(current, Cancelled(), steps);
            }
            const maxAttempts = Math.max(1, (node.retries ?? 0) + 1);
            let attempt = 0;
            while (attempt < maxAttempts) {
                attempt += 1;
                const startTime = Date.now();
                debugOrchestration.debug('[Flow] Node start (node: {node}, attempt: {attempt})', { node: node.id, attempt });
                this.emit({ type: 'node:start', nodeId: node.id, attempt, state, timestamp: Date.now() });
                try {
                    const result = await runAttempt(signal => node.run(state, ctx, signal), this.signal, node.timeoutMs, node.id);
                    // Separate truthful guards retain the exact failure even when State can
                    // itself contain a Failure; a generic negative guard cannot prove a patch.
                    if (!isStatePatch(result) && isNodeFailure(result))
                        return result;
                    const patch = isStatePatch(result) ? result : undefined;
                    if (patch && typeof patch === 'object') {
                        state = this.mergeState(state, patch);
                    }
                    const durationMs = Date.now() - startTime;
                    debugOrchestration.debug('[Flow] Node success (node: {node}, duration: {duration}ms)', {
                        node: node.id,
                        duration: durationMs,
                    });
                    this.emit({
                        type: 'node:success',
                        nodeId: node.id,
                        attempt,
                        durationMs,
                        state,
                        patch: patch && typeof patch === 'object' ? patch : undefined,
                        timestamp: Date.now(),
                    });
                    break;
                }
                catch (error) {
                    const err = error instanceof Error ? error : new Error(String(error));
                    debugOrchestration.debug('[Flow] Node error (node: {node}, attempt: {attempt}): {errMessage}', {
                        node: node.id,
                        attempt,
                        errMessage: err.message,
                    });
                    this.emit({ type: 'node:error', nodeId: node.id, attempt, error: err, timestamp: Date.now() });
                    if (this.signal?.aborted || (err instanceof FlowInterruptedError && err.reason === 'aborted'))
                        return this.stopped(node.id, Cancelled({ cause: err }), steps);
                    if (err instanceof FlowInterruptedError)
                        return this.stopped(node.id, FlowTimedOut({ nodeId: node.id, timeoutMs: node.timeoutMs ?? 0 }, { cause: err }), steps);
                    if (attempt >= maxAttempts)
                        return this.stopped(node.id, FlowNodeFailed({ nodeId: node.id, attempts: attempt }, { cause: err }), steps);
                    const delay = (node.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS) *
                        Math.pow(node.retryBackoffFactor ?? DEFAULT_RETRY_BACKOFF, attempt - 1);
                    const waited = await sleep(delay);
                    if (isFailure(waited))
                        return waited;
                }
            }
            const next = typeof node.next === 'function' ? node.next(state, ctx) : node.next;
            current = next ?? '';
        }
        debugOrchestration.debug('[Flow] Completed (steps: {steps})', { steps });
        this.emit({ type: 'flow:complete', state, steps, timestamp: Date.now() });
        return state;
    }
}
export function createFlow(config) {
    if (config)
        return new Flow(config);
    return (flowConfig) => new Flow(flowConfig);
}
//# sourceMappingURL=flow.js.map