/**
 * Content Analysis Capability
 *
 * Extracts multi-level summaries, key takeaways, named entities, topic tags,
 * reading metadata, and a rewritten title from any long-form text content.
 *
 * Designed for newsletters and articles but applicable to any dense prose.
 */
import { z } from '@arki/contracts';
import type { LLMProviderConfig } from '../ai-service/factory.js';
import type { ProviderFailure } from '../failures.js';
import type { StructuredLLMProvider } from '../ai-service/types.js';
export type ContentType = 'newsletter' | 'article' | 'research' | 'tutorial' | 'opinion' | 'news' | 'other';
export type ContentCategory = 'technology' | 'business' | 'science' | 'health' | 'politics' | 'culture' | 'finance' | 'education' | 'sports' | 'other';
export type ImportanceLevel = 'critical' | 'high' | 'medium' | 'low';
export type EntityType = 'person' | 'organization' | 'product' | 'location' | 'concept';
export type ContentAnalysis = {
    /** One-sentence summary — the single most important thing to know. */
    summaryTldr?: string;
    /** 2–3 sentence summary covering the main argument, evidence, and conclusion. */
    summaryStandard: string;
    /** Full breakdown: context, core claims, evidence, implications, and caveats. */
    summaryDetailed?: string;
    /** Table of contents: one entry per logical section. */
    toc?: {
        heading: string;
        keyPoint: string;
        estimatedReadTime?: string;
    }[];
    /** Concrete, actionable insights worth remembering. */
    takeaways?: {
        text: string;
        importance: ImportanceLevel;
        category: string;
    }[];
    /** Named entities central to the content. */
    entities?: {
        name: string;
        type: EntityType;
        context: string;
    }[];
    /** A clearer, more specific title. */
    rewrittenTitle: string;
    /** Primary content format. */
    contentType?: ContentType;
    /** 3–5 lowercase topic tags. */
    topics: string[];
    /** Single best-fit category. */
    category?: ContentCategory;
    /** Estimated reading time in minutes. */
    readingTimeMinutes?: number;
    /** Technical complexity (1 = very accessible, 10 = expert-only). */
    complexityScore?: number;
};
export declare const ContentAnalysisSchema: z.ZodObject<{
    summaryTldr: z.ZodOptional<z.ZodString>;
    summaryStandard: z.ZodString;
    summaryDetailed: z.ZodOptional<z.ZodString>;
    toc: z.ZodOptional<z.ZodArray<z.ZodObject<{
        heading: z.ZodString;
        keyPoint: z.ZodString;
        estimatedReadTime: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    takeaways: z.ZodOptional<z.ZodArray<z.ZodObject<{
        text: z.ZodString;
        importance: z.ZodEnum<{
            critical: "critical";
            high: "high";
            low: "low";
            medium: "medium";
        }>;
        category: z.ZodString;
    }, z.core.$strip>>>;
    entities: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodEnum<{
            concept: "concept";
            location: "location";
            organization: "organization";
            person: "person";
            product: "product";
        }>;
        context: z.ZodString;
    }, z.core.$strip>>>;
    rewrittenTitle: z.ZodString;
    contentType: z.ZodOptional<z.ZodEnum<{
        article: "article";
        news: "news";
        newsletter: "newsletter";
        opinion: "opinion";
        other: "other";
        research: "research";
        tutorial: "tutorial";
    }>>;
    topics: z.ZodArray<z.ZodString>;
    category: z.ZodOptional<z.ZodEnum<{
        business: "business";
        culture: "culture";
        education: "education";
        finance: "finance";
        health: "health";
        other: "other";
        politics: "politics";
        science: "science";
        sports: "sports";
        technology: "technology";
    }>>;
    readingTimeMinutes: z.ZodOptional<z.ZodNumber>;
    complexityScore: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
/**
 * Extract structured intelligence from long-form text content.
 *
 * @param text - The full content text (will be truncated at 40,000 chars).
 * @param title - The original content title.
 * @param wordCount - Approximate word count (used in prompt context).
 * @param provider - LLM provider to use. Defaults to `createLLMProvider({ temperature: 0.3 })`.
 * @returns Structured content analysis with summaries, takeaways, entities, and metadata.
 */
export declare function analyzeContent(text: string, title: string, wordCount: number, provider?: StructuredLLMProvider, config?: LLMProviderConfig): Promise<ContentAnalysis | ProviderFailure>;
//# sourceMappingURL=content-analysis.d.ts.map