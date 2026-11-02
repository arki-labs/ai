/**
 * The runtime schemas of the capabilities. Internal: the capabilities parse with them, and `@arki/ai/zod`
 * offers them to callers (request bodies, stored documents). Each capability module declares the TS type
 * as the source, so its public types carry no Zod; `../zod.test.ts` locks each schema to its type.
 */
import { z } from 'zod';
/** `AskQuestion` (`./ask`). */
export declare const askQuestionSchema: z.ZodObject<{
    question: z.ZodString;
    at: z.ZodNumber;
    sourceHash: z.ZodOptional<z.ZodString>;
    history: z.ZodDefault<z.ZodArray<z.ZodObject<{
        question: z.ZodString;
        answer: z.ZodString;
    }, z.core.$strip>>>;
}, z.core.$strip>;
/** `QueueOrderInput` (`./queue`). */
export declare const queueOrderSchema: z.ZodObject<{
    episodes: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        mediaKey: z.ZodString;
        sourceHash: z.ZodOptional<z.ZodString>;
        title: z.ZodString;
        summary: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
/** `HopSelection` (`./podhop`). */
export declare const hopSelectionSchema: z.ZodObject<{
    language: z.ZodEnum<{
        de: "de";
        en: "en";
        es: "es";
        ro: "ro";
    }>;
    mixedLanguage: z.ZodBoolean;
    moments: z.ZodArray<z.ZodObject<{
        title: z.ZodString;
        introduction: z.ZodString;
        evidence: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
/** `TranscriptDocument` and `AnalysisDocument` (`./episode-analysis`). */
export declare const transcriptDocumentSchema: z.ZodObject<{
    language: z.ZodString;
    duration: z.ZodNumber;
    segments: z.ZodArray<z.ZodObject<{
        start: z.ZodNumber;
        end: z.ZodNumber;
        text: z.ZodString;
        speaker: z.ZodString;
        confidence: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
    provider: z.ZodString;
    model: z.ZodString;
}, z.core.$strip>;
export declare const passageSchema: z.ZodObject<{
    start: z.ZodNumber;
    end: z.ZodNumber;
    title: z.ZodString;
    evidence: z.ZodString;
}, z.core.$strip>;
export declare const analysisDocumentSchema: z.ZodObject<{
    summary: z.ZodString;
    chapters: z.ZodArray<z.ZodObject<{
        start: z.ZodNumber;
        end: z.ZodNumber;
        title: z.ZodString;
        evidence: z.ZodString;
    }, z.core.$strip>>;
    topics: z.ZodArray<z.ZodString>;
    entities: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodString;
        evidence: z.ZodString;
        start: z.ZodNumber;
    }, z.core.$strip>>;
    pips: z.ZodArray<z.ZodObject<{
        start: z.ZodNumber;
        end: z.ZodNumber;
        title: z.ZodString;
        evidence: z.ZodString;
    }, z.core.$strip>>;
    speakers: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodNullable<z.ZodString>;
        evidence: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
    model: z.ZodString;
    version: z.ZodString;
}, z.core.$strip>;
//# sourceMappingURL=schemas.d.ts.map