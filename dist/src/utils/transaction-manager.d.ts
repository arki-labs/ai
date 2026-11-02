/**
 * Transaction Manager for batch operations
 * Provides rollback support for failed operations
 */
export type TransactionOperation<T = unknown> = {
    name: string;
    execute: () => Promise<T>;
    rollback?: () => Promise<void>;
};
export type TransactionResult<T = unknown> = {
    success: boolean;
    results?: T[];
    error?: Error;
    rollbackResults?: {
        name: string;
        success: boolean;
        error?: Error;
    }[];
};
export declare class TransactionManager {
    private executedOperations;
    /**
     * Execute a batch of operations with automatic rollback on failure
     */
    executeTransaction<T>(operations: TransactionOperation<T>[]): Promise<TransactionResult<T>>;
    /**
     * Execute operations in parallel with all-or-nothing semantics
     */
    executeParallelTransaction<T>(operations: TransactionOperation<T>[]): Promise<TransactionResult<T>>;
    /**
     * Rollback executed operations in reverse order
     */
    private rollback;
    /**
     * Create a checkpoint for manual rollback control
     */
    createCheckpoint(): number;
    /**
     * Rollback to a specific checkpoint
     */
    rollbackToCheckpoint(checkpoint: number): Promise<void>;
}
/**
 * Helper function to create a transactional batch operation
 */
export declare function createBatchTransaction<T>(items: T[], processItem: (item: T, index: number) => Promise<unknown>, rollbackItem?: (item: T, index: number) => Promise<void>): TransactionOperation[];
//# sourceMappingURL=transaction-manager.d.ts.map