/**
 * Retry Manager with exponential backoff
 * Handles automatic retries for failed operations
 */
export type RetryConfig = {
    maxAttempts?: number;
    initialDelayMs?: number;
    maxDelayMs?: number;
    backoffMultiplier?: number;
    jitterEnabled?: boolean;
    retryableErrors?: string[];
    onRetry?: (attempt: number, error: Error, delayMs: number) => void;
};
export type RetryResult<T> = {
    success: boolean;
    data?: T;
    error?: Error;
    attempts: number;
    totalDelayMs: number;
};
export declare class RetryManager {
    private readonly config;
    private readonly retryableErrors;
    private readonly onRetry?;
    constructor(config?: RetryConfig);
    /**
     * Execute a function with automatic retry
     */
    execute<T>(fn: () => Promise<T>, customConfig?: Partial<RetryConfig>): Promise<RetryResult<T>>;
    /**
     * Execute multiple operations with individual retry logic
     */
    executeBatch<T>(operations: (() => Promise<T>)[], customConfig?: Partial<RetryConfig>): Promise<RetryResult<T>[]>;
    /**
     * Check if an error is retryable
     */
    private isRetryableError;
    /**
     * Calculate delay with exponential backoff and optional jitter
     */
    private calculateDelay;
    /**
     * Delay execution
     */
    private delay;
}
/**
 * Create a retry-enabled wrapper for any async function
 */
export declare function withRetry<TArgs extends unknown[], TResult>(fn: (...args: TArgs) => Promise<TResult>, config?: RetryConfig): (...args: TArgs) => Promise<TResult>;
/**
 * Global retry manager with default configuration
 */
export declare const defaultRetryManager: RetryManager;
/**
 * Decorator for adding retry logic to class methods
 */
export declare function Retryable(config?: RetryConfig): (_target: any, _propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
//# sourceMappingURL=retry-manager.d.ts.map