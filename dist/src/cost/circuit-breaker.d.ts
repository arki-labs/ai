/**
 * Cost Circuit Breaker
 *
 * Implements the circuit breaker pattern specifically for cost protection.
 * Automatically stops operations when cost thresholds are exceeded.
 *
 * @module cost/circuit-breaker
 */
import { UnexpectedDefect } from '@arki/failure';
import type { CircuitBreakerState, CircuitState, CostCircuitConfig } from './types.js';
import { Cancelled, CircuitOpen } from '../failures.js';
/**
 * Default circuit breaker configuration.
 */
export declare const DEFAULT_CIRCUIT_CONFIG: CostCircuitConfig;
/**
 * Circuit breaker that trips based on cost thresholds.
 *
 * States:
 * - closed: Normal operation, requests flow through
 * - open: Circuit is tripped, requests are blocked
 * - half_open: Testing if service has recovered
 *
 * @example
 * ```typescript
 * const circuitBreaker = new CostCircuitBreaker({
 *   costThresholdUsd: 50,
 *   failureThreshold: 3,
 *   timeoutSeconds: 300,
 * });
 *
 * // Execute with circuit breaker protection
 * const result = await circuitBreaker.execute(() => expensiveOperation(), estimatedCost);
 * if (CircuitOpen.is(result)) return result; // the operation did not run
 * ```
 */
export declare class CostCircuitBreaker {
    private state;
    private readonly config;
    private cumulativeCost;
    constructor(config?: Partial<CostCircuitConfig>);
    /**
     * Execute an operation with circuit breaker protection.
     *
     * The operation returns its expected failures (an `@arki/failure` value), it does not throw them.
     * A returned failure counts toward `failureThreshold`, except `Cancelled` (the caller gave up)
     * and `UnexpectedDefect` (a bug, not an outage). A throw is never counted: an abort becomes
     * `Cancelled`, anything else `UnexpectedDefect`.
     *
     * @param operation - The operation to execute
     * @param estimatedCost - Estimated cost of the operation in USD
     * @returns The operation's own result (success or returned failure), `CircuitOpen` when the
     *   breaker refused to run it, or `Cancelled` / `UnexpectedDefect` when it threw
     */
    execute<T>(operation: () => Promise<T>, estimatedCost?: number): Promise<T | CircuitOpen | Cancelled | ReturnType<typeof UnexpectedDefect>>;
    /**
     * Get current circuit state.
     */
    getState(): CircuitBreakerState;
    /**
     * Get cumulative cost tracked by this circuit.
     */
    getCumulativeCost(): number;
    /**
     * Check if the circuit is currently open.
     */
    isOpen(): boolean;
    /**
     * Check if the circuit is closed (normal operation).
     */
    isClosed(): boolean;
    /**
     * Manually trip the circuit (force open).
     *
     * @param _reason - Reason for tripping (optional, for logging)
     */
    trip(_reason?: string): void;
    /**
     * Manually reset the circuit (force closed).
     */
    reset(): void;
    private createInitialState;
    /** `CircuitOpen` when this call must not run; trips the breaker when the call would cross the cost threshold. */
    private refusalFor;
    private openFailure;
    private checkTimeout;
    private recordSuccess;
    private recordFailure;
}
/**
 * Manages circuit breakers per user.
 *
 * Provides isolated circuit breaker instances for each user,
 * preventing one user's issues from affecting others.
 *
 * @example
 * ```typescript
 * const manager = new UserCircuitBreakerManager({
 *   costThresholdUsd: 100,
 *   timeoutSeconds: 300,
 * });
 *
 * // Get user-specific circuit breaker
 * const userCircuit = manager.getForUser(userId);
 * await userCircuit.execute(() => operation(), cost);
 * ```
 */
export declare class UserCircuitBreakerManager {
    private readonly circuits;
    private readonly config;
    constructor(config?: Partial<CostCircuitConfig>);
    /**
     * Get or create circuit breaker for a user.
     *
     * @param userId - User identifier
     * @returns User's circuit breaker
     */
    getForUser(userId: string): CostCircuitBreaker;
    /**
     * Reset circuit breaker for a user.
     *
     * @param userId - User identifier
     */
    resetUser(userId: string): void;
    /**
     * Remove circuit breaker for a user (cleanup).
     *
     * @param userId - User identifier
     */
    removeUser(userId: string): void;
    /**
     * Get all users with open circuits.
     *
     * @returns Array of user IDs with open circuits
     */
    getOpenCircuits(): string[];
    /**
     * Get status of all circuit breakers.
     */
    getAllStatus(): {
        userId: string;
        state: CircuitState;
        cumulativeCost: number;
    }[];
}
/**
 * Create a cost circuit breaker.
 *
 * @param config - Configuration options
 * @returns Configured circuit breaker
 */
export declare function createCostCircuitBreaker(config?: Partial<CostCircuitConfig>): CostCircuitBreaker;
/**
 * Create a user circuit breaker manager.
 *
 * @param config - Configuration options
 * @returns Configured manager
 */
export declare function createUserCircuitBreakerManager(config?: Partial<CostCircuitConfig>): UserCircuitBreakerManager;
//# sourceMappingURL=circuit-breaker.d.ts.map