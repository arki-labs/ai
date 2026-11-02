/**
 * Generic AI Chat Component
 */
import React from 'react';
import type { ChatMessage } from '../hooks/useAIChat.js';
export type AIChatProps = {
    messages: ChatMessage[];
    input: string;
    isLoading: boolean;
    onInputChange: (value: string) => void;
    onSubmit: (e: React.FormEvent) => void;
    placeholder?: string;
    className?: string;
    messageClassName?: (message: ChatMessage) => string;
    renderMessage?: (message: ChatMessage) => React.ReactNode;
    renderInput?: (props: {
        input: string;
        onChange: (value: string) => void;
        onSubmit: (e: React.FormEvent) => void;
        isLoading: boolean;
    }) => React.ReactNode;
    autoScroll?: boolean;
};
/**
 * Generic AI Chat Component
 */
export declare function AIChat({ messages, input, isLoading, onInputChange, onSubmit, placeholder, className, messageClassName, renderMessage, renderInput, autoScroll, }: AIChatProps): React.JSX.Element;
//# sourceMappingURL=AIChat.d.ts.map