/**
 * Rate Limiter for API calls
 * Implements token bucket algorithm with sliding window
 */
import { RateLimited } from '../failures.js';
export type RateLimiterConfig = {
    maxRequests: number;
    windowMs: number;
    maxRetries?: number;
    retryDelayMs?: number;
};
export declare class RateLimiter {
    private requests;
    private readonly config;
    constructor(config: RateLimiterConfig);
    /**
     * Execute a function with rate limiting. Returns the function's value, or `RateLimited` when no
     * slot frees up within `maxRetries` waits. A busy limit is an answer the caller branches on, so it
     * is returned, not thrown.
     */
    execute<T>(key: string, fn: () => Promise<T>): Promise<T | RateLimited>;
    /**
     * Check if a request can proceed
     */
    private checkLimit;
    /**
     * Calculate how long to wait before retrying
     */
    private getRetryAfterMs;
    /**
     * Delay execution
     */
    private delay;
    /**
     * Reset rate limit for a specific key
     */
    reset(key: string): void;
    /**
     * Reset all rate limits
     */
    resetAll(): void;
    /**
     * Get current usage for a key
     */
    getUsage(key: string): {
        used: number;
        remaining: number;
        resetInMs: number;
    };
}
/**
 * Create a rate-limited wrapper for any async function. The wrapper returns the function's value,
 * or `RateLimited` when the limit stays busy.
 */
export declare function createRateLimitedFunction<TArgs extends unknown[], TResult>(fn: (...args: TArgs) => Promise<TResult>, config: RateLimiterConfig): (...args: TArgs) => Promise<TResult | RateLimited>;
export declare const rateLimiters: {
    openai: RateLimiter;
    anthropic: RateLimiter;
    groq: RateLimiter;
    google: RateLimiter;
    mistral: RateLimiter;
    openrouter: RateLimiter;
    embedding: RateLimiter;
    vectorSearch: RateLimiter;
};
//# sourceMappingURL=rate-limiter.d.ts.map