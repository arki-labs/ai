import { InvalidInput } from '@arki/failure';
import { Cancelled, InvalidOutput, ProviderFailed, ProviderUnauthorized, RateLimited } from './failures.js';
/** Deepgram settings for one transcription. `transcriptionModel` defaults to `nova-3`. */
type TranscriptionOptions = {
    deepgramKey: string;
    transcriptionModel?: string;
};
/** A diarized transcript: timed, speaker-labelled segments in source order. */
export type DiarizedTranscript = {
    language: string;
    duration: number;
    provider: 'deepgram';
    model: string;
    segments: {
        start: number;
        end: number;
        text: string;
        speaker: string;
        confidence: number;
    }[];
};
/**
 * Every way `transcribeDiarizedAudio` refuses: bad options or empty audio (`InvalidInput`), a Deepgram
 * 429 (`RateLimited`, with its Retry-After), 401/403 (`ProviderUnauthorized`), a response that is not
 * a valid transcript (`InvalidOutput`), any other status, network failure or timeout (`ProviderFailed`),
 * and the caller's abort (`Cancelled`).
 */
export type TranscriptionFailure = ReturnType<typeof InvalidInput> | RateLimited | ProviderUnauthorized | InvalidOutput | ProviderFailed | Cancelled;
/**
 * Transcribe audio with Deepgram, speaker-diarized. Returns the transcript, or a
 * {@link TranscriptionFailure}; it never throws for bad input or a Deepgram refusal.
 */
export declare function transcribeDiarizedAudio(bytes: Uint8Array, input: TranscriptionOptions, signal?: AbortSignal): Promise<DiarizedTranscript | TranscriptionFailure>;
export {};
//# sourceMappingURL=transcription.d.ts.map