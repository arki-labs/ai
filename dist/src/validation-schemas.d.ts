/**
 * The runtime schemas behind the `./validation` types. Internal: the package parses with them, and
 * `@arki/ai/zod` offers them to callers. Each one is locked to its TS type in `zod.test.ts`.
 */
import { z } from '@arki/contracts';
/**
 * QDrant configuration validation
 */
export declare const qdrantConfigSchema: z.ZodObject<{
    url: z.ZodURL;
    apiKey: z.ZodOptional<z.ZodString>;
    collectionName: z.ZodString;
    vectorSize: z.ZodOptional<z.ZodNumber>;
    createCollectionIfNotExists: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
/**
 * Vector search provider configuration validation
 */
export declare const vectorProviderConfigSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"qdrant">;
    embeddingProvider: z.ZodUnknown;
    config: z.ZodObject<{
        url: z.ZodURL;
        apiKey: z.ZodOptional<z.ZodString>;
        collectionName: z.ZodString;
        vectorSize: z.ZodOptional<z.ZodNumber>;
        createCollectionIfNotExists: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"mock">;
    embeddingProvider: z.ZodUnknown;
    config: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"pinecone">;
    embeddingProvider: z.ZodUnknown;
    config: z.ZodObject<{
        apiKey: z.ZodString;
        environment: z.ZodString;
        indexName: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"weaviate">;
    embeddingProvider: z.ZodUnknown;
    config: z.ZodObject<{
        url: z.ZodURL;
        apiKey: z.ZodOptional<z.ZodString>;
        className: z.ZodString;
    }, z.core.$strip>;
}, z.core.$strip>], "type">;
/**
 * Settings shared by search requests and query-less search configuration.
 */
export declare const searchSettingsSchema: z.ZodObject<{
    mode: z.ZodOptional<z.ZodEnum<{
        hybrid: "hybrid";
        keyword: "keyword";
        semantic: "semantic";
    }>>;
    limit: z.ZodOptional<z.ZodNumber>;
    offset: z.ZodOptional<z.ZodNumber>;
    scoreThreshold: z.ZodOptional<z.ZodNumber>;
    highlightTerms: z.ZodOptional<z.ZodBoolean>;
    includeMetadata: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
/** A complete search request, including the query and optional payload filters. */
export declare const searchOptionsSchema: z.ZodObject<{
    mode: z.ZodOptional<z.ZodEnum<{
        hybrid: "hybrid";
        keyword: "keyword";
        semantic: "semantic";
    }>>;
    limit: z.ZodOptional<z.ZodNumber>;
    offset: z.ZodOptional<z.ZodNumber>;
    scoreThreshold: z.ZodOptional<z.ZodNumber>;
    highlightTerms: z.ZodOptional<z.ZodBoolean>;
    includeMetadata: z.ZodOptional<z.ZodBoolean>;
    query: z.ZodString;
    filters: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>;
/**
 * Provider selection and generation settings for a RAG pipeline.
 */
export declare const ragServiceConfigSchema: z.ZodObject<{
    provider: z.ZodEnum<{
        anthropic: "anthropic";
        cohere: "cohere";
        local: "local";
        openai: "openai";
    }>;
    apiKey: z.ZodOptional<z.ZodString>;
    baseUrl: z.ZodOptional<z.ZodString>;
    model: z.ZodOptional<z.ZodString>;
    temperature: z.ZodOptional<z.ZodNumber>;
    maxTokens: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
/**
 * Provider-service settings. Sanitization accepts defaults or programmatic rules.
 */
export declare const aiServiceConfigSchema: z.ZodObject<{
    model: z.ZodOptional<z.ZodString>;
    apiKey: z.ZodOptional<z.ZodString>;
    temperature: z.ZodOptional<z.ZodNumber>;
    maxRetries: z.ZodOptional<z.ZodNumber>;
    sanitize: z.ZodOptional<z.ZodUnion<readonly [z.ZodBoolean, z.ZodObject<{
        maxInputLength: z.ZodOptional<z.ZodNumber>;
        detectPromptInjection: z.ZodOptional<z.ZodBoolean>;
        redactPII: z.ZodOptional<z.ZodBoolean>;
        stripDangerousCharacters: z.ZodOptional<z.ZodBoolean>;
        normalizeWhitespace: z.ZodOptional<z.ZodBoolean>;
        customInjectionPatterns: z.ZodOptional<z.ZodArray<z.ZodObject<{
            pattern: z.ZodInstanceOf<RegExp>;
            description: z.ZodString;
        }, z.core.$strip>>>;
        customPIIPatterns: z.ZodOptional<z.ZodArray<z.ZodObject<{
            pattern: z.ZodInstanceOf<RegExp>;
            description: z.ZodString;
            replacement: z.ZodString;
        }, z.core.$strip>>>;
    }, z.core.$strip>]>>;
}, z.core.$strip>;
/**
 * Generation options validation
 */
export declare const generationOptionsSchema: z.ZodObject<{
    temperature: z.ZodOptional<z.ZodNumber>;
    maxTokens: z.ZodOptional<z.ZodNumber>;
    maxRetries: z.ZodOptional<z.ZodNumber>;
    systemPrompt: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
/**
 * Document indexing validation
 */
export declare const documentSchema: z.ZodObject<{
    id: z.ZodString;
    text: z.ZodString;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>;
export declare const documentsSchema: z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    text: z.ZodString;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>>;
/**
 * Chat message validation
 */
export declare const chatMessageSchema: z.ZodObject<{
    id: z.ZodString;
    role: z.ZodEnum<{
        assistant: "assistant";
        system: "system";
        user: "user";
    }>;
    content: z.ZodString;
    timestamp: z.ZodOptional<z.ZodDate>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>;
//# sourceMappingURL=validation-schemas.d.ts.map