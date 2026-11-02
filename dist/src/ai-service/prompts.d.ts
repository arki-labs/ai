/**
 * Prompt Engineering Utilities
 * Helper functions and templates for creating effective AI prompts
 */
export type PromptTemplate = {
    template: string;
    variables: string[];
    systemPrompt?: string;
};
/**
 * Common prompt templates for various tasks
 */
export declare const PromptTemplates: {
    /**
     * Summarization prompt template
     */
    summarize: {
        template: string;
        variables: string[];
        systemPrompt: string;
    };
    /**
     * Question answering template
     */
    questionAnswer: {
        template: string;
        variables: string[];
        systemPrompt: string;
    };
    /**
     * Code review template
     */
    codeReview: {
        template: string;
        variables: string[];
        systemPrompt: string;
    };
    /**
     * Content generation template
     */
    generateContent: {
        template: string;
        variables: string[];
        systemPrompt: string;
    };
    /**
     * Data extraction template
     */
    extractData: {
        template: string;
        variables: string[];
        systemPrompt: string;
    };
};
/**
 * Prompt builder utility class
 */
export declare class PromptBuilder {
    private template;
    private variables;
    private systemPrompt?;
    constructor(template?: PromptTemplate | string);
    /**
     * Set a variable value
     */
    setVariable(key: string, value: string): this;
    /**
     * Set multiple variables at once
     */
    setVariables(variables: Record<string, string>): this;
    /**
     * Add text to the prompt
     */
    addText(text: string): this;
    /**
     * Add a section to the prompt
     */
    addSection(title: string, content: string): this;
    /**
     * Add a list to the prompt
     */
    addList(title: string, items: string[]): this;
    /**
     * Add examples to the prompt
     */
    addExamples(examples: {
        input: string;
        output: string;
    }[]): this;
    /**
     * Add constraints or rules
     */
    addConstraints(constraints: string[]): this;
    /**
     * Set the system prompt
     */
    setSystemPrompt(prompt: string): this;
    /**
     * Build the final prompt
     */
    build(): {
        prompt: string;
        systemPrompt?: string;
    };
    /**
     * Create a new builder from a template
     */
    static fromTemplate(template: PromptTemplate): PromptBuilder;
    /**
     * Create a chain-of-thought prompt
     */
    static chainOfThought(task: string): PromptBuilder;
    /**
     * Create a few-shot learning prompt
     */
    static fewShot(task: string, examples: {
        input: string;
        output: string;
    }[]): PromptBuilder;
    /**
     * Create a role-based prompt
     */
    static withRole(role: string, task: string): PromptBuilder;
}
/**
 * Prompt optimization utilities
 */
export declare const PromptOptimizer: {
    /**
     * Add clarity to a prompt
     */
    clarify(prompt: string): string;
    /**
     * Add constraints to limit response
     */
    constrain(prompt: string, constraints: {
        maxLength?: number;
        format?: string;
        tone?: string;
        avoid?: string[];
    }): string;
    /**
     * Add context to improve response relevance
     */
    addContext(prompt: string, context: {
        background?: string;
        audience?: string;
        purpose?: string;
    }): string;
    /**
     * Format prompt for better structure
     */
    format(prompt: string): string;
};
/**
 * Prompt validation utilities
 */
export declare const PromptValidator: {
    /**
     * Check if all required variables are provided
     */
    validateVariables(template: string, variables: Record<string, string | number | boolean>): {
        valid: boolean;
        missing: string[];
    };
    /**
     * Check prompt length
     */
    checkLength(prompt: string, maxTokens?: number): {
        valid: boolean;
        estimatedTokens: number;
    };
    /**
     * Check for potential issues
     */
    checkQuality(prompt: string): {
        issues: string[];
        suggestions: string[];
    };
};
//# sourceMappingURL=prompts.d.ts.map