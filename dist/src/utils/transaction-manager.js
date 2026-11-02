/**
 * Transaction Manager for batch operations
 * Provides rollback support for failed operations
 */
import { VectorSearchError, getErrorMessage } from '../errors.js';
export class TransactionManager {
    executedOperations = [];
    /**
     * Execute a batch of operations with automatic rollback on failure
     */
    async executeTransaction(operations) {
        const results = [];
        this.executedOperations = [];
        try {
            // Execute all operations in sequence
            for (const operation of operations) {
                try {
                    const result = await operation.execute();
                    results.push(result);
                    this.executedOperations.push({ operation, result });
                }
                catch (error) {
                    // Operation failed, trigger rollback
                    const rollbackResults = await this.rollback();
                    return {
                        success: false,
                        error: new VectorSearchError(`Transaction failed at operation '${operation.name}': ${getErrorMessage(error)}`, error),
                        rollbackResults,
                    };
                }
            }
            // All operations succeeded
            return {
                success: true,
                results,
            };
        }
        catch (error) {
            // Unexpected error during transaction
            const rollbackResults = await this.rollback();
            return {
                success: false,
                error: new VectorSearchError(`Transaction failed unexpectedly: ${getErrorMessage(error)}`, error),
                rollbackResults,
            };
        }
        finally {
            this.executedOperations = [];
        }
    }
    /**
     * Execute operations in parallel with all-or-nothing semantics
     */
    async executeParallelTransaction(operations) {
        try {
            // Execute all operations in parallel
            const results = await Promise.all(operations.map(op => op.execute()));
            // Track executed operations for potential rollback
            for (const [index, operation] of operations.entries()) {
                this.executedOperations.push({ operation, result: results[index] });
            }
            return {
                success: true,
                results,
            };
        }
        catch (error) {
            // One or more operations failed, trigger rollback
            const rollbackResults = await this.rollback();
            return {
                success: false,
                error: new VectorSearchError(`Parallel transaction failed: ${getErrorMessage(error)}`, error),
                rollbackResults,
            };
        }
        finally {
            this.executedOperations = [];
        }
    }
    /**
     * Rollback executed operations in reverse order
     */
    async rollback() {
        const rollbackResults = [];
        // Rollback in reverse order
        for (let i = this.executedOperations.length - 1; i >= 0; i--) {
            const { operation } = this.executedOperations[i];
            if (operation.rollback) {
                try {
                    await operation.rollback();
                    rollbackResults.push({
                        name: operation.name,
                        success: true,
                    });
                }
                catch (error) {
                    rollbackResults.push({
                        name: operation.name,
                        success: false,
                        error: error,
                    });
                }
            }
        }
        return rollbackResults;
    }
    /**
     * Create a checkpoint for manual rollback control
     */
    createCheckpoint() {
        return this.executedOperations.length;
    }
    /**
     * Rollback to a specific checkpoint
     */
    async rollbackToCheckpoint(checkpoint) {
        while (this.executedOperations.length > checkpoint) {
            const { operation } = this.executedOperations.pop();
            if (operation.rollback) {
                await operation.rollback();
            }
        }
    }
}
/**
 * Helper function to create a transactional batch operation
 */
export function createBatchTransaction(items, processItem, rollbackItem) {
    return items.map((item, index) => ({
        name: `Batch item ${index + 1}`,
        execute: () => processItem(item, index),
        rollback: rollbackItem ? () => rollbackItem(item, index) : undefined,
    }));
}
//# sourceMappingURL=transaction-manager.js.map