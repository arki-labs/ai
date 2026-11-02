/**
 * Component for displaying streaming text with typing effect
 */
export type StreamingTextProps = {
    text: string;
    speed?: number;
    onComplete?: () => void;
    className?: string;
    cursor?: boolean;
    cursorChar?: string;
};
/**
 * Component that displays text with a typing/streaming effect
 */
export declare function StreamingText({ text, speed, onComplete, className, cursor, cursorChar, }: StreamingTextProps): import("react").JSX.Element;
export type TypewriterProps = {
    texts: string[];
    speed?: number;
    pauseBetween?: number;
    loop?: boolean;
    onComplete?: () => void;
    className?: string;
};
/**
 * Typewriter effect component for multiple texts
 */
export declare function Typewriter({ texts, speed, pauseBetween, loop, onComplete, className, }: TypewriterProps): import("react").JSX.Element;
//# sourceMappingURL=StreamingText.d.ts.map