/**
 * Generic AI Chat Component
 */
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useRef } from 'react';
/**
 * Generic AI Chat Component
 */
export function AIChat({ messages, input, isLoading, onInputChange, onSubmit, placeholder = 'Type your message...', className = '', messageClassName, renderMessage, renderInput, autoScroll = true, }) {
    const messagesEndRef = useRef(null);
    // Auto-scroll to bottom
    useEffect(() => {
        if (autoScroll && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, autoScroll]);
    const defaultMessageClassName = (message) => {
        const baseClasses = 'p-4 rounded-lg mb-2';
        if (message.role === 'user') {
            return `${baseClasses} bg-blue-100 dark:bg-blue-900 ml-auto max-w-[80%]`;
        }
        if (message.role === 'assistant') {
            return `${baseClasses} bg-gray-100 dark:bg-gray-800 mr-auto max-w-[80%]`;
        }
        return baseClasses;
    };
    const defaultRenderMessage = (message) => (_jsxs("div", { className: messageClassName ? messageClassName(message) : defaultMessageClassName(message), children: [_jsx("div", { className: "font-semibold text-sm mb-1", children: message.role === 'user' ? 'You' : 'Assistant' }), _jsx("div", { className: "whitespace-pre-wrap", children: message.content }), message.timestamp && (_jsx("div", { className: "text-xs text-gray-500 mt-2", children: new Date(message.timestamp).toLocaleTimeString() }))] }, message.id));
    const defaultRenderInput = () => (_jsxs("form", { onSubmit: onSubmit, className: "flex gap-2 p-4 border-t", children: [_jsx("input", { type: "text", value: input, onChange: (e) => onInputChange(e.target.value), placeholder: placeholder, disabled: isLoading, className: "flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" }), _jsx("button", { type: "submit", disabled: isLoading || !input.trim(), className: "px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed", children: isLoading ? 'Sending...' : 'Send' })] }));
    return (_jsxs("div", { className: `flex flex-col h-full ${className}`, children: [_jsxs("div", { className: "flex-1 overflow-y-auto p-4", children: [messages.length === 0 ? (_jsx("div", { className: "text-center text-gray-500 mt-8", children: "Start a conversation by typing a message below" })) : (messages.map((message) => renderMessage ? renderMessage(message) : defaultRenderMessage(message))), isLoading && (_jsx("div", { className: "p-4 rounded-lg bg-gray-100 dark:bg-gray-800 mr-auto max-w-[80%]", children: _jsxs("div", { className: "flex gap-1", children: [_jsx("span", { className: "animate-bounce", children: "\u2022" }), _jsx("span", { className: "animate-bounce delay-100", children: "\u2022" }), _jsx("span", { className: "animate-bounce delay-200", children: "\u2022" })] }) })), _jsx("div", { ref: messagesEndRef })] }), renderInput
                ? renderInput({ input, onChange: onInputChange, onSubmit, isLoading })
                : defaultRenderInput()] }));
}
//# sourceMappingURL=AIChat.js.map