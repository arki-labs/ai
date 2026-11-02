'use client';
/**
 * Thin wrapper around `useChat` from `@ai-sdk/react@3` that preserves the
 * historical `{ messages, input, isLoading, sendMessage, ... }` surface used by
 * downstream apps.
 *
 * The SDK handles the UI Message Stream Protocol, retries, abort, and message
 * accumulation. We translate its `UIMessage[]` (parts-based) into the flat
 * `ChatMessage[]` shape and provide a local `input` state that the SDK no
 * longer ships in v3.
 *
 * Server pairing: the API route must return a UI message stream response
 * (`createUIMessageStreamResponse` over `toUIMessageStream`), NOT a text stream response.
 */
import { useCallback, useMemo, useState } from 'react';
import { DefaultChatTransport } from 'ai';
import { useChat } from '@ai-sdk/react';
function uiMessageToChatMessage(message) {
    const content = message.parts
        .filter((part) => part.type === 'text')
        .map(part => part.text)
        .join('');
    return {
        id: message.id,
        role: message.role,
        content,
    };
}
function chatMessageToUIMessage(message) {
    return {
        id: message.id,
        role: message.role,
        parts: [{ type: 'text', text: message.content }],
    };
}
export function useAIChat(options = {}) {
    const { apiEndpoint = '/api/ai/chat', initialMessages = [], onMessage, onError, context, } = options;
    const transport = useMemo(() => new DefaultChatTransport({
        api: apiEndpoint,
        body: context ? { context } : undefined,
    }), [apiEndpoint, context]);
    const chat = useChat({
        transport,
        messages: initialMessages.map(message => chatMessageToUIMessage(message)),
        onError: error => {
            onError?.(error);
        },
        onFinish: ({ message }) => {
            onMessage?.(uiMessageToChatMessage(message));
        },
    });
    const [input, setInput] = useState('');
    const messages = useMemo(() => chat.messages.map(message => uiMessageToChatMessage(message)), [chat.messages]);
    const isLoading = chat.status === 'submitted' || chat.status === 'streaming';
    const error = chat.error ?? null;
    const sendMessage = useCallback(async (messageText) => {
        const text = (messageText ?? input).trim();
        if (!text)
            return;
        // Fire onMessage for the user's turn so suggestion-dismissal hooks fire
        // synchronously, matching the prior contract.
        onMessage?.({
            id: `local-${Date.now()}`,
            role: 'user',
            content: text,
        });
        if (!messageText)
            setInput('');
        await chat.sendMessage({ text });
    }, [chat, input, onMessage]);
    const clearMessages = useCallback(() => {
        chat.setMessages([]);
    }, [chat]);
    const addMessage = useCallback((message) => {
        chat.setMessages(prev => [...prev, chatMessageToUIMessage(message)]);
    }, [chat]);
    const removeMessage = useCallback((id) => {
        chat.setMessages(prev => prev.filter(m => m.id !== id));
    }, [chat]);
    const updateMessage = useCallback((id, content) => {
        chat.setMessages(prev => prev.map(m => m.id === id ? { ...m, parts: [{ type: 'text', text: content }] } : m));
    }, [chat]);
    return {
        messages,
        input,
        isLoading,
        error,
        sendMessage,
        setInput,
        clearMessages,
        addMessage,
        removeMessage,
        updateMessage,
    };
}
//# sourceMappingURL=useAIChat.js.map