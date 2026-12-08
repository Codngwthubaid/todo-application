/**
 * Central application configuration.
 *
 * The OpenAI OSS model name lives here so it can be swapped in one place.
 * This follows the Groq/OpenAI-compatible setup used by the reference
 * project (kand-cb).
 */

/** OpenAI's open-weight model served by Groq's OpenAI-compatible API. */
export const AI_MODEL = "openai/gpt-oss-20b";

/** OpenAI-compatible chat completions endpoint. */
export const AI_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";

/** Request timeout in milliseconds. */
export const AI_REQUEST_TIMEOUT_MS = 60_000;

/** localStorage keys. */
export const STORAGE_KEYS = {
  state: "prepdeck.state.v1",
  apiKey: "prepdeck.groq-key.v1",
  theme: "prepdeck.theme.v1",
} as const;
