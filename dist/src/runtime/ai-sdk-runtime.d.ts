import type { LanguageModel, ToolSet } from 'ai';
import type { AgentRuntime, AgentTool, ToolFailure } from './types.js';
/**
 * AI-SDK-backed runtime — the P0 default. Zero new dependencies: `@arki/ai` already wraps the
 * Vercel AI SDK (`@arki/ai/sdk` is `export * from 'ai'`). This is runtime "Arm A" from the
 * bake-off, lifted behind the neutral `AgentRuntime` contract.
 *
 * Cross-cutting `@arki/ai` concerns (LAW-1 provider precedence, cost, safety) compose around
 * this adapter; the caller supplies a resolved AI-SDK `LanguageModel`.
 *
 * Tracing uses the AI SDK's own telemetry (`aiTelemetry`, the same helper the AI services
 * use): when an OpenTelemetry tracer provider is registered, `@ai-sdk/otel` emits one `step N`
 * span per model step and one `execute_tool <name>` span per tool call. With no tracer provider,
 * or with `AI_TELEMETRY=off`, nothing is recorded.
 */
export type AiSdkRuntimeOptions = {
    /** A resolved AI-SDK language model (e.g. `ollama('qwen3.6')` under LAW-1). */
    model: LanguageModel;
    /** Default agent-iteration cap when a run does not specify `maxSteps`. */
    defaultMaxSteps?: number;
};
/**
 * Convert neutral `AgentTool`s into an AI-SDK `ToolSet` (auto-executed inside the loop).
 * `onFailure` hears each tool call that returned a failure from `@arki/failure`.
 */
export declare function toAiSdkToolSet(tools: readonly AgentTool[] | undefined, onFailure?: (toolCallId: string, failure: ToolFailure) => void): ToolSet | undefined;
export declare function createAiSdkRuntime(options: AiSdkRuntimeOptions): AgentRuntime;
//# sourceMappingURL=ai-sdk-runtime.d.ts.map