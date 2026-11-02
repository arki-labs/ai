/**
 * Intent Classification Capability
 *
 * Classifies a user message to determine the retrieval strategy for a
 * RAG-enabled assistant (needs semantic search? time-filtered? general?).
 *
 * Reusable by any app that routes user queries through an LLM copilot.
 */
import { z } from '@arki/contracts';
import type { LLMProviderConfig } from '../ai-service/factory.js';
import type { ProviderFailure } from '../failures.js';
import type { StructuredLLMProvider } from '../ai-service/types.js';
declare const IntentSchema: z.ZodObject<{
    intent: z.ZodEnum<{
        compare: "compare";
        general: "general";
        organize: "organize";
        search: "search";
        synthesize: "synthesize";
        transform: "transform";
    }>;
    timeFilter: z.ZodOptional<z.ZodString>;
    topicHint: z.ZodOptional<z.ZodString>;
    requiresRAG: z.ZodBoolean;
}, z.core.$strip>;
export type ClassifiedIntent = z.infer<typeof IntentSchema>;
export type IntentType = ClassifiedIntent['intent'];
/**
 * Classify a user message for RAG pipeline routing.
 *
 * @param message - The raw user message text.
 * @param provider - LLM provider to use. Defaults to `createLLMProvider({ temperature: 0 })`.
 * @returns Structured intent classification with RAG routing decision.
 */
export declare function classifyIntent(message: string, provider?: StructuredLLMProvider, config?: LLMProviderConfig): Promise<ClassifiedIntent | ProviderFailure>;
export {};
//# sourceMappingURL=intent-classification.d.ts.map