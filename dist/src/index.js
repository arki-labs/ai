/**
 * @arki/ai - Comprehensive AI, RAG, and Vector Search Library
 * Provides reusable AI infrastructure for all Arki projects
 */
// Error handling
export { AIError, EmbeddingError, VectorSearchError, GenerationError, ValidationError, ConfigurationError, ToolOutputError, isAIError, getErrorMessage, } from './errors.js';
// Expected failures, returned (not thrown)
export { AllProvidersFailed, BudgetExceeded, Cancelled, CIRCUIT_OPEN_REASONS, CircuitOpen, ConnectionLost, ContentFiltered, FlowNodeFailed, FlowStepLimitReached, FlowTimedOut, IncompleteGeneration, InputBlocked, InvalidOutput, isProviderFailure, KeywordSearchUnavailable, NoProviderConfigured, PROVIDER_FAILURES, PROVIDER_PROBLEMS, ProviderFailed, ProviderUnauthorized, ProviderUnavailable, RateLimited, UngroundedOutput, VectorStoreUnavailable, } from './failures.js';
// Input validation
export { qdrantConfigSchema, vectorProviderConfigSchema, searchSettingsSchema, searchOptionsSchema, ragServiceConfigSchema, aiServiceConfigSchema, generationOptionsSchema, documentSchema, documentsSchema, chatMessageSchema, } from './validation-schemas.js';
export {} from './validation.js';
// Vector search providers and interfaces
export { QdrantVectorProvider, MockVectorProvider, createVectorSearchProvider, createVectorIndex, runVectorReconciliation, ROW_CAP_PER_RUN, TOMBSTONE_CAP_PER_RUN, } from './vector-search/index.js';
// Semantic search service and utilities
export { SemanticSearchService, SearchAnalyticsCollector, InMemorySearchCache, RedisSearchCache, searchAnalyticsExportSchema, } from './semantic-search/index.js';
// AI service utilities and providers
export { 
// OpenAI and Anthropic services
OpenAIService, AnthropicService, 
// Local-first LLM service (default per @arki/ai/AGENTS.md LAW 1)
OllamaService, 
// New LLM provider services
GroqService, createGroqService, GoogleService, createGoogleService, MistralService, createMistralService, OpenRouterService, createOpenRouterService, 
// Provider router for multi-provider rotation and fallback
ProviderRouter, createProviderRouter, createDefaultProviderRouter, 
// Provider-agnostic factory and interface
createLLMProvider, DEFAULT_ANTHROPIC_MODEL, LLM_PROVIDERS, resolveLlmModel, resolveLlmProvider, 
// Provider check
DEFAULT_PROBE_TIMEOUT_MS, probeLLMProvider, } from './ai-service/index.js';
// Environment configuration
export { env } from './env.js';
// Higher-level AI capabilities (provider-agnostic, schema-validated)
export { classifyIntent, nameCluster, analyzeContent, ContentAnalysisSchema, classifyConnection, } from './capabilities/index.js';
// Flow orchestration utilities
export { Flow, FlowError, createFlow, } from './orchestration/index.js';
// Agent-runtime adapter layer (swappable tool-loop backends behind one neutral contract).
// P0 ships the AI-SDK backend; Mastra/LangGraph/TanStack adapters follow the same interface.
// See docs/arki/research/ai/adapter-layer-proposal.md
export { createAiSdkRuntime, defineAgentTool, fetchRuntimeEventStream, initialRuntimeUiState, readRuntimeEventStream, RUNTIME_FAILURES, runtimeEventReducer, toAiSdkToolSet, toRuntimeEventStreamResponse, } from './runtime/index.js';
// Cost management utilities
export { 
// Constants
BUDGET_PERIODS, CIRCUIT_STATES, LLM_PRICING, DEFAULT_PRICING, DEFAULT_BUDGET_LIMITS, DEFAULT_CIRCUIT_CONFIG, BUDGET_PERIOD_DURATIONS, 
// Classes
CostEstimator, BudgetManager, CostCircuitBreaker, UserCircuitBreakerManager, 
// Instances
costEstimator, 
// Factory functions
createCostEstimator, createBudgetManager, createCostCircuitBreaker, createUserCircuitBreakerManager, 
// Utility functions
getModelPricing, hasKnownPricing, calculateLLMCost, priceOf, isLocalProvider, LOCAL_PROVIDERS, PRICE_BASES, estimateTokens, estimateTokensFromWords, getSupportedModels, getModelsByProvider, } from './cost/index.js';
//# sourceMappingURL=index.js.map