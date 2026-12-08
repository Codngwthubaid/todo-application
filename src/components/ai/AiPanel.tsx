import {
  AlertTriangle,
  ArrowUp,
  BrainCircuit,
  KeyRound,
  MessageCircleQuestion,
  Plus,
  Sparkles,
  Square,
  Users,
  WandSparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AiCoachApi } from "../../hooks/useAiCoach";
import { AI_MODEL } from "../../services/ai";
import { restoreFocus, trapTab } from "../../utils/focus";
import { lockBodyScroll } from "../../utils/scrollLock";
import { Markdown } from "../ui/Markdown";

const MODE_LABEL: Record<string, string> = {
  explain: "Topic explanation",
  quiz: "Quiz mode",
  mock: "Mock interview",
  custom: "Open coaching",
};

export function AiPanel({
  open,
  coach,
  hasApiKey,
  onClose,
  onOpenSettings,
  blocked = false,
}: {
  open: boolean;
  coach: AiCoachApi;
  hasApiKey: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
  /** True while a higher layer, such as Settings, is on top. */
  blocked?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const atBottomRef = useRef(true);
  const closeRef = useRef(onClose);
  const blockedRef = useRef(blocked);
  closeRef.current = onClose;
  blockedRef.current = blocked;

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const releaseScrollLock = lockBodyScroll();

    const onKeyDown = (event: KeyboardEvent): void => {
      if (blockedRef.current) return;
      if (event.key === "Escape") {
        closeRef.current();
        return;
      }
      trapTab(event, panelRef.current);
    };

    document.addEventListener("keydown", onKeyDown);
    const timer = window.setTimeout(() => {
      if (composerRef.current && !composerRef.current.disabled) {
        composerRef.current.focus();
      } else {
        panelRef.current?.focus();
      }
    }, 60);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      releaseScrollLock();
      window.clearTimeout(timer);
      restoreFocus(previouslyFocused);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (atBottomRef.current) {
      const node = scrollRef.current;
      if (node) node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
    }
  }, [open, coach.messages, coach.isGenerating, coach.error]);

  useEffect(() => {
    const node = composerRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 148)}px`;
  }, [draft]);

  if (!open) return null;

  const submit = (): void => {
    const trimmed = draft.trim();
    if (!trimmed || !hasApiKey || coach.isGenerating) return;
    coach.sendMessage(trimmed);
    setDraft("");
    atBottomRef.current = true;
  };

  const onScroll = (): void => {
    const node = scrollRef.current;
    if (!node) return;
    atBottomRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 120;
  };

  const startNew = (): void => {
    coach.reset();
    atBottomRef.current = true;
    window.setTimeout(() => composerRef.current?.focus(), 0);
  };

  const canWrite = hasApiKey;

  return (
    <div
      className="ai-layer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        ref={panelRef}
        className="ai-panel"
        role="dialog"
        aria-modal="true"
        aria-label="AI interview coach"
        tabIndex={-1}
      >
        <header className="ai-head">
          <div className="ai-brand">
            <span className="ai-brand-icon">
              <Sparkles size={17} aria-hidden="true" />
            </span>
            <div>
              <h2>Prep Coach</h2>
              <span className="ai-model">
                <span className="ai-model-dot" aria-hidden="true" />
                {AI_MODEL}
              </span>
            </div>
          </div>
          <div className="ai-head-actions">
            <button
              type="button"
              className="icon-button"
              onClick={startNew}
              aria-label="Start a new chat"
              title="New chat"
              disabled={coach.messages.length === 0 && !coach.context}
            >
              <Plus size={18} />
            </button>
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close AI coach">
              <X size={18} />
            </button>
          </div>
        </header>

        {coach.context && coach.messages.length > 0 ? (
          <div className="ai-context">
            <span className="ai-context-mode">{MODE_LABEL[coach.context.mode]}</span>
            <div className="ai-context-copy">
              {coach.context.sectionTitle ? <span>{coach.context.sectionTitle}</span> : null}
              {coach.context.topic ? <p>{coach.context.topic}</p> : null}
            </div>
          </div>
        ) : null}

        {!hasApiKey ? (
          <div className="ai-key-warning">
            <span className="ai-key-icon">
              <KeyRound size={17} aria-hidden="true" />
            </span>
            <div>
              <strong>Add your Groq API key</strong>
              <p>
                The coach uses OpenAI’s open-weight model through Groq. Your key stays in this browser.
              </p>
            </div>
            <button type="button" className="button button--subtle button--small" onClick={onOpenSettings}>
              Configure
            </button>
          </div>
        ) : null}

        <div className="ai-scroll" ref={scrollRef} onScroll={onScroll}>
          {coach.messages.length === 0 && !coach.isGenerating ? (
            <div className="ai-empty">
              <span className="ai-empty-icon">
                <BrainCircuit size={26} aria-hidden="true" />
              </span>
              <h3>What should we sharpen?</h3>
              <p>
                Ask anything, or start a structured session. The coach knows the role, your background and
                the four-round process.
              </p>
              <div className="ai-suggestions">
                <button
                  type="button"
                  className="ai-suggestion"
                  disabled={!canWrite}
                  onClick={() => coach.startQuiz()}
                >
                  <MessageCircleQuestion size={17} aria-hidden="true" />
                  <span>
                    <strong>Quiz me — mixed round</strong>
                    One question at a time, scored as we go
                  </span>
                </button>
                <button
                  type="button"
                  className="ai-suggestion"
                  disabled={!canWrite}
                  onClick={() => coach.startMock()}
                >
                  <Users size={17} aria-hidden="true" />
                  <span>
                    <strong>Run a mock interview</strong>
                    A realistic loop with feedback
                  </span>
                </button>
                <button
                  type="button"
                  className="ai-suggestion"
                  disabled={!canWrite}
                  onClick={() =>
                    coach.startCustom(
                      "Explain CALCULATE and context transition in DAX for an interview. Give a crisp definition, a small code example and one common mistake.",
                      "Explain CALCULATE and context transition",
                    )
                  }
                >
                  <WandSparkles size={17} aria-hidden="true" />
                  <span>
                    <strong>Explain CALCULATE</strong>
                    The highest-yield DAX concept for this role
                  </span>
                </button>
                <button
                  type="button"
                  className="ai-suggestion"
                  disabled={!canWrite}
                  onClick={() =>
                    coach.startCustom(
                      "Run a mock HR communication round for a Data & BI Consultant candidate. Ask one question at a time: start with tell me about yourself, then career switch, then one behavioural question. Give brief feedback after each answer.",
                      "Mock HR round",
                    )
                  }
                >
                  <Sparkles size={17} aria-hidden="true" />
                  <span>
                    <strong>Mock HR round</strong>
                    Practise your story and the career switch
                  </span>
                </button>
              </div>
              <p className="ai-disclaimer">
                Tip: open any topic and press the sparkle icon to bring it straight to the coach.
              </p>
            </div>
          ) : null}

          <div className="ai-messages">
            {coach.messages.map((message) =>
              message.role === "user" ? (
                <div className="ai-message ai-message--user" key={message.id}>
                  <div className="ai-bubble ai-bubble--user">{message.text}</div>
                </div>
              ) : (
                <div className="ai-message ai-message--assistant" key={message.id}>
                  <span className="ai-avatar">
                    <Sparkles size={13} aria-hidden="true" />
                  </span>
                  <div className="ai-bubble ai-bubble--assistant">
                    <Markdown>{message.text}</Markdown>
                  </div>
                </div>
              ),
            )}

            {coach.isGenerating ? (
              <div className="ai-message ai-message--assistant">
                <span className="ai-avatar ai-avatar--pulse">
                  <Sparkles size={13} aria-hidden="true" />
                </span>
                <div className="ai-typing" aria-label="Coach is thinking">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            ) : null}

            {coach.error ? (
              <div className="ai-error" role="alert">
                <span className="ai-error-icon">
                  <AlertTriangle size={16} aria-hidden="true" />
                </span>
                <div className="ai-error-copy">
                  <strong>{coach.error.title}</strong>
                  <p>{coach.error.message}</p>
                  <div className="ai-error-actions">
                    {coach.error.retryable || (coach.error.kind === "missing-key" && hasApiKey) ? (
                      <button type="button" className="text-button" onClick={coach.retry}>
                        Try again
                      </button>
                    ) : null}
                    {["missing-key", "invalid-key", "quota"].includes(coach.error.kind) ? (
                      <button type="button" className="text-button" onClick={onOpenSettings}>
                        Open settings
                      </button>
                    ) : null}
                    <button type="button" className="text-button" onClick={coach.dismissError}>
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="ai-composer-wrap">
          <div className={`ai-composer${coach.isGenerating ? " is-busy" : ""}`}>
            <textarea
              ref={composerRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  submit();
                }
              }}
              placeholder={
                canWrite
                  ? coach.isGenerating
                    ? "Coach is responding…"
                    : "Ask a question, or paste an answer for feedback…"
                  : "Add an API key to start chatting…"
              }
              rows={1}
              maxLength={2000}
              disabled={!canWrite || coach.isGenerating}
              aria-label="Message the AI coach"
            />
            {coach.isGenerating ? (
              <button
                type="button"
                className="ai-send ai-send--stop"
                onClick={coach.stop}
                aria-label="Stop generating"
                title="Stop generating"
              >
                <Square size={14} fill="currentColor" />
              </button>
            ) : (
              <button
                type="button"
                className="ai-send"
                onClick={submit}
                disabled={!canWrite || !draft.trim()}
                aria-label="Send message"
                title="Send message"
              >
                <ArrowUp size={17} />
              </button>
            )}
          </div>
          <div className="ai-composer-foot">
            <span>Enter to send · Shift + Enter for a new line</span>
            <button type="button" className="text-button" onClick={onOpenSettings}>
              <KeyRound size={12} aria-hidden="true" />
              {hasApiKey ? "Manage key" : "Add key"}
            </button>
          </div>
          <p className="ai-disclaimer">
            AI can make mistakes. Verify technical answers before your interview.
          </p>
        </div>
      </aside>
    </div>
  );
}
