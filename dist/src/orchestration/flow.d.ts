import type { Failure } from '@arki/failure';
import { Cancelled, FlowNodeFailed, FlowStepLimitReached, FlowTimedOut } from '../failures.js';
/**
 * The expected ways a flow run stops early, returned by `Flow.run`: the caller aborted (`Cancelled`),
 * a node ran past its `timeoutMs` (`FlowTimedOut`), the flow took more than `maxSteps` steps
 * (`FlowStepLimitReached`), or a node still threw after its retries (`FlowNodeFailed`).
 */
export type FlowFailure = Cancelled | FlowTimedOut | FlowStepLimitReached | FlowNodeFailed;
export type FlowEvent<State> = {
    type: 'flow:start';
    state: State;
    timestamp: number;
} | {
    type: 'node:start';
    nodeId: string;
    attempt: number;
    state: State;
    timestamp: number;
} | {
    type: 'node:success';
    nodeId: string;
    attempt: number;
    durationMs: number;
    state: State;
    patch?: Partial<State>;
    timestamp: number;
} | {
    type: 'node:error';
    nodeId: string;
    attempt: number;
    error: Error;
    timestamp: number;
} | {
    type: 'flow:complete';
    state: State;
    steps: number;
    timestamp: number;
} | {
    type: 'flow:failed';
    nodeId: string;
    failure: FlowFailure;
    steps: number;
    timestamp: number;
};
/** A state patch cannot carry the canonical failure brand, even if fields overlap. */
type FlowOutput<Output> = Output extends Failure | void ? Output : Output & {
    readonly '~failure'?: never;
};
type FlowTask<State, Context, Output> = {
    id: string;
    description?: string;
    run: (state: State, ctx: Context, signal?: AbortSignal) => Promise<Output & FlowOutput<Output>>;
    next?: string | ((state: State, ctx: Context) => string | null | undefined);
    retries?: number;
    retryDelayMs?: number;
    retryBackoffFactor?: number;
    timeoutMs?: number;
};
/** Use `satisfies` to retain the node's concrete return type when it can refuse. */
export type FlowNode<State, Context, Refusal extends Failure = never> = FlowTask<State, Context, Partial<State> | void | Refusal>;
/** Output is the node return type; infer it with the curried `createFlow` builder. */
export type FlowConfig<State, Context, Output extends Partial<State> | void | Failure = Partial<State> | void> = {
    start: string;
    nodes: Record<string, FlowTask<State, Context, Output>>;
    maxSteps?: number;
    mergeState?: (state: State, patch: Partial<State>) => State;
    onEvent?: (event: FlowEvent<State>) => void;
    signal?: AbortSignal;
    /**
     * Cooperative checkpoint awaited at each node boundary, *before* the node runs.
     * Unlike {@link FlowConfig.onEvent} (fire-and-forget), this is `await`ed — so a
     * consumer can park the flow on a resumable promise to implement pause/resume/step
     * without ever interrupting an in-flight node. The sibling of {@link FlowConfig.signal}:
     * `signal` aborts running nodes cooperatively, `onCheckpoint` can hold between nodes.
     */
    onCheckpoint?: (nodeId: string, state: State) => Promise<void>;
};
/** A broken flow definition: the start node or a `next` target does not exist. A caller bug, thrown. */
export declare class FlowError extends Error {
    readonly nodeId?: string;
    readonly attempt?: number;
    readonly cause?: Error;
    constructor(message: string, options?: {
        nodeId?: string;
        attempt?: number;
        cause?: Error;
    });
}
export declare class Flow<State, Context, Output extends Partial<State> | void | Failure = Partial<State> | void> {
    private readonly nodes;
    private readonly start;
    private readonly maxSteps;
    private readonly mergeState;
    private readonly onEvent?;
    private readonly signal?;
    private readonly onCheckpoint?;
    constructor(config: FlowConfig<State, Context, Output>);
    private emit;
    /** Emit `flow:failed` for an expected early stop and hand the failure back for `run` to return. */
    private stopped;
    /**
     * Run the flow from its start node. Returns the final state, a node's own refusal, or a
     * {@link FlowFailure}. Throws `FlowError` only for a broken definition (a `next` to a missing node).
     */
    run(initialState: State, ctx: Context): Promise<State | Failure<"ai.cancelled", undefined> | Failure<"ai.flow_node_failed", {
        nodeId: string;
        attempts: number;
    }> | Failure<"ai.flow_step_limit", {
        nodeId: string;
        maxSteps: number;
    }> | Failure<"ai.flow_timed_out", {
        nodeId: string;
        timeoutMs: number;
    }> | Failure<"failure.unexpected_defect", undefined> | Extract<Output, Failure>>;
}
type InferredFlowConfig<State, Context, Outputs extends Record<string, Partial<State> | void | Failure>> = Omit<FlowConfig<State, Context>, 'nodes'> & {
    nodes: {
        [Name in keyof Outputs]: FlowTask<State, Context, Outputs[Name]>;
    };
};
export declare function createFlow<State, Context>(): <Outputs extends Record<string, Partial<State> | void | Failure>>(config: InferredFlowConfig<State, Context, Outputs>) => Flow<State, Context, Outputs[keyof Outputs]>;
export declare function createFlow<State, Context, Output extends Partial<State> | void | Failure = Partial<State> | void>(config: FlowConfig<State, Context, Output>): Flow<State, Context, Output>;
export {};
//# sourceMappingURL=flow.d.ts.map