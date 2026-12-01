/**
 * The Zod schemas of the SSE wire. They live apart from `sse.ts` so its public `.d.ts` names no Zod type
 * (`TYPES_E001`): `sse.ts` imports them as values only, which the declaration emit drops.
 */
import { z } from 'zod';
/** JSON text, parsed. Text that is not JSON is a schema issue like any other, so `parse` returns `InvalidInput`. */
export declare const jsonTextSchema: z.ZodPipe<z.ZodString, z.ZodTransform<unknown, string>>;
/** One `RuntimeWireEvent` (`sse.ts`). A two-way type test in `sse.test.ts` locks it to the type. */
export declare const runtimeWireEventSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"run:start">;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"text:delta">;
    delta: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"tool:start">;
    tool: z.ZodString;
    args: z.ZodUnknown;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"tool:result">;
    tool: z.ZodString;
    result: z.ZodUnknown;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"tool:failure">;
    tool: z.ZodString;
    failure: z.ZodPipe<z.ZodObject<{
        code: z.ZodString;
        message: z.ZodString;
        remediation: z.ZodOptional<z.ZodString>;
        data: z.ZodUnknown;
    }, z.core.$strip>, z.ZodTransform<{
        code: string;
        message: string;
        data: unknown;
        remediation: string | undefined;
    }, {
        code: string;
        message: string;
        remediation?: string | undefined;
        data: unknown;
    }>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"tool:error">;
    tool: z.ZodString;
    error: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"run:finish">;
    text: z.ZodString;
    usage: z.ZodOptional<z.ZodObject<{
        inputTokens: z.ZodOptional<z.ZodNumber>;
        outputTokens: z.ZodOptional<z.ZodNumber>;
        totalTokens: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"run:error">;
    failure: z.ZodUnknown;
}, z.core.$strip>], "type">;
//# sourceMappingURL=sse-schemas.d.ts.map