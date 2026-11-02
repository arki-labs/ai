/**
 * The runtime schemas behind the sanitizer types in `./types`. `./types` holds the source types, so the
 * safety types carry no Zod; `zod.test.ts` locks each schema to its type.
 */
import { z } from '@arki/contracts';
/**
 * A pattern used for detecting issues in input.
 */
export declare const detectionPatternSchema: z.ZodObject<{
    pattern: z.ZodInstanceOf<RegExp>;
    description: z.ZodString;
}, z.core.$strip>;
/**
 * A pattern for PII detection with replacement text.
 */
export declare const piiPatternSchema: z.ZodObject<{
    pattern: z.ZodInstanceOf<RegExp>;
    description: z.ZodString;
    replacement: z.ZodString;
}, z.core.$strip>;
/**
 * Programmatic configuration for the base input sanitizer, including RegExp rules.
 */
export declare const sanitizerConfigSchema: z.ZodObject<{
    maxInputLength: z.ZodOptional<z.ZodNumber>;
    detectPromptInjection: z.ZodOptional<z.ZodBoolean>;
    redactPII: z.ZodOptional<z.ZodBoolean>;
    stripDangerousCharacters: z.ZodOptional<z.ZodBoolean>;
    normalizeWhitespace: z.ZodOptional<z.ZodBoolean>;
    customInjectionPatterns: z.ZodOptional<z.ZodArray<z.ZodObject<{
        pattern: z.ZodInstanceOf<RegExp>;
        description: z.ZodString;
    }, z.core.$strip>>>;
    customPIIPatterns: z.ZodOptional<z.ZodArray<z.ZodObject<{
        pattern: z.ZodInstanceOf<RegExp>;
        description: z.ZodString;
        replacement: z.ZodString;
    }, z.core.$strip>>>;
}, z.core.$strip>;
//# sourceMappingURL=schemas.d.ts.map