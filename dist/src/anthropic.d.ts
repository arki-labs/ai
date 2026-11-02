/**
 * `@ai-sdk/anthropic`, with workspace support. Import from '@arki/ai/anthropic' instead of
 * '@ai-sdk/anthropic'.
 */
import type { AnthropicProvider, AnthropicProviderSettings } from '@ai-sdk/anthropic';
export * from '@ai-sdk/anthropic';
/**
 * `createAnthropic` that also sends `anthropic-workspace-id` when `ANTHROPIC_WORKSPACE_ID` is set.
 * A user-scoped key (`sk-ant-usr…`) must name its workspace on every request; a workspace-scoped
 * key needs nothing, and the header is left off.
 */
export declare function createAnthropic(settings?: AnthropicProviderSettings): AnthropicProvider;
/** The default provider: `ANTHROPIC_API_KEY`, plus the workspace header when configured. */
export declare const anthropic: AnthropicProvider;
//# sourceMappingURL=anthropic.d.ts.map