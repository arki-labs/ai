import type { Schema } from 'ai';
import type { SchemaOutput, StandardSchemaV1 } from '@arki/schema';
/**
 * Turns a caller's Standard Schema into the schema the AI SDK sends to a model and checks the
 * model's answer with.
 *
 * - The model is shown the schema's INPUT JSON Schema, because the model writes raw JSON. A
 *   schema that transforms (`z.string().transform(Number)`) is described by what goes in.
 * - The model's JSON is then run through `parseAsync`, so the caller gets the schema's OUTPUT
 *   (the transformed value). Bad JSON becomes an explicit `UnexpectedFailure` carrying canonical input issues.
 *
 * `where` names the call site in the error thrown when the schema cannot describe itself.
 */
export declare function modelSchema<S extends StandardSchemaV1>(schema: S, where: string): Schema<SchemaOutput<S>>;
//# sourceMappingURL=model-schema.d.ts.map