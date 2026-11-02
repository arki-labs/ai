import { isStepCount, streamText, tool } from 'ai';
import { modelSchema } from '../ai-service/model-schema.js';
import { finishFailure, providerFailure } from '../ai-service/provider-failure.js';
import { aiTelemetry } from '../ai-service/telemetry.js';
import { debugRuntime } from '../debug.js';
import { Cancelled } from '../failures.js';
import { runAgentTool } from './tool.js';
function errorMessage(error) {
    return error instanceof Error ? error.message : String(error);
}
/**
 * One neutral tool as an AI-SDK tool: gets the run's abort signal, its result is checked, and a
 * returned failure reaches `onFailure` with the tool call's id.
 */
function toAiSdkTool(agentTool, onFailure) {
    return tool({
        description: agentTool.description,
        inputSchema: modelSchema(agentTool.inputSchema, `tool "${agentTool.name}"`),
        execute: (input, { abortSignal, toolCallId }) => runAgentTool(agentTool, input, abortSignal, failure => onFailure?.(toolCallId, failure)),
    });
}
/**
 * Convert neutral `AgentTool`s into an AI-SDK `ToolSet` (auto-executed inside the loop).
 * `onFailure` hears each tool call that returned a failure from `@arki/failure`.
 */
export function toAiSdkToolSet(tools, onFailure) {
    if (!tools || tools.length === 0)
        return undefined;
    return Object.fromEntries(tools.map(agentTool => [agentTool.name, toAiSdkTool(agentTool, onFailure)]));
}
/** The provider and model names a failure of this runtime carries. */
function modelNames(model) {
    return typeof model === 'string' ? { provider: 'gateway', model } : { provider: model.provider, model: model.modelId };
}
export function createAiSdkRuntime(options) {
    const defaultMaxSteps = options.defaultMaxSteps ?? 8;
    const names = modelNames(options.model);
    return {
        async *runToolLoop(input) {
            const { signal } = input;
            const call = { ...names, signal };
            const maxSteps = input.maxSteps ?? defaultMaxSteps;
            debugRuntime.debug('runToolLoop start (maxSteps={maxSteps}, tools={tools})', {
                maxSteps,
                tools: input.tools?.length ?? 0,
            });
            yield { type: 'run:start' };
            if (signal?.aborted) {
                yield { type: 'run:error', failure: Cancelled({ cause: signal.reason }) };
                return;
            }
            // Tool calls whose tool returned a failure, by call id: their result becomes `tool:failure`.
            const failures = new Map();
            // The one terminal failure of the run, if any: the loop stops at the first one.
            let failure;
            try {
                const result = streamText({
                    model: options.model,
                    instructions: input.system,
                    prompt: input.prompt,
                    tools: toAiSdkToolSet(input.tools, (toolCallId, toolFailure) => failures.set(toolCallId, toolFailure)),
                    abortSignal: signal,
                    // The abort check stops the loop between steps, so no new model call starts.
                    stopWhen: [isStepCount(maxSteps), () => signal?.aborted === true],
                    ...aiTelemetry('arki.runtime.runToolLoop'),
                });
                for await (const part of result.stream) {
                    if (signal?.aborted) {
                        failure = Cancelled({ cause: signal.reason });
                        break;
                    }
                    switch (part.type) {
                        case 'text-delta': {
                            yield { type: 'text:delta', delta: part.text };
                            break;
                        }
                        case 'tool-call': {
                            yield { type: 'tool:start', tool: part.toolName, args: part.input };
                            break;
                        }
                        case 'tool-result': {
                            const toolFailure = failures.get(part.toolCallId);
                            yield toolFailure === undefined
                                ? { type: 'tool:result', tool: part.toolName, result: part.output }
                                : { type: 'tool:failure', tool: part.toolName, failure: toolFailure };
                            break;
                        }
                        case 'tool-error': {
                            yield { type: 'tool:error', tool: part.toolName, error: errorMessage(part.error) };
                            break;
                        }
                        case 'error': {
                            failure = providerFailure(part.error, call);
                            break;
                        }
                        case 'abort': {
                            failure = Cancelled({ cause: signal?.reason });
                            break;
                        }
                        case 'finish': {
                            // The last step's finish: `tool-calls` here means the step cap cut the run before an answer.
                            failure = finishFailure(part.finishReason, call);
                            break;
                        }
                        default: {
                            break;
                        }
                    }
                    if (failure)
                        break;
                }
                if (!failure && signal?.aborted)
                    failure = Cancelled({ cause: signal.reason });
                if (failure) {
                    debugRuntime.debug('runToolLoop failed ({code})', { code: failure.code });
                    yield { type: 'run:error', failure };
                    return;
                }
                const [text, usage] = await Promise.all([result.text, result.usage]);
                debugRuntime.debug('runToolLoop finish (chars={chars}, totalTokens={totalTokens})', {
                    chars: text.length,
                    totalTokens: usage.totalTokens,
                });
                yield {
                    type: 'run:finish',
                    text,
                    usage: {
                        inputTokens: usage.inputTokens,
                        outputTokens: usage.outputTokens,
                        totalTokens: usage.totalTokens,
                    },
                };
            }
            catch (error) {
                const thrown = providerFailure(error, call);
                debugRuntime.debug('runToolLoop failed ({code})', { code: thrown.code });
                yield { type: 'run:error', failure: thrown };
            }
        },
    };
}
//# sourceMappingURL=ai-sdk-runtime.js.map