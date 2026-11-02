export type ChatMessage = {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp?: Date;
    metadata?: Record<string, unknown>;
};
export type UseAIChatOptions = {
    apiEndpoint?: string;
    initialMessages?: ChatMessage[];
    onMessage?: (message: ChatMessage) => void;
    onError?: (error: Error) => void;
    /**
     * Retained for API compatibility. The SDK's `useChat` always streams; this
     * option is ignored.
     */
    streamResponse?: boolean;
    context?: Record<string, unknown>;
};
export type UseAIChatReturn = {
    messages: ChatMessage[];
    input: string;
    isLoading: boolean;
    error: Error | null;
    sendMessage: (message?: string) => Promise<void>;
    setInput: (input: string) => void;
    clearMessages: () => void;
    addMessage: (message: ChatMessage) => void;
    removeMessage: (id: string) => void;
    updateMessage: (id: string, content: string) => void;
};
export declare function useAIChat(options?: UseAIChatOptions): UseAIChatReturn;
//# sourceMappingURL=useAIChat.d.ts.map