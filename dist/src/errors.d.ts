import type { StandardSchemaV1 } from '@arki/schema';
/**
 * Custom error classes for @arki/ai
 */
/**
 * Base error class for all AI-related errors. Read `code` to tell them apart.
 * @fix Read `code` and `cause`, then fix the call or the configuration that the subclass names.
 * @verify bun run test -- src/errors.test.ts
 */
export declare class AIError extends Error {
    readonly code: string;
    readonly cause?: unknown;
    constructor(message: string, code: string, cause?: unknown);
}
/**
 * Error thrown when embedding generation fails
 * @fix Check the embedding provider's key, model and dimensions, and that the service answers.
 * @verify bun run test -- src/errors.test.ts
 */
export declare class EmbeddingError extends AIError {
    constructor(message: string, cause?: unknown);
}
/**
 * Error thrown when vector search operations fail
 * @fix Check that the vector store (for example Qdrant at `QDRANT_URL`) is up and the collection exists.
 * @verify bun run test -- src/errors.test.ts
 */
export declare class VectorSearchError extends AIError {
    constructor(message: string, cause?: unknown);
}
/**
 * Error thrown when AI generation fails
 * @fix Check the provider's key and model, and that the service (for example Ollama) answers.
 * @verify bun run test -- src/errors.test.ts
 */
export declare class GenerationError extends AIError {
    constructor(message: string, cause?: unknown);
}
/**
 * Error thrown when input validation fails
 * @fix Read `validationErrors`, then change the input so each field passes its schema.
 * @verify bun run test -- src/errors.test.ts
 */
export declare class ValidationError extends AIError {
    readonly validationErrors?: {
        field: string;
        message: string;
    }[] | undefined;
    constructor(message: string, validationErrors?: {
        field: string;
        message: string;
    }[] | undefined);
}
/**
 * Error thrown when API configuration is invalid
 * @fix Set the environment variable or option the message names, then start again.
 * @verify bun run test -- src/errors.test.ts
 */
export declare class ConfigurationError extends AIError {
    constructor(message: string);
}
/**
 * A tool returned a result that does not match its `output` schema. The runtime throws it in
 * place of the result, so the model never sees the bad value.
 * @fix Change the `execute` of the named tool so its result matches its `output` schema.
 * @verify bun run test -- src/runtime/ai-sdk-runtime.test.ts
 */
export declare class ToolOutputError extends AIError {
    /** The tool's name. */
    readonly tool: string;
    /** What the output schema rejected. */
    readonly issues: readonly StandardSchemaV1.Issue[];
    /** What to do about it, in one sentence. */
    readonly remediation: string;
    constructor(
    /** The tool's name. */
    tool: string, 
    /** What the output schema rejected. */
    issues: readonly StandardSchemaV1.Issue[]);
}
/**
 * Type guard to check if error is an AIError
 */
export declare function isAIError(error: unknown): error is AIError;
/**
 * Safe error message extraction
 */
export declare function getErrorMessage(error: unknown): string;
/**
 * Error logging interface (to be implemented by consumer)
 */
export type ErrorLogger = {
    logError(error: AIError): void;
    logWarning(message: string, context?: Record<string, unknown>): void;
};
//# sourceMappingURL=errors.d.ts.map