/**
 * The runtime schemas of `./transcription`. Internal: `transcription.ts` declares its public types as the
 * source, so that entry carries no Zod; `transcription.test.ts` locks each schema to its type.
 */
import { z } from '@arki/contracts';
export declare const transcriptionOptionsSchema: z.ZodObject<{
    deepgramKey: z.ZodString;
    transcriptionModel: z.ZodDefault<z.ZodString>;
}, z.core.$strip>;
export declare const diarizedTranscriptSchema: z.ZodObject<{
    language: z.ZodString;
    duration: z.ZodNumber;
    provider: z.ZodLiteral<"deepgram">;
    model: z.ZodString;
    segments: z.ZodArray<z.ZodObject<{
        start: z.ZodNumber;
        end: z.ZodNumber;
        text: z.ZodString;
        speaker: z.ZodString;
        confidence: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const deepgramResponseSchema: z.ZodObject<{
    metadata: z.ZodObject<{
        duration: z.ZodNumber;
    }, z.core.$strip>;
    results: z.ZodObject<{
        channels: z.ZodArray<z.ZodObject<{
            detected_language: z.ZodString;
        }, z.core.$strip>>;
        utterances: z.ZodArray<z.ZodObject<{
            start: z.ZodNumber;
            end: z.ZodNumber;
            transcript: z.ZodString;
            speaker: z.ZodNumber;
            confidence: z.ZodNumber;
        }, z.core.$strip>>;
    }, z.core.$strip>;
}, z.core.$strip>;
//# sourceMappingURL=transcription-schemas.d.ts.map