/**
 * `@arki/ai/testing`: a deterministic fake model provider for tests. No HTTP, no model.
 *
 * The fake answers at the AI SDK model boundary, so everything above it runs for real: the
 * schema check of `generateStructuredData`, usage reporting, telemetry spans. Its answers are
 * scripted, never generated: a test that needs the model to reason passes or fails for the
 * wrong reason with this fake.
 */
import { simulateReadableStream } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';
import { adaptLanguageModel } from '../ai-service/factory.js';
/** The parts of the AI SDK prompt a test asserts on. */
function callOf(options) {
    const system = options.prompt.find(message => message.role === 'system');
    const prompt = options.prompt
        .flatMap(message => message.role === 'user' || message.role === 'assistant'
        ? message.content.flatMap(part => (part.type === 'text' ? [part.text] : []))
        : [])
        .join('\n');
    const format = options.responseFormat;
    return {
        system: system?.content,
        prompt,
        jsonSchema: format?.type === 'json' ? format.schema : undefined,
    };
}
/**
 * A provider that answers from a script and reports fixed usage. `generateStructuredData` still
 * parses the answer with your schema, so an answer that does not fit returns `InvalidOutput`
 * exactly as a real model's would.
 *
 * @example
 * ```ts
 * const llm = createFakeLLMProvider({ answers: [{ planet: 'Mars' }] });
 * const answer = await llm.generateStructuredResult('Name one planet.', z.object({ planet: z.string() }));
 * answer.value; // { planet: 'Mars' }
 * answer.usage; // { inputTokens: 10, outputTokens: 5 }
 * llm.calls[0]?.prompt; // 'Name one planet.'
 * ```
 */
export function createFakeLLMProvider(options) {
    const calls = [];
    const { inputTokens, outputTokens } = options.usage ?? { inputTokens: 10, outputTokens: 5 };
    const provider = options.provider ?? 'fake';
    const model = options.model ?? 'fake-model';
    const usage = {
        inputTokens: { total: inputTokens, noCache: inputTokens, cacheRead: 0, cacheWrite: 0 },
        outputTokens: { total: outputTokens, text: outputTokens, reasoning: 0 },
    };
    const finishReason = { unified: 'stop', raw: 'stop' };
    const answer = (callOptions) => {
        const call = callOf(callOptions);
        calls.push(call);
        const { answers } = options;
        let scripted;
        if (typeof answers === 'function')
            scripted = answers(call);
        else {
            scripted = answers[calls.length - 1];
            if (scripted === undefined) {
                throw new Error(`createFakeLLMProvider: call ${calls.length} has no scripted answer (${answers.length} given)`);
            }
        }
        return typeof scripted === 'string' ? scripted : JSON.stringify(scripted);
    };
    const languageModel = new MockLanguageModelV4({
        provider,
        modelId: model,
        doGenerate: callOptions => Promise.resolve({ content: [{ type: 'text', text: answer(callOptions) }], finishReason, usage, warnings: [] }),
        doStream: callOptions => Promise.resolve({
            stream: simulateReadableStream({
                initialDelayInMs: null,
                chunkDelayInMs: null,
                chunks: [
                    { type: 'stream-start', warnings: [] },
                    { type: 'text-start', id: 'fake' },
                    { type: 'text-delta', id: 'fake', delta: answer(callOptions) },
                    { type: 'text-end', id: 'fake' },
                    { type: 'finish', finishReason, usage },
                ],
            }),
        }),
    });
    const adapted = adaptLanguageModel(languageModel, {
        provider,
        model,
        temperature: 0,
        maxRetries: 0,
        deterministicSeed: undefined,
    });
    return Object.assign(adapted, { calls });
}
//# sourceMappingURL=index.js.map