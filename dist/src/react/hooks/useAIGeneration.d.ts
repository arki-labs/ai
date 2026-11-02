import { z } from 'zod';
import type { StandardSchemaV1 } from '@arki/schema';
import type { RuntimeFailure } from '../../runtime/types.js';
/** The kinds of generation a request asks for; one list feeds the types and the response schema. */
declare const GENERATION_TYPES: readonly ['text', 'structured', 'stream'];
export type GenerationOptions = {
    type?: (typeof GENERATION_TYPES)[number];
    /** Any Standard Schema for structured generation. The request carries its input JSON Schema as `jsonSchema`. */
    schema?: StandardSchemaV1;
    systemPrompt?: string;
    temperature?: number;
    maxTokens?: number;
};
export type GenerationResult = {
    content: string | Record<string, unknown>;
    type: (typeof GENERATION_TYPES)[number];
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
    metadata?: Record<string, string | number | boolean>;
};
/** A {@link GenerationResult}, the body of a non-stream response. A two-way type test locks it to the type. */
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
export type UseAIGenerationOptions = {
    apiEndpoint?: string;
    defaultOptions?: GenerationOptions;
    onSuccess?: (result: GenerationResult) => void;
    /**
     * Hears why a generation failed: the failure the server answered with (its `{ error: envelope }`
     * body, revived), `InvalidInput` for a body that is not a `GenerationResult`, `ConnectionLost` or
     * `Cancelled` when the connection broke.
     */
    onError?: (failure: RuntimeFailure) => void;
};
export type UseAIGenerationReturn = {
    /** Resolves to the result, or to the failure (also set as `error`). It does not throw for a failed request. */
    generate: (prompt: string, options?: GenerationOptions) => Promise<GenerationResult | RuntimeFailure>;
    isGenerating: boolean;
    result: GenerationResult | null;
    error: RuntimeFailure | null;
    clear: () => void;
};
/**
 * Hook for AI content generation
 */
export declare function useAIGeneration(options?: UseAIGenerationOptions): UseAIGenerationReturn;
export {};
//# sourceMappingURL=useAIGeneration.d.ts.map