import { InvalidInput, isFailure, orThrow } from '@arki/failure';
import { formatIssues, parse } from '@arki/schema';
import { retryAfterMs } from './ai-service/provider-failure.js';
import { Cancelled, InvalidOutput, ProviderFailed, ProviderUnauthorized, RateLimited } from './failures.js';
import { observeAi } from './observe.js';
import { deepgramResponseSchema, diarizedTranscriptSchema, transcriptionOptionsSchema } from './transcription-schemas.js';
const TIMEOUT_MS = 180_000;
const BYTE_LIMIT = 8 * 1024 * 1024;
/** The failure for a fetch or body read that threw: the caller's abort, or a network failure or timeout. */
function requestFailure(error, call, signal) {
    return signal?.aborted ? Cancelled({ cause: error }) : ProviderFailed(call, { cause: error });
}
/** The response body as JSON, refused when it is too large, not UTF-8 or not JSON. */
async function requestJSON(url, init, call, signal) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
        let response;
        try {
            response = await fetch(url, {
                ...init,
                signal: signal ? AbortSignal.any([controller.signal, signal]) : controller.signal,
                redirect: 'error',
            });
        }
        catch (error) {
            return requestFailure(error, call, signal);
        }
        if (response.status === 429) {
            const wait = retryAfterMs(Object.fromEntries(response.headers));
            return RateLimited(wait === undefined ? {} : { retryAfterMs: wait });
        }
        if (response.status === 401 || response.status === 403)
            return ProviderUnauthorized({ ...call, status: response.status });
        if (!response.ok)
            return ProviderFailed({ ...call, status: response.status });
        if (!response.body)
            return InvalidOutput({ ...call, reason: 'the response has no body' });
        const reader = response.body.getReader();
        const parts = [];
        let size = 0;
        try {
            for (;;) {
                const { value, done } = await reader.read();
                if (done)
                    break;
                size += value.byteLength;
                if (size > BYTE_LIMIT)
                    return InvalidOutput({ ...call, reason: `the response exceeds ${BYTE_LIMIT} bytes` });
                parts.push(value);
            }
        }
        catch (error) {
            return requestFailure(error, call, signal);
        }
        finally {
            await reader.cancel().catch(() => {
                // Cancelling a body that already failed has nothing left to report.
            });
        }
        const bytes = new Uint8Array(size);
        let offset = 0;
        for (const part of parts) {
            bytes.set(part, offset);
            offset += part.byteLength;
        }
        try {
            return { json: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) };
        }
        catch (error) {
            return InvalidOutput({ ...call, reason: 'the response is not UTF-8 JSON' }, { cause: error });
        }
    }
    finally {
        clearTimeout(timer);
    }
}
/** `parse` for a value the schema must accept: a refusal is the `InvalidInput`; a schema bug throws. */
function check(schema, value) {
    const result = parse(schema, value);
    return InvalidInput.is(result) ? result : orThrow(result);
}
/**
 * Transcribe audio with Deepgram, speaker-diarized. Returns the transcript, or a
 * {@link TranscriptionFailure}; it never throws for bad input or a Deepgram refusal.
 */
export function transcribeDiarizedAudio(bytes, input, signal) {
    return observeAi('ai.transcribe', () => transcribe(bytes, input, signal), {
        attributes: { 'ai.provider': 'deepgram' },
    });
}
async function transcribe(bytes, input, signal) {
    const options = check(transcriptionOptionsSchema, input);
    if (isFailure(options))
        return options;
    if (!bytes.byteLength)
        return InvalidInput({ issues: [{ message: 'Audio is empty', path: ['bytes'] }] });
    const call = { provider: 'deepgram', model: options.transcriptionModel };
    const url = new URL('https://api.deepgram.com/v1/listen');
    for (const [key, value] of Object.entries({
        model: options.transcriptionModel,
        diarize: 'true',
        utterances: 'true',
        detect_language: 'true',
        smart_format: 'true',
    }))
        url.searchParams.set(key, value);
    const body = await requestJSON(url, {
        method: 'POST',
        headers: { Authorization: `Token ${options.deepgramKey}`, 'Content-Type': 'application/octet-stream' },
        body: new Uint8Array(bytes),
    }, call, signal);
    if (isFailure(body))
        return body;
    const raw = check(deepgramResponseSchema, body.json);
    if (isFailure(raw))
        return InvalidOutput({ ...call, reason: formatIssues(raw.data.issues) }, { cause: raw });
    const transcript = check(diarizedTranscriptSchema, {
        language: raw.results.channels[0].detected_language,
        duration: raw.metadata.duration,
        segments: raw.results.utterances.map(segment => ({
            start: segment.start,
            end: segment.end,
            text: segment.transcript,
            speaker: `speaker-${segment.speaker}`,
            confidence: segment.confidence,
        })),
        provider: 'deepgram',
        model: options.transcriptionModel,
    });
    if (isFailure(transcript))
        return InvalidOutput({ ...call, reason: formatIssues(transcript.data.issues) }, { cause: transcript });
    return transcript;
}
//# sourceMappingURL=transcription.js.map