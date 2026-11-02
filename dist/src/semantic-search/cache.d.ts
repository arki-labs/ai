/**
 * Search Cache Implementation
 */
import type { StandardSchemaV1 } from '@arki/schema';
/** A cache of one value type. `SemanticSearchService` stores its result lists in one. */
export type SearchCache<TValue> = {
    get(key: string): Promise<TValue | null>;
    set(key: string, value: TValue): Promise<void>;
    /** Removes every entry this cache wrote, and nothing else. */
    clear(): Promise<void>;
    destroy(): void;
};
/**
 * In-memory cache implementation
 */
export declare class InMemorySearchCache<TValue> implements SearchCache<TValue> {
    private ttl;
    private cache;
    private cleanupInterval;
    constructor(ttl?: number);
    get(key: string): Promise<TValue | null>;
    set(key: string, value: TValue): Promise<void>;
    cleanup(): void;
    clear(): Promise<void>;
    destroy(): void;
    /**
     * Get cache statistics
     */
    getStats(): {
        size: number;
        ttl: number;
    };
}
/**
 * The Redis commands `RedisSearchCache` uses, in the shape of an `ioredis` client. Any client with
 * these methods works.
 */
export type RedisSearchClient = {
    get(key: string): Promise<string | null>;
    setex(key: string, seconds: number, value: string): Promise<unknown>;
    scan(cursor: string, matchToken: 'MATCH', pattern: string, countToken: 'COUNT', count: number): Promise<[cursor: string, keys: string[]]>;
    del(...keys: string[]): Promise<number>;
};
/** Options of a {@link RedisSearchCache}. */
export type RedisSearchCacheOptions<TValue> = {
    /** Checks every value read back from Redis; a value it rejects is a cache miss. Its output type is the cache's value type. */
    schema: StandardSchemaV1<unknown, TValue>;
    /** Seconds an entry lives. Default 3600. */
    ttl?: number;
    /** Prefix of every key this cache writes; `clear` deletes only keys with it. Default `arki:search-cache:`. */
    keyPrefix?: string;
};
/**
 * Redis-backed cache. Keys live under `keyPrefix`, so `clear` removes only this cache's entries
 * (SCAN + DEL), never the rest of the database. Values are JSON, checked by `schema` on read.
 */
export declare class RedisSearchCache<TValue> implements SearchCache<TValue> {
    private readonly redisClient;
    private readonly schema;
    private readonly ttl;
    private readonly keyPrefix;
    constructor(redisClient: RedisSearchClient, options: RedisSearchCacheOptions<TValue>);
    get(key: string): Promise<TValue | null>;
    set(key: string, value: TValue): Promise<void>;
    clear(): Promise<void>;
    destroy(): void;
}
//# sourceMappingURL=cache.d.ts.map