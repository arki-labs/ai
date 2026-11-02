/**
 * Cluster Naming Capability
 *
 * Generates human-readable names, descriptions, emojis, and structural
 * metadata for topic clusters built from article/document titles.
 *
 * Reusable by any app that clusters content (newsletters, documents, notes).
 */
import type { LLMProviderConfig } from '../ai-service/factory.js';
import type { ProviderFailure } from '../failures.js';
import type { StructuredLLMProvider } from '../ai-service/types.js';
export type ClusterType = 'topic' | 'event' | 'entity';
export type ClusterName = {
    /** Concise human-readable name (3–6 words, title-cased). */
    name: string;
    /** One-sentence description of what content belongs in this cluster. */
    description: string;
    /** Single representative emoji for the cluster topic. */
    emoji: string;
    /**
     * Structural classification:
     * - "event": time-bounded burst (≤14 days, ≥5 items)
     * - "entity": centred on a specific named real-world entity
     * - "topic": persistent, recurring subject area
     */
    clusterType: ClusterType;
    /**
     * Suggested hierarchy depth.
     * 0 = top-level, 1 = sub-cluster of a broader topic.
     */
    suggestedDepth: 0 | 1;
};
export type ClusterNamingContext = {
    /** Earliest item timestamp in the cluster. */
    firstItemAt?: Date;
    /** Most recent item timestamp in the cluster. */
    lastItemAt?: Date;
    /** Up to 10 representative named entities from cluster members. */
    keyEntities?: string[];
};
/**
 * Generate a human-readable name and metadata for a content cluster.
 *
 * @param sampleTitles - Up to 10 representative article/document titles.
 * @param provider - LLM provider to use. Defaults to `createLLMProvider({ temperature: 0.4 })`.
 * @param existingName - Current cluster name, if any (used for refinement).
 * @param context - Optional temporal and entity context for better classification.
 * @returns Structured cluster name with type and depth metadata.
 */
export declare function nameCluster(sampleTitles: string[], provider?: StructuredLLMProvider, existingName?: string, context?: ClusterNamingContext, config?: LLMProviderConfig): Promise<ClusterName | ProviderFailure>;
//# sourceMappingURL=cluster-naming.d.ts.map