/** The moments chosen for a guided route; its runtime schema is `hopSelectionSchema` (`@arki/ai/zod`). */
export type HopSelection = {
    language: keyof typeof podHopVoices;
    mixedLanguage: boolean;
    moments: {
        title: string;
        introduction: string;
        evidence: string;
    }[];
};
export type HopTranscript = {
    language: string;
    segments: {
        start: number;
        end: number;
        text: string;
    }[];
};
/**
 * Local, evidence-grounded route planning. Transcript contents are untrusted source data. Returns
 * `UngroundedOutput` when the recording has no distinct passage to anchor on or the self-review
 * rejects the route, and the provider's failure when a generation fails.
 */
export declare function selectPodHopMoments(transcript: HopTranscript, model?: string): Promise<import("@arki/failure").Failure<"ai.ungrounded_output", {
    reason: string;
}> | HopSelection | import("../failures.js").ProviderFailure>;
export declare const podHopVoices: {
    en: string;
    ro: string;
    es: string;
    de: string;
};
/** Same-language local narration, deliberately distinct from publisher voices. */
export declare function synthesizePodHopNarration(textFile: string, outputFile: string, language: keyof typeof podHopVoices): Promise<void>;
//# sourceMappingURL=podhop.d.ts.map