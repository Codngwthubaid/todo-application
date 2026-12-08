import { useCallback, useRef, useState } from "react";
import { sendAiMessage, toFriendlyErrorFromUnknown } from "../services/ai";
import {
  buildSystemPrompt,
  explainPrompt,
  mockPrompt,
  quizPrompt,
} from "../services/prompts";
import type { AiContext, AiMessage, FriendlyError, Section, Topic } from "../types";
import { createId } from "../utils/id";

interface LastRequest {
  history: AiMessage[];
  prompt: string;
  displayText: string;
  context: AiContext;
}

export interface AiCoachApi {
  messages: AiMessage[];
  context: AiContext | null;
  isGenerating: boolean;
  error: FriendlyError | null;
  sendMessage: (text: string) => void;
  explainTopic: (section: Section, topic: Topic) => void;
  startQuiz: (section?: Section) => void;
  startMock: (section?: Section) => void;
  startCustom: (prompt: string, displayText?: string) => void;
  stop: () => void;
  retry: () => void;
  dismissError: () => void;
  reset: () => void;
}

const MAX_CONTEXT_MESSAGES = 14;

export function useAiCoach(): AiCoachApi {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [context, setContext] = useState<AiContext | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const lastRequestRef = useRef<LastRequest | null>(null);

  const execute = useCallback(
    (history: AiMessage[], prompt: string, displayText: string, nextContext: AiContext) => {
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;
      abortRef.current?.abort();

      const controller = new AbortController();
      abortRef.current = controller;
      lastRequestRef.current = { history, prompt, displayText, context: nextContext };

      const userMessage: AiMessage = {
        id: createId("msg"),
        role: "user",
        text: displayText,
        createdAt: Date.now(),
      };

      setContext(nextContext);
      setError(null);
      setIsGenerating(true);
      setMessages([...history, userMessage]);

      const apiHistory = history.slice(-MAX_CONTEXT_MESSAGES);

      void sendAiMessage(prompt, apiHistory, {
        signal: controller.signal,
        systemPrompt: buildSystemPrompt(nextContext),
        temperature: nextContext.mode === "quiz" ? 0.55 : 0.65,
      })
        .then((text) => {
          if (requestIdRef.current !== requestId) return;
          setMessages((previous) => [
            ...previous,
            {
              id: createId("msg"),
              role: "assistant",
              text,
              createdAt: Date.now(),
            },
          ]);
        })
        .catch((caught: unknown) => {
          if (requestIdRef.current !== requestId) return;
          const friendly = toFriendlyErrorFromUnknown(caught);
          if (friendly.kind !== "aborted") {
            setError(friendly);
          }
        })
        .finally(() => {
          if (requestIdRef.current === requestId) {
            setIsGenerating(false);
          }
        });
    },
    [],
  );

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isGenerating) return;
      const nextContext: AiContext = context ?? { mode: "custom" };
      execute(messages, trimmed, trimmed, nextContext);
    },
    [context, execute, isGenerating, messages],
  );

  const explainTopic = useCallback(
    (section: Section, topic: Topic) => {
      execute(
        [],
        explainPrompt(section.title, topic.text),
        `Explain: “${topic.text}”`,
        { mode: "explain", sectionId: section.id, sectionTitle: section.title, topic: topic.text },
      );
    },
    [execute],
  );

  const startQuiz = useCallback(
    (section?: Section) => {
      execute(
        [],
        quizPrompt(section?.title),
        section ? `Quiz me on ${section.shortTitle}` : "Quiz me — mixed round",
        { mode: "quiz", sectionId: section?.id, sectionTitle: section?.title },
      );
    },
    [execute],
  );

  const startMock = useCallback(
    (section?: Section) => {
      execute(
        [],
        mockPrompt(section?.title),
        section ? `Mock interview: ${section.shortTitle}` : "Start a mock interview",
        { mode: "mock", sectionId: section?.id, sectionTitle: section?.title },
      );
    },
    [execute],
  );

  const startCustom = useCallback(
    (prompt: string, displayText?: string) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;
      execute([], trimmed, displayText?.trim() || trimmed, { mode: "custom" });
    },
    [execute],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setIsGenerating(false);
  }, []);

  const retry = useCallback(() => {
    const last = lastRequestRef.current;
    if (!last || isGenerating) return;
    execute(last.history, last.prompt, last.displayText, last.context);
  }, [execute, isGenerating]);

  const dismissError = useCallback(() => setError(null), []);

  const reset = useCallback(() => {
    requestIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    lastRequestRef.current = null;
    setMessages([]);
    setContext(null);
    setError(null);
    setIsGenerating(false);
  }, []);

  return {
    messages,
    context,
    isGenerating,
    error,
    sendMessage,
    explainTopic,
    startQuiz,
    startMock,
    startCustom,
    stop,
    retry,
    dismissError,
    reset,
  };
}
