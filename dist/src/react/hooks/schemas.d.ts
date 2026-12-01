/**
 * The Zod schemas of the React hooks' responses, offered to callers by `@arki/ai/zod`. They live apart from
 * the hooks so `./react` names no Zod type (`TYPES_E001`). `hooks.test.ts` locks each to its type both ways.
 */
import { z } from 'zod';
/** A `SearchResult` (`useSemanticSearch.tsx`) as the search endpoint sends it. A two-way type test locks it to the type. */
export declare const searchResultSchema: z.ZodObject<{
    id: z.ZodString;
    score: z.ZodNumber;
    data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    highlights: z.ZodOptional<z.ZodArray<z.ZodString>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>;
/** A `GenerationResult` (`useAIGeneration.tsx`), the body of a non-stream response. A two-way type test locks it to the type. */
export declare const generationResultSchema: z.ZodObject<{
    content: z.ZodUnion<readonly [z.ZodString, z.ZodRecord<z.ZodString, z.ZodUnknown>]>;
    type: z.ZodEnum<{
        stream: "stream";
        structured: "structured";
        text: "text";
    }>;
    usage: z.ZodOptional<z.ZodObject<{
        promptTokens: z.ZodNumber;
        completionTokens: z.ZodNumber;
        totalTokens: z.ZodNumber;
    }, z.core.$strip>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodNumber, z.ZodBoolean]>>>;
}, z.core.$strip>;
//# sourceMappingURL=schemas.d.ts.map