import type { RuntimeEvent } from '../../runtime/types.js';
import type { RuntimeUiState } from '../../runtime/ui-state.js';
export type UseRuntimeStreamResult = {
    state: RuntimeUiState;
    /**
     * Consume a RuntimeEvent stream to completion, updating `state` as events arrive. `source` gets the
     * signal `stop()` aborts: pass it on (`signal => fetchRuntimeEventStream(url, { signal })`, or
     * `runToolLoop({ ..., signal })`) so stopping really cancels the request. A new `run` stops the last one.
     */
    run: (source: (signal: AbortSignal) => AsyncIterable<RuntimeEvent>) => Promise<void>;
    /** Abort the in-flight stream. The run ends with status `error` and a `Cancelled` failure. */
    stop: () => void;
    isStreaming: boolean;
};
export declare function useRuntimeStream(): UseRuntimeStreamResult;
//# sourceMappingURL=useRuntimeStream.d.ts.map