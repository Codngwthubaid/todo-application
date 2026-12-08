import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  ClipboardCheck,
  Lightbulb,
  MessagesSquare,
  Sparkles,
} from "lucide-react";
import { INTERVIEW_META, KEY_ADVICE, ROUNDS } from "../../data/plan";
import type { Section, View } from "../../types";
import { ArchitectureFlow } from "../ui/ArchitectureFlow";
import { ReadinessTable } from "../ui/ReadinessTable";

export function GuideView({
  sections,
  dateConfirmed,
  onNavigate,
}: {
  sections: Section[];
  dateConfirmed: boolean;
  onNavigate: (view: View) => void;
}) {
  return (
    <div className="view-stack">
      <section className="page-heading">
        <span className="eyebrow">
          <ClipboardCheck size={14} aria-hidden="true" />
          Interview guide
        </span>
        <h2>Know the loop. Know the gaps.</h2>
        <p>
          {INTERVIEW_META.role} at {INTERVIEW_META.company}. Four rounds, each testing a different muscle.
          These questions are predicted from the job description and interview structure — not verified
          previous company questions. Use this page to see what is coming and where to spend your energy.
        </p>
      </section>

      <section className={`guide-note${dateConfirmed ? " is-confirmed" : ""}`}>
        <span className="guide-note-icon">
          {dateConfirmed ? <BadgeCheck size={20} aria-hidden="true" /> : <CalendarClock size={20} aria-hidden="true" />}
        </span>
        <div>
          <strong>{dateConfirmed ? "Interview date marked as confirmed" : "The invitation dates have passed"}</strong>
          <p>
            {dateConfirmed
              ? "Update this if HR moves the date again. The plan is a sequence, not a countdown."
              : `The brief mentioned ${INTERVIEW_META.originalDates}. Confirm the updated date with HR before you schedule anything around it.`}
          </p>
        </div>
        <button type="button" className="button button--subtle button--small" onClick={() => onNavigate({ name: "plan" })}>
          Open study plan <ArrowRight size={14} />
        </button>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <h3>The four rounds</h3>
            <p>What each interviewer is trying to find out.</p>
          </div>
        </div>
        <div className="round-card-grid">
          {ROUNDS.map((round, index) => {
            const roundSections = sections.filter((section) => section.round === round.id);
            return (
              <article className={`round-card round-card--${round.id}`} key={round.id}>
                <div className="round-card-top">
                  <span className="round-card-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="round-card-label">
                    {round.label} · {round.title}
                  </span>
                </div>
                <p>{round.description}</p>
                <div className="round-card-focus">
                  {round.focus.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
                <div className="round-card-sections">
                  {roundSections.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      className="section-link-chip"
                      onClick={() => onNavigate({ name: "section", sectionId: section.id })}
                    >
                      {section.shortTitle}
                      <ArrowRight size={12} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <ArchitectureFlow onOpenProjects={() => onNavigate({ name: "section", sectionId: "projects" })} />

      <section className="guide-grid">
        <article className="panel">
          <div className="panel-head">
            <div>
              <h3>
                <Sparkles size={17} aria-hidden="true" /> Readiness snapshot
              </h3>
              <p>Prioritize the orange and red rows first.</p>
            </div>
          </div>
          <ReadinessTable />
        </article>

        <article className="panel">
          <div className="panel-head">
            <div>
              <h3>
                <Lightbulb size={17} aria-hidden="true" /> Preparation strategy
              </h3>
              <p>From the brief, in priority order.</p>
            </div>
          </div>
          <ol className="advice-list">
            {KEY_ADVICE.map((item) => (
              <li key={item.title}>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
          <div className="strategy-callout">
            <MessagesSquare size={17} aria-hidden="true" />
            <p>
              This is a client-facing consulting role. You will be judged on how clearly you explain a
              trade-off, not only on whether you know the syntax.
            </p>
          </div>
        </article>
      </section>

      <section className="guide-cta">
        <div>
          <span className="eyebrow">Final check</span>
          <h3>Can you tell each project story in five minutes?</h3>
          <p>
            Architecture, ingestion, transformations, failures, validation and scale. If any layer is fuzzy,
            open a mock interview and explain it to the coach.
          </p>
        </div>
        <button
          type="button"
          className="button button--primary"
          onClick={() => onNavigate({ name: "section", sectionId: "projects" })}
        >
          Open project questions <ArrowRight size={15} />
        </button>
      </section>
    </div>
  );
}
