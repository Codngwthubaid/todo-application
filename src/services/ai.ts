/**
 * AI integration — isolated from all UI code.
 *
 * Uses Groq's OpenAI-compatible Chat Completions API with OpenAI's
 * open-weight gpt-oss-20b model. The API follows the same approach as
 * the reference project (kand-cb), including friendly error handling,
 * request timeouts and cancellation.
 */

import { AI_CHAT_URL, AI_MODEL, AI_REQUEST_TIMEOUT_MS, STORAGE_KEYS } from "../config";
import type {
  AiMessage,
  ApiErrorKind,
  FriendlyError,
} from "../types";

export { AI_MODEL };

/** Resolve the API key: runtime override wins, then the Vite env var. */
export function getApiKey(): string {
  let override = "";
  try {
    override = (window.localStorage.getItem(STORAGE_KEYS.apiKey) ?? "").trim();
  } catch {
    override = "";
  }
  if (override) return override;
  return ((import.meta.env.VITE_GROQ_API_KEY as string | undefined) ?? "").trim();
}

export function getApiKeyOverride(): string {
  try {
    return (window.localStorage.getItem(STORAGE_KEYS.apiKey) ?? "").trim();
  } catch {
    return "";
  }
}

export function setApiKeyOverride(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      window.localStorage.setItem(STORAGE_KEYS.apiKey, trimmed);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.apiKey);
    }
  } catch {
    // Ignore storage failures — the env key can still work.
  }
}

export function isApiKeyConfigured(): boolean {
  return getApiKey().length > 0;
}

interface ChatMessagePart {
  type?: string;
  text?: string;
}

interface ChatChoice {
  message?: {
    role?: string;
    /** Plain string for most models; array of parts for some reasoning models. */
    content?: unknown;
  };
  finish_reason?: string;
}

interface ChatCompletionsResponse {
  choices?: ChatChoice[];
  error?: { message?: string; type?: string; code?: string };
}

export interface SendAiOptions {
  signal?: AbortSignal;
  systemPrompt?: string;
  temperature?: number;
}

function toFriendlyError(kind: ApiErrorKind, title: string, message: string, retryable = true): FriendlyError {
  return { kind, title, message, retryable };
}

export class AiRequestError extends Error {
  friendly: FriendlyError;

  constructor(friendly: FriendlyError, options?: ErrorOptions) {
    super(friendly.message, options);
    this.name = "AiRequestError";
    this.friendly = friendly;
  }
}

export function toFriendlyErrorFromUnknown(error: unknown): FriendlyError {
  if (error instanceof AiRequestError) return error.friendly;
  if (error instanceof DOMException && error.name === "AbortError") {
    return toFriendlyError("aborted", "Request cancelled", "Generation was stopped.", false);
  }
  if (error instanceof TypeError) {
    return toFriendlyError(
      "network",
      "Connection problem",
      "Something went wrong while reaching the AI. Check your internet connection and try again.",
    );
  }
  return toFriendlyError(
    "unknown",
    "Something went wrong",
    "Something went wrong while generating the response. Please try again.",
  );
}

function mapHttpStatus(status: number, bodyText: string): FriendlyError {
  const lowered = bodyText.toLowerCase();
  const mentionsKey =
    lowered.includes("api key") || lowered.includes("apikey") || lowered.includes("unauthorized");

  if (status === 401 || (status === 400 && mentionsKey)) {
    return toFriendlyError(
      "invalid-key",
      "Invalid API key",
      "The AI provider rejected your API key. Update it in Settings or check VITE_GROQ_API_KEY in your .env file.",
      false,
    );
  }
  if (status === 400) {
    const mentionsModel = lowered.includes("model");
    return toFriendlyError(
      "bad-request",
      "Request not understood",
      mentionsModel
        ? "The provider rejected the request — the configured model may be unavailable. Check AI_MODEL in src/config.ts."
        : "The request could not be processed. Try rephrasing your message.",
    );
  }
  if (status === 429) {
    const isQuota =
      lowered.includes("quota") || lowered.includes("exceed") || lowered.includes("billing");
    if (isQuota) {
      return toFriendlyError(
        "quota",
        "Quota exceeded",
        "Your Groq quota or rate limit has been exceeded. Check usage in the Groq console and try again later.",
        false,
      );
    }
    return toFriendlyError(
      "rate-limit",
      "Too many requests",
      "Too many requests right now. Wait a moment and try again.",
    );
  }
  if (status === 404) {
    return toFriendlyError(
      "bad-request",
      "Model unavailable",
      "The configured model is unavailable or has been retired. Check AI_MODEL in src/config.ts and the provider's model list.",
      false,
    );
  }
  if (status >= 500) {
    return toFriendlyError(
      "unavailable",
      "AI provider unavailable",
      "The AI provider is unavailable right now. Please try again in a little while.",
    );
  }
  return toFriendlyError(
    "unknown",
    "Something went wrong",
    "Something went wrong while generating the response. Please try again.",
  );
}

/** Extract plain text from a chat-completion content field. */
function extractContent(content: unknown): string {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return (content as ChatMessagePart[])
      .filter((part) => typeof part === "object" && part !== null && typeof part.text === "string")
      .map((part) => (part as { text: string }).text)
      .join("")
      .trim();
  }
  return "";
}

/**
 * Send a message with prior conversation history.
 * `history` should contain prior messages only (not the current text).
 */
export async function sendAiMessage(
  currentText: string,
  history: AiMessage[],
  options: SendAiOptions = {},
): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new AiRequestError(
      toFriendlyError(
        "missing-key",
        "API key not configured",
        "Add a Groq API key in Settings to use the AI coach. The rest of the app works without it.",
        false,
      ),
    );
  }

  const messages = [
    ...(options.systemPrompt ? [{ role: "system", content: options.systemPrompt }] : []),
    ...history.map((message) => ({
      role: message.role === "assistant" ? "assistant" : "user",
      content: message.text,
    })),
    { role: "user", content: currentText },
  ];

  const externalSignal = options.signal;
  const timeoutController = new AbortController();
  const timeoutId = window.setTimeout(() => timeoutController.abort(), AI_REQUEST_TIMEOUT_MS);

  const combined = new AbortController();
  const onExternalAbort = (): void => combined.abort(externalSignal?.reason);
  const onTimeoutAbort = (): void => combined.abort(timeoutController.signal.reason);

  if (externalSignal?.aborted) combined.abort(externalSignal.reason);
  externalSignal?.addEventListener("abort", onExternalAbort);
  timeoutController.signal.addEventListener("abort", onTimeoutAbort);

  let response: Response;
  try {
    response = await fetch(AI_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages,
        temperature: options.temperature ?? 0.6,
      }),
      signal: combined.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      if (timeoutController.signal.aborted && !externalSignal?.aborted) {
        throw new AiRequestError(
          toFriendlyError(
            "timeout",
            "Request timed out",
            "The request took too long. Check your connection and try again.",
          ),
        );
      }
      throw new AiRequestError(
        toFriendlyError("aborted", "Request cancelled", "Generation was stopped.", false),
      );
    }
    throw new AiRequestError(toFriendlyErrorFromUnknown(error));
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
    timeoutController.signal.removeEventListener("abort", onTimeoutAbort);
  }

  if (!response.ok) {
    let bodyText = "";
    try {
      bodyText = await response.text();
    } catch {
      bodyText = "";
    }
    throw new AiRequestError(mapHttpStatus(response.status, bodyText));
  }

  let data: ChatCompletionsResponse;
  try {
    data = (await response.json()) as ChatCompletionsResponse;
  } catch {
    throw new AiRequestError(
      toFriendlyError(
        "bad-request",
        "Bad response",
        "The AI returned an unreadable response. Please try again.",
      ),
    );
  }

  if (data.error?.message) {
    throw new AiRequestError(
      toFriendlyError(
        "bad-request",
        "Request failed",
        "The AI could not complete that request. Try rephrasing it.",
      ),
    );
  }

  const text = extractContent(data.choices?.[0]?.message?.content);

  if (!text) {
    const reason = data.choices?.[0]?.finish_reason ?? "";
    if (reason === "content_filter") {
      throw new AiRequestError(
        toFriendlyError(
          "bad-request",
          "Response blocked",
          "The response was blocked. Rephrase your message and try again.",
        ),
      );
    }
    throw new AiRequestError(
      toFriendlyError(
        "empty",
        "Empty response",
        "The AI returned an empty response. Please try again.",
      ),
    );
  }

  return text;
}
