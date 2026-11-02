/** Episodes to put in listening order. Parse request bodies with `queueOrderSchema` (`@arki/ai/zod`). */
export type QueueOrderInput = {
    episodes: {
        id: string;
        mediaKey: string;
        sourceHash?: string;
        title: string;
        summary: string;
    }[];
};
export type QueueEvidence = {
    id: string;
    text: string;
    basis: string;
};
/** `UngroundedOutput` unless `proposed` holds every id of `ids` exactly once; undefined when it does. */
export declare function validateQueueOrder(ids: string[], proposed: string[]): import("@arki/failure").Failure<"ai.ungrounded_output", {
    reason: string;
}> | undefined;
/**
 * A suggested listening order with one reason per episode. Returns the provider's failure when the
 * generation fails, and `UngroundedOutput` when the order drops, repeats or invents an episode.
 */
export declare function arrangeQueue(input: QueueOrderInput, evidence: QueueEvidence[], model: string): Promise<import("@arki/failure").Failure<"ai.cancelled", undefined> | import("@arki/failure").Failure<"ai.content_filtered", {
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
    placements: {
        id: string;
        reason: string;
        basis: string;
    }[];
}>;
//# sourceMappingURL=queue.d.ts.map