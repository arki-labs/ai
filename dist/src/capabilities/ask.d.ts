import type { HopTranscript } from './podhop.js';
/** A listener's question at a moment of the episode. Parse request bodies with `askQuestionSchema` (`@arki/ai/zod`). */
export type AskQuestion = {
    question: string;
    /** Seconds into the episode the question was asked at. */
    at: number;
    sourceHash?: string;
    history: {
        question: string;
        answer: string;
    }[];
};
/**
 * Models sometimes echo reference IDs despite the prompt; expose real source times instead.
 * Returns `UngroundedOutput` when the text cites a source that was not supplied.
 */
export declare function askCitationLabels(text: string | null, sources: {
    id: string;
    start: number;
}[]): string | import("@arki/failure").Failure<"ai.ungrounded_output", {
    reason: string;
}> | null;
/** Bounded retrieval includes the recent passage plus query-matching episode passages. */
export declare function askPassages(transcript: HopTranscript, input: AskQuestion): {
    id: string;
    start: number;
    end: number;
    text: string;
}[];
/**
 * A source-grounded answer to the listener's question, with background and citations kept apart.
 * Returns the provider's failure when a generation fails, and `UngroundedOutput` when an answer cites
 * a source that was not supplied.
 */
export declare function answerEpisodeQuestion(input: AskQuestion, transcript: HopTranscript | undefined, model: string): Promise<import("@arki/failure").Failure<"ai.cancelled", undefined> | import("@arki/failure").Failure<"ai.content_filtered", {
    provider: string;
    model: string;
}> | import("@arki/failure").Failure<"ai.incomplete", {
    provider: string;
    model: string;
    finishReason: string;
}> | import("@arki/failure").Failure<"ai.invalid_output", {
    provider: string;
    model: string;
    reason: string;
}> | import("@arki/failure").Failure<"ai.provider_failed", {
    provider: string;
    model: string;
    status?: number | undefined;
}> | import("@arki/failure").Failure<"ai.rate_limited", {
    retryAfterMs?: number | undefined;
}> | import("@arki/failure").Failure<"ai.unauthorized", {
    provider: string;
    model: string;
    status?: number | undefined;
}> | import("@arki/failure").Failure<"ai.ungrounded_output", {
    reason: string;
}> | import("@arki/failure").Failure<"failure.unexpected_defect", undefined> | {
    episodeAnswer: string | null;
    background: string | null;
    clarification: string | null;
    limitation: string | null;
    citations: {
        start: number;
        end: number;
        text: string;
    }[];
}>;
//# sourceMappingURL=ask.d.ts.map