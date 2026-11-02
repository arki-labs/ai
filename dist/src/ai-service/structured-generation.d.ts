/**
 * Structured Generation Utilities
 * Helper functions for common structured generation tasks
 */
import type { StandardSchemaV1 } from '@arki/schema';
import type { ProviderFailure } from '../failures.js';
import type { StructuredLLMProvider } from './types.js';
export type StructuredGenerationOptions = {
    temperature?: number;
    maxRetries?: number;
    systemPrompt?: string;
};
type StructuredSummary = {
    title: string;
    summary: string;
    keyPoints: string[];
    tags?: string[];
};
type QuestionAnswer = {
    question: string;
    answer: string;
    confidence: number;
    sources?: string[];
};
type TextClassification = {
    category: string;
    subcategory?: string;
    confidence: number;
    reasoning?: string;
};
type ExtractedEntities = {
    entities: {
        text: string;
        type: string;
        startIndex?: number;
        endIndex?: number;
    }[];
};
type SentimentAnalysis = {
    sentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
    score: number;
    emotions?: string[];
    reasoning?: string;
};
type Translation = {
    originalText: string;
    translatedText: string;
    targetLanguage: string;
    confidence?: number;
};
type GeneratedCode = {
    language: string;
    code: string;
    explanation?: string;
    dependencies?: string[];
};
/**
 * Helper class for common structured generation tasks
 */
/**
 * Helper class for common structured generation tasks.
 * Accepts any `StructuredLLMProvider` — use `createLLMProvider()` to obtain one.
 */
export declare class StructuredGenerator {
    private provider;
    constructor(provider: StructuredLLMProvider);
    /**
     * Generate a summary of text
     */
    generateSummary(text: string, options?: StructuredGenerationOptions): Promise<StructuredSummary | ProviderFailure>;
    /**
     * Answer a question based on context
     */
    answerQuestion(question: string, context: string, options?: StructuredGenerationOptions): Promise<QuestionAnswer | ProviderFailure>;
    /**
     * Classify text into categories
     */
    classifyText(text: string, categories: string[], options?: StructuredGenerationOptions): Promise<TextClassification | ProviderFailure>;
    /**
     * Extract entities from text
     */
    extractEntities(text: string, entityTypes?: string[], options?: StructuredGenerationOptions): Promise<ExtractedEntities | ProviderFailure>;
    /**
     * Analyze sentiment of text
     */
    analyzeSentiment(text: string, options?: StructuredGenerationOptions): Promise<SentimentAnalysis | ProviderFailure>;
    /**
     * Translate text to another language
     */
    translateText(text: string, targetLanguage: string, options?: StructuredGenerationOptions): Promise<Translation | ProviderFailure>;
    /**
     * Generate code based on description
     */
    generateCode(description: string, language: string, options?: StructuredGenerationOptions): Promise<GeneratedCode | ProviderFailure>;
    /**
     * Generate multiple choice questions
     */
    generateQuestions(content: string, count?: number, options?: StructuredGenerationOptions): Promise<{
        questions: {
            question: string;
            options: string[];
            correctAnswer: number;
            explanation: string;
        }[];
    } | ProviderFailure>;
    /**
     * Generate custom structured data
     */
    generateCustom<S extends StandardSchemaV1>(prompt: string, schema: S, options?: StructuredGenerationOptions): Promise<import("@arki/schema").SchemaOutput<S> | ProviderFailure>;
}
export {};
//# sourceMappingURL=structured-generation.d.ts.map