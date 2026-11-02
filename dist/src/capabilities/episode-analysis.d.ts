import type { LLMProviderConfig } from '../ai-service/factory.js';
import type { StructuredLLMProvider } from '../ai-service/types.js';
/** A diarized transcript of one episode. Its runtime schema is `transcriptDocumentSchema` (`@arki/ai/zod`). */
export type TranscriptDocument = {
    language: string;
    duration: number;
    segments: {
        start: number;
        end: number;
        text: string;
        speaker: string;
        confidence?: number;
    }[];
    provider: string;
    model: string;
};
/** A timed passage with its verbatim source evidence. */
type Passage = {
    start: number;
    end: number;
    title: string;
    evidence: string;
};
/** A grounded analysis of one episode. Its runtime schema is `analysisDocumentSchema` (`@arki/ai/zod`). */
export type AnalysisDocument = {
    summary: string;
    chapters: Passage[];
    topics: string[];
    entities: {
        name: string;
        type: string;
        evidence: string;
        start: number;
    }[];
    pips: Passage[];
    speakers: {
        id: string;
        name: string | null;
        evidence: string | null;
    }[];
    model: string;
    version: string;
};
/**
 * The transcript, checked: the schema, a duration within `maximum` seconds, and non-empty segments in
 * time order inside the duration. Returns `InvalidInput` for a transcript that breaks any of them.
 */
export declare function validateTranscript(transcript: TranscriptDocument, maximum: number): import("@arki/failure").Failure<"schema.invalid_input", {
    issues: readonly import("@standard-schema/spec").StandardSchemaV1.Issue[];
}> | {
    language: string;
    duration: number;
    segments: {
        start: number;
        end: number;
        text: string;
        speaker: string;
        confidence?: number | undefined;
    }[];
    provider: string;
    model: string;
};
/**
 * A grounded analysis of the transcript, chunk by chunk. Returns `InvalidInput` for a bad transcript,
 * the provider's failure when a generation fails, `UngroundedOutput` when the model says something
 * its source does not, and `InvalidOutput` when the merged analysis breaks its schema.
 */
export declare function analyzeEpisode(input: TranscriptDocument, revision: string, config: LLMProviderConfig, provider?: StructuredLLMProvider, signal?: AbortSignal): Promise<AnalysisDocument | import("@arki/failure").Failure<"ai.ungrounded_output", {
    reason: string;
}> | import("@arki/failure").Failure<"schema.invalid_input", {
    issues: readonly import("@standard-schema/spec").StandardSchemaV1.Issue[];
}> | import("../failures.js").ProviderFailure>;
export {};
//# sourceMappingURL=episode-analysis.d.ts.map