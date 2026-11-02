/**
 * Environment variable configuration for @arki/ai package
 * Using T3 Env pattern for type-safe environment variables
 */
/**
 * Defaults that must also hold when validation is skipped (`SKIP_ENV_VALIDATION=1`).
 * A skipped schema applies no zod defaults, so callers fall back to these
 * instead of silently picking a paid provider.
 */
export declare const DEFAULT_LLM_PROVIDER = "ollama";
export declare const DEFAULT_OLLAMA_BASE_URL = "http://127.0.0.1:11434";
export declare const env: Readonly<{
    DEEPGRAM_API_KEY?: string | undefined;
    OPENAI_API_KEY?: string | undefined;
    ANTHROPIC_API_KEY?: string | undefined;
    ANTHROPIC_WORKSPACE_ID?: string | undefined;
    GROQ_API_KEY?: string | undefined;
    GOOGLE_GENERATIVE_AI_API_KEY?: string | undefined;
    GOOGLE_API_KEYS?: string | undefined;
    MISTRAL_API_KEY?: string | undefined;
    OPENROUTER_API_KEY?: string | undefined;
    OLLAMA_BASE_URL: string;
    LLM_PROVIDER: "anthropic" | "google" | "groq" | "mistral" | "ollama" | "openai";
    LLM_MODEL?: string | undefined;
    AI_DETERMINISTIC_SEED?: number | undefined;
    QDRANT_URL?: string | undefined;
    QDRANT_API_KEY?: string | undefined;
}>;
//# sourceMappingURL=env.d.ts.map