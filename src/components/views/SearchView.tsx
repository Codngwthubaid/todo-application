import { ArrowRight, SearchX, Sparkles } from "lucide-react";
import { useMemo } from "react";
import type { Section } from "../../types";
import { SEARCH_SHORTCUT_LABEL } from "../../utils/platform";
import { SectionIcon } from "../ui/SectionIcon";
import { TagChip } from "../ui/Chips";
import { TopicRow } from "../ui/TopicRow";

interface TopicGroup {
  section: Section;
  matches: Section["topics"];
}

export function SearchView({
  query,
  sections,
  completed,
  notes,
  onOpenSection,
  onToggleTopic,
  onNoteChange,
  onExplainTopic,
  onClearSearch,
}: {
  query: string;
  sections: Section[];
  completed: Record<string, true>;
  notes: Record<string, string>;
  onOpenSection: (sectionId: string) => void;
  onToggleTopic: (topicId: string) => void;
  onNoteChange: (topicId: string, text: string) => void;
  onExplainTopic: (section: Section, topicId: string) => void;
  onClearSearch: () => void;
}) {
  const trimmed = query.trim();
  const lowered = trimmed.toLowerCase();

  const { topicGroups, sectionMatches, topicCount } = useMemo(() => {
    const groups: TopicGroup[] = [];
    const sectionHits: Section[] = [];
    let count = 0;

    for (const section of sections) {
      const sectionMatchesQuery =
        section.title.toLowerCase().includes(lowered) ||
        section.shortTitle.toLowerCase().includes(lowered) ||
        section.description.toLowerCase().includes(lowered);

      if (sectionMatchesQuery) sectionHits.push(section);

      const matches = section.topics.filter(
        (topic) =>
          topic.text.toLowerCase().includes(lowered) ||
          (topic.tag ?? "").toLowerCase().includes(lowered) ||
          (topic.difficulty ?? "").toLowerCase().includes(lowered),
      );

      if (matches.length > 0) {
        groups.push({ section, matches });
        count += matches.length;
      }
    }

    return { topicGroups: groups, sectionMatches: sectionHits, topicCount: count };
  }, [lowered, sections]);

  const total = topicCount + sectionMatches.length;
  const summary = [
    topicCount > 0
      ? `${topicCount} matching topic${topicCount === 1 ? "" : "s"} across ${topicGroups.length} section${
          topicGroups.length === 1 ? "" : "s"
        }`
      : null,
    sectionMatches.length > 0
      ? `${sectionMatches.length} matching section${sectionMatches.length === 1 ? "" : "s"}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="view-stack">
      <section className="page-heading search-heading">
        <span className="eyebrow">
          <Sparkles size={14} aria-hidden="true" />
          Search
        </span>
        <h2>
          Results for <span className="text-accent">“{trimmed}”</span>
        </h2>
        <p>{total === 0 ? "No matching topics or sections." : `${summary}.`}</p>
      </section>

      {total === 0 ? (
        <div className="empty-state empty-state--search">
          <SearchX size={32} aria-hidden="true" />
          <h3>Nothing matched that search</h3>
          <p>Try a shorter phrase, a DAX function name, or a section title like “Power BI”.</p>
          <button type="button" className="button button--subtle" onClick={onClearSearch}>
            Clear search
          </button>
        </div>
      ) : null}

      {sectionMatches.length > 0 ? (
        <section className="search-sections">
          <h3 className="result-label">Sections</h3>
          <div className="search-section-grid">
            {sectionMatches.map((section) => (
              <button
                key={section.id}
                type="button"
                className="search-section-card"
                onClick={() => onOpenSection(section.id)}
              >
                <span className="search-section-icon">
                  <SectionIcon name={section.icon} size={17} />
                </span>
                <span className="search-section-copy">
                  <strong>{section.title}</strong>
                  <span>{section.topics.length} topics</span>
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {topicGroups.map(({ section, matches }) => (
        <section className="search-group" key={section.id}>
          <div className="search-group-head">
            <div className="search-group-title">
              <span className="search-group-icon">
                <SectionIcon name={section.icon} size={15} />
              </span>
              <strong>{section.title}</strong>
              <span className="result-count">{matches.length}</span>
            </div>
            <button type="button" className="link-button" onClick={() => onOpenSection(section.id)}>
              Open section <ArrowRight size={13} />
            </button>
          </div>
          <ul className="topic-list">
            {matches.map((topic) => (
              <TopicRow
                key={topic.id}
                topic={topic}
                checked={Boolean(completed[topic.id])}
                note={notes[topic.id] ?? ""}
                highlight={trimmed}
                onToggle={() => onToggleTopic(topic.id)}
                onNoteChange={(text) => onNoteChange(topic.id, text)}
                onExplain={() => onExplainTopic(section, topic.id)}
              />
            ))}
          </ul>
        </section>
      ))}

      {topicGroups.length > 0 ? (
        <p className="search-footnote">
          <TagChip label="Tip" /> Press <kbd>{SEARCH_SHORTCUT_LABEL}</kbd> from anywhere to jump back to search.
        </p>
      ) : null}
    </div>
  );
}
