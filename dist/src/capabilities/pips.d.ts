import type { HopTranscript } from './podhop.js';
/** Enumerate source-grounded sentence windows; the model only ranks these choices. */
export declare function pipIntervalCandidates(transcript: HopTranscript, anchor: number): {
    id: string;
    start: number;
    end: number;
    text: string;
}[];
/**
 * Select only real, timed sentence windows around the listener's capture point. Returns
 * `UngroundedOutput` when no complete sentence is near the anchor or a choice is not a supplied
 * window, and the provider's failure when the generation fails.
 */
export declare function suggestPipIntervals(transcript: HopTranscript, anchor: number, model: string): Promise<{
    start: number;
    end: number;
    text: string;
}[] | import("@arki/failure").Failure<"ai.ungrounded_output", {
    reason: string;
}> | import("../failures.js").ProviderFailure>;
//# sourceMappingURL=pips.d.ts.map