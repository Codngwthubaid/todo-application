import { Check, Sparkles, StickyNote, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Topic } from "../../types";
import { DifficultyChip, TagChip } from "./Chips";

function highlightText(text: string, query?: string): ReactNode {
  if (!query) return text;
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  );
}

export function TopicRow({
  topic,
  checked,
  note,
  highlight,
  onToggle,
  onNoteChange,
  onExplain,
  onDelete,
}: {
  topic: Topic;
  checked: boolean;
  note: string;
  highlight?: string;
  onToggle: () => void;
  onNoteChange: (text: string) => void;
  onExplain: () => void;
  onDelete?: () => void;
}) {
  const [noteOpen, setNoteOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (noteOpen) {
      const frame = window.requestAnimationFrame(() => textareaRef.current?.focus());
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, [noteOpen]);

  return (
    <li className={`topic-row${checked ? " is-done" : ""}`}>
      <button
        type="button"
        className="topic-check"
        role="checkbox"
        aria-checked={checked}
        aria-label={checked ? `Mark incomplete: ${topic.text}` : `Mark complete: ${topic.text}`}
        onClick={onToggle}
      >
        <Check size={13} strokeWidth={3} aria-hidden="true" />
      </button>

      <div className="topic-main">
        <div className="topic-line">
          <button type="button" className="topic-text" onClick={onToggle}>
            {highlightText(topic.text, highlight)}
          </button>
          <div className="topic-tags">
            {topic.difficulty ? <DifficultyChip level={topic.difficulty} /> : null}
            {topic.tag ? <TagChip label={topic.tag} /> : null}
          </div>
        </div>

        {noteOpen ? (
          <div className="note-editor">
            <textarea
              ref={textareaRef}
              value={note}
              onChange={(event) => onNoteChange(event.target.value)}
              placeholder="Write your answer, a mnemonic, or a story you want to use…"
              rows={3}
              maxLength={4000}
              aria-label={`Note for ${topic.text}`}
            />
            <div className="note-editor-foot">
              <span>Saved automatically in this browser.</span>
              <div className="note-editor-actions">
                {note ? (
                  <button type="button" className="text-button" onClick={() => onNoteChange("")}>
                    Clear
                  </button>
                ) : null}
                <button type="button" className="text-button" onClick={() => setNoteOpen(false)}>
                  <X size={13} /> Close
                </button>
              </div>
            </div>
          </div>
        ) : note ? (
          <button
            type="button"
            className="note-preview"
            onClick={() => setNoteOpen(true)}
            title="Open note"
          >
            <StickyNote size={13} aria-hidden="true" />
            <span>{note}</span>
          </button>
        ) : null}
      </div>

      <div className="topic-actions">
        <button
          type="button"
          className={`icon-button icon-button--small${note ? " is-active" : ""}`}
          onClick={() => setNoteOpen((open) => !open)}
          aria-label={note ? "Edit note" : "Add note"}
          title={note ? "Edit note" : "Add note"}
        >
          <StickyNote size={15} />
        </button>
        <button
          type="button"
          className="icon-button icon-button--small icon-button--ai"
          onClick={onExplain}
          aria-label="Explain this topic with AI"
          title="Explain with AI"
        >
          <Sparkles size={15} />
        </button>
        {onDelete ? (
          <button
            type="button"
            className="icon-button icon-button--small icon-button--danger"
            onClick={onDelete}
            aria-label="Delete custom topic"
            title="Delete custom topic"
          >
            <Trash2 size={14} />
          </button>
        ) : null}
      </div>
    </li>
  );
}
