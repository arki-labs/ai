import type { StandardSchemaV1 } from '@arki/schema';
import type { RuntimeFailure } from '../../runtime/types.js';
import type { GENERATION_TYPES } from './generation-types.js';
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
//# sourceMappingURL=useAIGeneration.d.ts.map