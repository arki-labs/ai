import type { AgentTool, ToolFailure } from './types.js';
/**
 * Defines an `AgentTool` with its types inferred: `execute`'s `input` from `inputSchema`, and
 * its return from `output` when the tool declares one.
 *
 * ```ts
 * const weather = defineAgentTool({
 *   name: 'weather',
 *   description: 'Current temperature for a city.',
 *   inputSchema: z.object({ city: z.string() }),
 *   output: z.object({ celsius: z.number() }),
 *   async execute({ city }, { signal }) {
 *     const response = await fetch(`https://example.com/weather/${city}`, { signal });
 *     return { celsius: Number(await response.text()) };
 *   },
 * });
 * ```
 */
export declare function defineAgentTool<TInput, TOutput>(agentTool: AgentTool<TInput, TOutput>): AgentTool<TInput, TOutput>;
/**
 * The reason a signal aborted with. Old `AbortSignal` polyfills (some React Native builds) have
 * no `reason`, so this falls back to an `AbortError`.
 */
export declare function abortReason(signal: AbortSignal): unknown;
/**
 * Runs one tool call the way every runtime adapter must: refuses to start once `signal` has
 * aborted, hands `signal` to the tool, and checks the result against the tool's `output`.
 * A returned failure skips that check: it reaches `onFailure`, and the model gets
 * `{ error: { code, message, remediation, data } }`.
 *
 * @internal Shared by the runtime adapters; not part of the public barrel.
 */
export declare function runAgentTool(agentTool: AgentTool, input: unknown, signal?: AbortSignal, onFailure?: (failure: ToolFailure) => void): Promise<unknown>;
//# sourceMappingURL=tool.d.ts.map