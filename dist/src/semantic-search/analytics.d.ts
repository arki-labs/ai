/**
 * Search Analytics Collection
 */
import type { SchemaFailure } from '@arki/failure';
import { z } from '@arki/contracts';
/** One recorded search. A stored `timestamp` is a `Date`, or its ISO string once the export went through JSON. */
declare const searchAnalyticsSchema: z.ZodObject<{
    query: z.ZodString;
    mode: z.ZodString;
    filters: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    resultCount: z.ZodNumber;
    responseTime: z.ZodNumber;
    userId: z.ZodOptional<z.ZodString>;
    timestamp: z.ZodPipe<z.ZodUnion<readonly [z.ZodDate, z.ZodISODateTime]>, z.ZodTransform<Date, string | Date>>;
}, z.core.$strip>;
export type SearchAnalytics = z.output<typeof searchAnalyticsSchema>;
/** What `SearchAnalyticsCollector.export` returns and `import` accepts (also after a JSON round trip). */
export declare const searchAnalyticsExportSchema: z.ZodObject<{
    history: z.ZodArray<z.ZodObject<{
        query: z.ZodString;
        mode: z.ZodString;
        filters: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        resultCount: z.ZodNumber;
        responseTime: z.ZodNumber;
        userId: z.ZodOptional<z.ZodString>;
        timestamp: z.ZodPipe<z.ZodUnion<readonly [z.ZodDate, z.ZodISODateTime]>, z.ZodTransform<Date, string | Date>>;
    }, z.core.$strip>>;
    popularSearches: z.ZodArray<z.ZodTuple<[z.ZodString, z.ZodNumber], null>>;
    cacheHits: z.ZodNumber;
    totalRequests: z.ZodNumber;
}, z.core.$strip>;
export type SearchAnalyticsExport = z.output<typeof searchAnalyticsExportSchema>;
export type SearchMetrics = {
    totalSearches: number;
    averageResponseTime: number;
    popularQueries: string[];
    cacheHitRate?: number;
};
/**
 * Analytics collector for search queries
 */
export declare class SearchAnalyticsCollector {
    private history;
    private popularSearches;
    private cacheHits;
    private totalRequests;
    /**
     * Record a search query
     */
    record(analytics: SearchAnalytics): void;
    /**
     * Record a cache hit
     */
    recordCacheHit(query: string): void;
    /**
     * Get popular searches matching a prefix
     */
    getPopularSearches(prefix: string, limit: number): Promise<string[]>;
    /**
     * Get analytics metrics
     */
    getMetrics(): SearchMetrics;
    /**
     * Get search history for a specific user
     */
    getUserHistory(userId: string, limit?: number): SearchAnalytics[];
    /**
     * Get searches within a time range
     */
    getSearchesByTimeRange(startTime: Date, endTime: Date): SearchAnalytics[];
    /**
     * Get query frequency over time
     */
    getQueryFrequency(query: string): {
        count: number;
        firstSeen?: Date;
        lastSeen?: Date;
    };
    /**
     * Clear all analytics data
     */
    clear(): void;
    /**
     * Export analytics data for persistence
     */
    export(): SearchAnalyticsExport;
    /**
     * Import analytics data from persistence. Stored data is outside input: it is checked against
     * `searchAnalyticsExportSchema`, and malformed data returns `InvalidInput` and changes nothing.
     */
    import(stored: unknown): SchemaFailure | undefined;
}
export {};
//# sourceMappingURL=analytics.d.ts.map