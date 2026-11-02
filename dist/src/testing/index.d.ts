import type { LLMProviderWithUsage } from '../ai-service/types.js';
/** What the fake model was asked, in the order it was asked. */
export type FakeCall = {
    /** The system prompt, or `undefined` when the call had none. */
    readonly system: string | undefined;
    /** The text of every user and assistant message, joined by newlines. */
    readonly prompt: string;
    /** The JSON Schema a structured call showed the model, or `undefined` for a text call. */
    readonly jsonSchema: unknown;
};
/** A scripted answer: a string is sent as is, anything else as its JSON text. */
export type FakeAnswer = string | Readonly<Record<string, unknown>> | readonly unknown[];
export type FakeLLMProviderOptions = {
    /**
     * The answers, in call order, or a function that picks the answer from the call. A call after
     * the last scripted answer returns `UnexpectedDefect`, so a test never reads an answer it did not write.
     */
    readonly answers: readonly FakeAnswer[] | ((call: FakeCall) => FakeAnswer);
    /** The usage every call reports. Default `{ inputTokens: 10, outputTokens: 5 }`. */
    readonly usage?: {
        readonly inputTokens: number;
        readonly outputTokens: number;
    };
    /** The provider name results and spans carry. Default `fake`. */
    readonly provider?: string;
    /** The model id results and spans carry. Default `fake-model`. */
    readonly model?: string;
};
/** The fake: a full `LLMProviderWithUsage`, plus every call it received. */
export type FakeLLMProvider = LLMProviderWithUsage & {
    readonly calls: readonly FakeCall[];
};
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
export declare function createFakeLLMProvider(options: FakeLLMProviderOptions): FakeLLMProvider;
//# sourceMappingURL=index.d.ts.map