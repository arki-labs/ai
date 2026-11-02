/**
 * The runtime schemas `StructuredGenerator` asks the model for. Internal to `./structured-generation`, whose
 * method results are plain TS types; `@arki/ai/zod` offers `CommonSchemas` to callers, and `../zod.test.ts`
 * locks each schema to its method's result type.
 */
import { z } from '@arki/contracts';
/**
 * Common schema definitions for structured generation
 */
export declare const CommonSchemas: {
    /**
     * Summary generation schema
     */
    summary: z.ZodObject<{
        title: z.ZodString;
        summary: z.ZodString;
        keyPoints: z.ZodArray<z.ZodString>;
        tags: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>;
    /**
     * Question-Answer schema
     */
    qa: z.ZodObject<{
        question: z.ZodString;
        answer: z.ZodString;
        confidence: z.ZodNumber;
        sources: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>;
    /**
     * Classification schema
     */
    classification: z.ZodObject<{
        category: z.ZodString;
        subcategory: z.ZodOptional<z.ZodString>;
        confidence: z.ZodNumber;
        reasoning: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    /**
     * Entity extraction schema
     */
    entities: z.ZodObject<{
        entities: z.ZodArray<z.ZodObject<{
            text: z.ZodString;
            type: z.ZodString;
            startIndex: z.ZodOptional<z.ZodNumber>;
            endIndex: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    /**
     * Sentiment analysis schema
     */
    sentiment: z.ZodObject<{
        sentiment: z.ZodEnum<{
            mixed: "mixed";
            negative: "negative";
            neutral: "neutral";
            positive: "positive";
        }>;
        score: z.ZodNumber;
        emotions: z.ZodOptional<z.ZodArray<z.ZodString>>;
        reasoning: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    /**
     * Translation schema
     */
    translation: z.ZodObject<{
        originalText: z.ZodString;
        translatedText: z.ZodString;
        targetLanguage: z.ZodString;
        confidence: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>;
    /**
     * Code generation schema
     */
    code: z.ZodObject<{
        language: z.ZodString;
        code: z.ZodString;
        explanation: z.ZodOptional<z.ZodString>;
        dependencies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>;
};
//# sourceMappingURL=structured-generation-schemas.d.ts.map