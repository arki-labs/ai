export const initialRuntimeUiState = {
    status: 'idle',
    text: '',
    toolCalls: [],
};
/** Update the most recent still-running tool call with the given name; append if none matches. */
function settleToolCall(toolCalls, tool, patch) {
    for (let i = toolCalls.length - 1; i >= 0; i -= 1) {
        const candidate = toolCalls[i];
        if (candidate && candidate.tool === tool && candidate.status === 'running') {
            const next = [...toolCalls];
            next[i] = { ...candidate, ...patch };
            return next;
        }
    }
    // No matching running call (e.g. a result without a prior start) — record it as settled.
    return [...toolCalls, { tool, status: 'done', ...patch }];
}
/**
 * Fold one RuntimeEvent into the UI state. Pure. A failed run stays failed: only a new `run:start`
 * leaves the `error` status, so a late `run:finish` never shows a failed run as done.
 */
export function runtimeEventReducer(state, event) {
    if (state.status === 'error' && event.type !== 'run:start')
        return state;
    switch (event.type) {
        case 'run:start': {
            return { status: 'running', text: '', toolCalls: [] };
        }
        case 'text:delta': {
            return { ...state, text: state.text + event.delta };
        }
        case 'tool:start': {
            return { ...state, toolCalls: [...state.toolCalls, { tool: event.tool, args: event.args, status: 'running' }] };
        }
        case 'tool:result': {
            return {
                ...state,
                toolCalls: settleToolCall(state.toolCalls, event.tool, { result: event.result, status: 'done' }),
            };
        }
        case 'tool:failure': {
            return {
                ...state,
                toolCalls: settleToolCall(state.toolCalls, event.tool, { failure: event.failure, status: 'failed' }),
            };
        }
        case 'tool:error': {
            return {
                ...state,
                toolCalls: settleToolCall(state.toolCalls, event.tool, { error: event.error, status: 'error' }),
            };
        }
        case 'run:finish': {
            return { ...state, status: 'done', text: event.text.length > 0 ? event.text : state.text, usage: event.usage };
        }
        case 'run:error': {
            return { ...state, status: 'error', failure: event.failure };
        }
        default: {
            return state;
        }
    }
}
//# sourceMappingURL=ui-state.js.map