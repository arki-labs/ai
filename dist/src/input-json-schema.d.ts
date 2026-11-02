import type { SchemaWithJson, StandardJSONSchemaV1, StandardSchemaV1 } from '@arki/schema';
/**
 * The schema, narrowed to one that can emit JSON Schema in `target` (default draft-2020-12).
 * Throws a loud error that names `where` and the fix when it cannot, or when its conversion fails.
 */
export declare function requireJsonSchema<Input, Output>(schema: StandardSchemaV1<Input, Output>, where: string, target?: StandardJSONSchemaV1.Target): SchemaWithJson<Input, Output>;
/** The schema's input JSON Schema (what a model must write), or the loud error of {@link requireJsonSchema}. */
export declare function inputJsonSchema(schema: StandardSchemaV1, where: string): Record<string, unknown>;
//# sourceMappingURL=input-json-schema.d.ts.map