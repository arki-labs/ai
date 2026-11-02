import type { MastraModelConfig } from '@mastra/core/llm';
import { createTool } from '@mastra/core/tools';
import type { AgentRuntime, AgentTool, ToolFailure } from './runtime/types.js';
/**
 * Mastra-backed runtime (P1). Implements the SAME `AgentRuntime` contract as the AI-SDK
 * backend — the runtime choice is swappable. Adopted per founder decision "b" for Mastra's
 * platform depth (memory / evals / MCP), which stays Mastra-specific and is NOT abstracted
 * here (see docs/arki/research/ai/adapter-layer-proposal.md — over-abstraction is the #1 risk).
 *
 * `@mastra/core` is an OPTIONAL peer dependency: this module lives at the `@arki/ai/mastra`
 * subpath and is NOT re-exported from the main `@arki/ai` barrel, so consumers that don't use
 * the Mastra backend never need it installed.
 *
 * The model is a resolved AI-SDK `LanguageModel` (Mastra accepts AI-SDK models), so the same
 * LAW-1-resolved model can feed either backend.
 */
export type MastraRuntimeOptions = {
    /**
     * The model Mastra's Agent should use — either a resolved AI-SDK language model or a Mastra
     * model-router id (e.g. `'ollama/qwen3.6:latest'`). Typed as Mastra's own `MastraModelConfig`
     * because Mastra bundles its own AI-SDK provider types; `ai`'s `LanguageModel` union includes
     * a wider `string` arm that Mastra's router-id type rejects.
     */
    model: MastraModelConfig;
    name?: string;
    instructions?: string;
    defaultMaxSteps?: number;
};
/** `onFailure` hears each tool call that returned a failure from `@arki/failure`. */
export declare function toMastraTools(tools: readonly AgentTool[] | undefined, onFailure?: (toolCallId: string, failure: ToolFailure) => void): Record<string, ReturnType<typeof createTool>>;
export declare function createMastraRuntime(options: MastraRuntimeOptions): AgentRuntime;
//# sourceMappingURL=mastra.d.ts.map