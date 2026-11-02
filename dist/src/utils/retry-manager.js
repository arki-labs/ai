/**
 * Retry Manager with exponential backoff
 * Handles automatic retries for failed operations
 */
import { getErrorMessage } from '../errors.js';
export class RetryManager {
    config;
    retryableErrors;
    onRetry;
    constructor(config = {}) {
        this.config = {
            maxAttempts: config.maxAttempts ?? 3,
            initialDelayMs: config.initialDelayMs ?? 1000,
            maxDelayMs: config.maxDelayMs ?? 30_000,
            backoffMultiplier: config.backoffMultiplier ?? 2,
            jitterEnabled: config.jitterEnabled ?? true,
        };
        this.retryableErrors = config.retryableErrors ?? [
            'ECONNRESET',
            'ETIMEDOUT',
            'ECONNREFUSED',
            'ENOTFOUND',
            '429', // Too Many Requests
            '500', // Internal Server Error
            '502', // Bad Gateway
            '503', // Service Unavailable
            '504', // Gateway Timeout
        ];
        this.onRetry = config.onRetry;
    }
    /**
     * Execute a function with automatic retry
     */
    async execute(fn, customConfig) {
        const config = { ...this.config, ...customConfig };
        let lastError;
        let totalDelayMs = 0;
        for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
            try {
                const data = await fn();
                return {
                    success: true,
                    data,
                    attempts: attempt,
                    totalDelayMs,
                };
            }
            catch (error) {
                lastError = error;
                // Check if error is retryable
                if (!this.isRetryableError(lastError)) {
                    return {
                        success: false,
                        error: lastError,
                        attempts: attempt,
                        totalDelayMs,
                    };
                }
                // Last attempt failed
                if (attempt === config.maxAttempts) {
                    return {
                        success: false,
                        error: lastError,
                        attempts: attempt,
                        totalDelayMs,
                    };
                }
                // Calculate delay with exponential backoff
                const delayMs = this.calculateDelay(attempt, config);
                totalDelayMs += delayMs;
                // Callback before retry
                if (this.onRetry) {
                    this.onRetry(attempt, lastError, delayMs);
                }
                // Wait before retrying
                await this.delay(delayMs);
            }
        }
        return {
            success: false,
            error: lastError || new Error('Retry failed'),
            attempts: config.maxAttempts,
            totalDelayMs,
        };
    }
    /**
     * Execute multiple operations with individual retry logic
     */
    async executeBatch(operations, customConfig) {
        return Promise.all(operations.map(op => this.execute(op, customConfig)));
    }
    /**
     * Check if an error is retryable
     */
    isRetryableError(error) {
        const errorMessage = getErrorMessage(error).toLowerCase();
        const errorCode = error.code || '';
        return this.retryableErrors.some(retryable => {
            const retryableLower = retryable.toLowerCase();
            return (errorMessage.includes(retryableLower) ||
                errorCode.toLowerCase().includes(retryableLower));
        });
    }
    /**
     * Calculate delay with exponential backoff and optional jitter
     */
    calculateDelay(attempt, config) {
        // Calculate base delay with exponential backoff
        let delayMs = Math.min(config.initialDelayMs * Math.pow(config.backoffMultiplier, attempt - 1), config.maxDelayMs);
        // Add jitter if enabled
        if (config.jitterEnabled) {
            const jitter = Math.random() * 0.3; // 0% to 30% jitter
            delayMs = delayMs * (1 + jitter);
        }
        return Math.floor(delayMs);
    }
    /**
     * Delay execution
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
/**
 * Create a retry-enabled wrapper for any async function
 */
export function withRetry(fn, config) {
    const retryManager = new RetryManager(config);
    return async (...args) => {
        const result = await retryManager.execute(() => fn(...args));
        if (!result.success) {
            throw result.error ?? new Error('Retry failed');
        }
        return result.data;
    };
}
/**
 * Global retry manager with default configuration
 */
export const defaultRetryManager = new RetryManager({
    maxAttempts: 3,
    initialDelayMs: 1000,
    maxDelayMs: 10_000,
    backoffMultiplier: 2,
    jitterEnabled: true,
});
/**
 * Decorator for adding retry logic to class methods
 */
export function Retryable(config) {
    return function (_target, _propertyKey, descriptor) {
        const originalMethod = descriptor.value;
        const retryManager = new RetryManager(config);
        descriptor.value = async function (...args) {
            const result = await retryManager.execute(() => originalMethod.apply(this, args));
            if (!result.success) {
                throw result.error ?? new Error('Retry failed');
            }
            return result.data;
        };
        return descriptor;
    };
}
//# sourceMappingURL=retry-manager.js.map