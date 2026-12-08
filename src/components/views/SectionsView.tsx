import { ArrowRight, ListChecks } from "lucide-react";
import { ROUNDS } from "../../data/plan";
import type { Progress, Section } from "../../types";
import { ProgressBar } from "../ui/ProgressBar";
import { SectionCard } from "../ui/SectionCard";

function roundProgress(sections: Section[], progressById: Map<string, Progress>): Progress {
  let done = 0;
  let total = 0;
  for (const section of sections) {
    const progress = progressById.get(section.id);
    if (!progress) continue;
    done += progress.done;
    total += progress.total;
  }
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function SectionsView({
  sections,
  progressById,
  onOpenSection,
}: {
  sections: Section[];
  progressById: Map<string, Progress>;
  onOpenSection: (sectionId: string) => void;
}) {
  const totalTopics = sections.reduce((sum, section) => sum + section.topics.length, 0);

  return (
    <div className="view-stack">
      <section className="page-heading">
        <span className="eyebrow">
          <ListChecks size={14} aria-hidden="true" />
          Complete syllabus
        </span>
        <h2>Every question. Every round.</h2>
        <p>
          {sections.length} sections and {totalTopics} checkable topics, transcribed from the interview
          brief. Open a section to work through it, add notes, or ask the AI coach for a deeper answer.
        </p>
      </section>

      {ROUNDS.map((round) => {
        const roundSections = sections.filter((section) => section.round === round.id);
        const progress = roundProgress(roundSections, progressById);
        return (
          <section className="round-block" key={round.id} aria-labelledby={`round-${round.id}`}>
            <div className="round-heading">
              <div className="round-heading-copy">
                <span className={`round-pill round-pill--${round.id}`}>{round.label}</span>
                <div>
                  <h3 id={`round-${round.id}`}>{round.title}</h3>
                  <p>{round.description}</p>
                </div>
              </div>
              <div className="round-progress">
                <span>
                  {progress.done}/{progress.total} topics
                </span>
                <ProgressBar percent={progress.percent} slim />
                <strong>{progress.percent}%</strong>
              </div>
            </div>
            <div className="section-grid">
              {roundSections.map((section) => (
                <SectionCard
                  key={section.id}
                  section={section}
                  progress={progressById.get(section.id) ?? { done: 0, total: 0, percent: 0 }}
                  onOpen={() => onOpenSection(section.id)}
                />
              ))}
            </div>
            {round.id === "r2" ? (
              <div className="round-note">
                <span>Client-facing role</span>
                <p>
                  Communication is assessed here, but it shows up in every other round too. Rehearse answers
                  out loud — don’t just read them.
                </p>
                <ArrowRight size={15} aria-hidden="true" />
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
