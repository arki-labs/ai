/**
 * Budget Manager
 *
 * Generic budget tracking and enforcement for LLM operations.
 * Uses a KV store for persistence across multiple periods.
 *
 * @module cost/budget-manager
 */
import { BudgetExceeded } from '../failures.js';
import type { BudgetConfig, BudgetLimits, BudgetPeriod, KVStore, SpendMetadata } from './types.js';
/**
 * Standard budget periods with their durations in seconds.
 */
export declare const BUDGET_PERIOD_DURATIONS: {
    readonly hourly: 3600;
    readonly daily: 86400;
    readonly monthly: 2592000;
};
/**
 * Conservative default limits (in USD).
 * Applications should override these based on their needs.
 */
export declare const DEFAULT_BUDGET_LIMITS: BudgetLimits;
/**
 * Manages user budgets across multiple time periods.
 *
 * Provides budget checking, spend recording, and enforcement
 * using a pluggable KV store for persistence.
 *
 * @example
 * ```typescript
 * const budgetManager = new BudgetManager(kvStore, {
 *   limits: { hourly: 5, daily: 50, monthly: 500 },
 *   keyPrefix: 'myapp:budget',
 * });
 *
 * // Check if operation is within budget
 * const exceeded = await budgetManager.checkBudget(userId, estimatedCost);
 * if (BudgetExceeded.is(exceeded)) return exceeded;
 *
 * // Record actual spend after operation
 * await budgetManager.recordSpend(userId, actualCost, metadata);
 * ```
 */
export declare class BudgetManager<TPeriod extends string = BudgetPeriod> {
    private readonly kv;
    private readonly limits;
    private readonly periods;
    private readonly keyPrefix;
    private readonly periodDurations;
    /** The tail of the write chain per spend key, so two `recordSpend` calls never read the same old total. */
    private readonly spendWrites;
    constructor(kv: KVStore, config: BudgetConfig<TPeriod>);
    /**
     * Check if a user has sufficient budget for an operation.
     *
     * An exhausted budget is an answer the caller must branch on, so it is returned, not thrown.
     *
     * @param userId - User identifier
     * @param estimatedCostUsd - Estimated cost in USD
     * @returns Nothing when every period has room, or `BudgetExceeded` for the first period that would be exceeded
     */
    checkBudget(userId: string, estimatedCostUsd: number): Promise<BudgetExceeded | undefined>;
    /**
     * Get the remaining budget for a user.
     *
     * @param userId - User identifier
     * @returns Minimum remaining budget across all periods (in USD)
     */
    getRemainingBudget(userId: string): Promise<number>;
    /**
     * Record a spend for a user.
     *
     * @param userId - User identifier
     * @param costUsd - Cost in USD
     * @param metadata - Optional spend metadata
     */
    recordSpend(userId: string, costUsd: number, metadata?: SpendMetadata): Promise<void>;
    /**
     * Get current spend for a user in a specific period.
     *
     * @param userId - User identifier
     * @param period - Budget period
     * @returns Current spend in USD
     */
    getCurrentSpend(userId: string, period: TPeriod): Promise<number>;
    /**
     * Get spend breakdown across all periods.
     *
     * @param userId - User identifier
     * @returns Spend by period
     */
    getSpendBreakdown(userId: string): Promise<Record<TPeriod, number>>;
    /**
     * Reset budget for a user in a specific period.
     *
     * @param userId - User identifier
     * @param period - Budget period to reset
     */
    resetPeriod(userId: string, period: TPeriod): Promise<void>;
    /**
     * Reset all budgets for a user.
     *
     * @param userId - User identifier
     */
    resetAllPeriods(userId: string): Promise<void>;
    /**
     * Get budget status for display purposes.
     *
     * @param userId - User identifier
     * @returns Budget status with percentages
     */
    getBudgetStatus(userId: string): Promise<{
        period: TPeriod;
        spent: number;
        limit: number;
        remaining: number;
        percentUsed: number;
    }[]>;
    private getSpendKey;
    private getRecordKey;
    /**
     * Add to one period's total. `KVStore` has no atomic increment, so the read-modify-write of each
     * key runs after the previous one on that key finishes: concurrent `recordSpend` calls in this
     * process never lose a spend. Several processes sharing one store still need a store-side increment.
     */
    private addSpend;
    private storeSpendRecord;
}
/**
 * Create a BudgetManager with default configuration.
 *
 * @param kv - KV store instance
 * @param options - Optional configuration overrides
 * @returns Configured BudgetManager
 */
export declare function createBudgetManager(kv: KVStore, options?: Partial<BudgetConfig>): BudgetManager;
//# sourceMappingURL=budget-manager.d.ts.map