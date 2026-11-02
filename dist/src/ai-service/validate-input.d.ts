import type { SchemaOutput, StandardSchemaV1 } from '@arki/schema';
/**
 * Check a provider service's own config, throwing `ValidationError` with field paths when it is wrong.
 * Internal: a bad service config is a caller bug found at construction. Outside values go through
 * `parse` from `@arki/schema`, which returns `InvalidInput`. A schema that cannot run synchronously
 * crosses this throwing adapter through `orThrow`.
 */
export declare function validateInput<S extends StandardSchemaV1>(schema: S, input: unknown, errorMessage?: string): SchemaOutput<S>;
//# sourceMappingURL=validate-input.d.ts.map