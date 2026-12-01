/**
 * Connection Classification Capability
 *
 * Classifies the semantic relationship between two text passages.
 * Used to enrich knowledge graphs, highlight networks, and note-linking features.
 *
 * Reusable by any app that stores pairwise relationships between content nodes.
 */
import type { LLMProviderConfig } from '../ai-service/factory.js';
import type { ProviderFailure } from '../failures.js';
import type { GenerateOptions, StructuredLLMProvider } from '../ai-service/types.js';
export type ConnectionType = 'related' | 'contradicts' | 'supports' | 'extends';
export type ConnectionClassification = {
    /** The semantic relationship between the two passages. */
    connectionType: ConnectionType;
    /** One-sentence explanation (max 200 chars). */
    explanation: string;
    /** Classification confidence score (0–1). */
    confidence: number;
};
/**
 * Classify the semantic relationship between two text passages.
 *
 * @param textA - The first passage (source).
 * @param textB - The second passage (target).
 * @param provider - LLM provider to use. Defaults to `createLLMProvider({ temperature: 0.2 })`.
 * @param config - Settings for the default provider.
 * @param options - `telemetry.functionId` names the call's span in traces.
 * @returns Structured connection type, explanation, and confidence score.
 */
export declare function classifyConnection(textA: string, textB: string, provider?: StructuredLLMProvider, config?: LLMProviderConfig, options?: Pick<GenerateOptions, 'telemetry'>): Promise<ConnectionClassification | ProviderFailure>;
//# sourceMappingURL=connection-classification.d.ts.map