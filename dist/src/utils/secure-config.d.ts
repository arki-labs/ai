/**
 * Secure Configuration Manager
 * Handles sensitive data like API keys with encryption and validation
 */
export type SecureConfigOptions = {
    encryptionKey?: string;
    validateOnAccess?: boolean;
    maskInLogs?: boolean;
};
export declare class SecureConfig {
    private readonly encryptionKey;
    private readonly algorithm;
    private readonly configs;
    private readonly validateOnAccess;
    private readonly maskInLogs;
    constructor(options?: SecureConfigOptions);
    /**
     * Store a sensitive value securely
     */
    set(key: string, value: string): void;
    /**
     * Retrieve a sensitive value
     */
    get(key: string): string | undefined;
    /**
     * Check if a key exists
     */
    has(key: string): boolean;
    /**
     * Remove a sensitive value
     */
    delete(key: string): void;
    /**
     * Clear all stored values
     */
    clear(): void;
    /**
     * Get masked version of a value for logging
     */
    getMasked(key: string): string | undefined;
    /**
     * Validate API key format
     */
    private isValidApiKey;
    /**
     * Mask sensitive value for logging
     */
    private maskSensitiveValue;
    /**
     * Export configuration (encrypted)
     */
    export(): string;
    /**
     * Import configuration (encrypted)
     */
    import(data: string): void;
}
/**
 * Shared secure configuration instance. Created on first use so that
 * importing this module never throws when no encryption key is set.
 */
export declare function getSecureConfig(): SecureConfig;
/**
 * Helper function to get API key securely
 */
export declare function getSecureApiKey(keyName: string, envVar?: string, defaultValue?: string): string;
/**
 * Helper function to validate and store API keys
 */
export declare function setSecureApiKey(keyName: string, value: string): void;
/**
 * Decorator for methods that use API keys
 */
export declare function SecureApiKey(keyName: string): (_target: any, _propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
//# sourceMappingURL=secure-config.d.ts.map