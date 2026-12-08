import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { Progress, Section } from "../../types";
import { PRIORITY_TONE } from "../../utils/tones";
import { PriorityChip } from "../ui/Chips";
import { ProgressBar } from "../ui/ProgressBar";
import { ProgressRing } from "../ui/ProgressRing";
import { SectionIcon } from "../ui/SectionIcon";
import { TopicRow } from "../ui/TopicRow";

type Filter = "all" | "todo" | "done";

export function SectionView({
  section,
  progress,
  completed,
  notes,
  previous,
  next,
  onBack,
  onToggleTopic,
  onNoteChange,
  onAddCustomTopic,
  onDeleteCustomTopic,
  onExplainTopic,
  onQuiz,
  onMock,
  onOpenSection,
}: {
  section: Section;
  progress: Progress;
  completed: Record<string, true>;
  notes: Record<string, string>;
  previous: Section | null;
  next: Section | null;
  onBack: () => void;
  onToggleTopic: (topicId: string) => void;
  onNoteChange: (topicId: string, text: string) => void;
  onAddCustomTopic: (sectionId: string, text: string) => void;
  onDeleteCustomTopic: (topicId: string) => void;
  onExplainTopic: (section: Section, topicId: string) => void;
  onQuiz: (section: Section) => void;
  onMock: (section: Section) => void;
  onOpenSection: (sectionId: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [customText, setCustomText] = useState("");
  const tone = PRIORITY_TONE[section.priority];

  const doneCount = progress.done;
  const todoCount = progress.total - progress.done;

  const visibleTopics = useMemo(() => {
    if (filter === "todo") return section.topics.filter((topic) => !completed[topic.id]);
    if (filter === "done") return section.topics.filter((topic) => Boolean(completed[topic.id]));
    return section.topics;
  }, [completed, filter, section.topics]);

  const submitCustom = (): void => {
    if (!customText.trim()) return;
    onAddCustomTopic(section.id, customText);
    setCustomText("");
  };

  return (
    <div className="view-stack section-view">
      <button type="button" className="back-link" onClick={onBack}>
        <ArrowLeft size={15} aria-hidden="true" />
        All sections
      </button>

      <section className={`section-hero tone-${tone}`}>
        <div className="section-hero-main">
          <span className={`section-hero-icon tone-${tone}`}>
            <SectionIcon name={section.icon} size={24} />
          </span>
          <div className="section-hero-copy">
            <div className="section-hero-meta">
              <PriorityChip priority={section.priority} />
              <span className="section-hero-round">Round {section.round.replace("r", "")}</span>
              <span className="section-hero-round">{progress.total} topics</span>
            </div>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
          </div>
        </div>

        <div className="section-hero-side">
          <ProgressRing
            percent={progress.percent}
            size={80}
            stroke={7}
            label={`${section.title}: ${progress.percent}% complete`}
          >
            <span className="ring-small-value">{progress.percent}%</span>
          </ProgressRing>
          <div className="section-hero-count">
            <strong>
              {progress.done}/{progress.total}
            </strong>
            <span>complete</span>
          </div>
        </div>
      </section>

      <div className="section-toolbar">
        <div className="segmented" role="tablist" aria-label="Filter topics">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className={filter === "all" ? "is-active" : ""}
            onClick={() => setFilter("all")}
          >
            All <span>{progress.total}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "todo"}
            className={filter === "todo" ? "is-active" : ""}
            onClick={() => setFilter("todo")}
          >
            To do <span>{todoCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "done"}
            className={filter === "done" ? "is-active" : ""}
            onClick={() => setFilter("done")}
          >
            Done <span>{doneCount}</span>
          </button>
        </div>

        <div className="section-toolbar-actions">
          <button type="button" className="button button--subtle button--small" onClick={() => onQuiz(section)}>
            <Sparkles size={14} aria-hidden="true" />
            Quiz me
          </button>
          <button type="button" className="button button--subtle button--small" onClick={() => onMock(section)}>
            <Users size={14} aria-hidden="true" />
            Mock round
          </button>
        </div>
      </div>

      <div className="section-progress-line">
        <ProgressBar percent={progress.percent} tone={tone} />
      </div>

      {visibleTopics.length > 0 ? (
        <ul className="topic-list">
          {visibleTopics.map((topic) => (
            <TopicRow
              key={topic.id}
              topic={topic}
              checked={Boolean(completed[topic.id])}
              note={notes[topic.id] ?? ""}
              onToggle={() => onToggleTopic(topic.id)}
              onNoteChange={(text) => onNoteChange(topic.id, text)}
              onExplain={() => onExplainTopic(section, topic.id)}
              onDelete={topic.custom ? () => onDeleteCustomTopic(topic.id) : undefined}
            />
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <CheckCircle2 size={28} aria-hidden="true" />
          <h3>{filter === "todo" ? "Nothing left in this section" : "No topics here yet"}</h3>
          <p>
            {filter === "todo"
              ? "Every topic in this section is checked off. Run a quiz or move to the next section."
              : "Switch the filter to see the rest of the section."}
          </p>
        </div>
      )}

      <form
        className="add-topic"
        onSubmit={(event) => {
          event.preventDefault();
          submitCustom();
        }}
      >
        <div className="add-topic-copy">
          <strong>Add your own topic</strong>
          <span>A question you were asked, a weak spot, or a reminder. Saved locally.</span>
        </div>
        <div className="add-topic-input">
          <input
            type="text"
            value={customText}
            onChange={(event) => setCustomText(event.target.value)}
            placeholder="e.g. Explain context transition out loud in under 60 seconds"
            maxLength={260}
            aria-label="New custom topic"
          />
          <button type="submit" className="button button--primary button--small" disabled={!customText.trim()}>
            <Plus size={14} aria-hidden="true" />
            Add topic
          </button>
        </div>
      </form>

      <nav className="section-pager" aria-label="Section navigation">
        {previous ? (
          <button
            type="button"
            className="pager-button"
            onClick={() => onOpenSection(previous.id)}
          >
            <ChevronLeft size={17} aria-hidden="true" />
            <span>
              <small>Previous</small>
              {previous.shortTitle}
            </span>
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button type="button" className="pager-button pager-button--next" onClick={() => onOpenSection(next.id)}>
            <span>
              <small>Next</small>
              {next.shortTitle}
            </span>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        ) : null}
      </nav>

      <p className="section-tip">
        <ArrowRight size={14} aria-hidden="true" />
        Tip: answer each question out loud before checking it off. Recognition is not recall.
      </p>
    </div>
  );
}
