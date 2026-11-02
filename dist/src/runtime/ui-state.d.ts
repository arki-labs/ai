import type { RuntimeEvent, RuntimeFailure, RuntimeUsage, ToolFailure } from './types.js';
/**
 * UI-adapter layer (P2): a framework-agnostic reduction of the normalized `RuntimeEvent`
 * stream into renderable state. This is the seam that lets ANY UI — the bespoke War Room,
 * `@arki/chat-ui` (assistant-ui), a TanStack surface — render uniformly from one runtime,
 * regardless of which backend (AI SDK / Mastra / …) produced the events.
 *
 * Pure + synchronous so it is trivially testable and reusable on server or client. The React
 * binding (`useRuntimeStream`) lives in `@arki/ai/react` and is a thin wrapper over this.
 */
export type RuntimeUiStatus = 'idle' | 'running' | 'done' | 'error';
export type RuntimeToolCall = {
    tool: string;
    args?: unknown;
    result?: unknown;
    /** The failure the tool returned (an expected outcome the model can correct), not a thrown error. */
    failure?: ToolFailure;
    error?: string;
    status: 'running' | 'done' | 'failed' | 'error';
};
export type RuntimeUiState = {
    status: RuntimeUiStatus;
    /** Accumulated assistant text (deltas joined; finalized on run:finish). */
    text: string;
    /** Tool calls in start order, each progressing running → done|failed|error. */
    toolCalls: RuntimeToolCall[];
    usage?: RuntimeUsage;
    /** Why the run failed, when `status` is `error`. Match on `failure.code`; show `failure.message`. */
    failure?: RuntimeFailure;
};
export declare const initialRuntimeUiState: RuntimeUiState;
/**
 * Fold one RuntimeEvent into the UI state. Pure. A failed run stays failed: only a new `run:start`
 * leaves the `error` status, so a late `run:finish` never shows a failed run as done.
 */
export declare function runtimeEventReducer(state: RuntimeUiState, event: RuntimeEvent): RuntimeUiState;
//# sourceMappingURL=ui-state.d.ts.map