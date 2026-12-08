import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  Check,
  Flame,
  FolderKanban,
  Layers3,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { ALLOCATIONS, CONFIRM_DATE_TASK, PLAN_DAYS } from "../../data/plan";
import type { Progress, Section, SectionIcon as SectionIconName, View } from "../../types";
import type { PrepApi } from "../../hooks/usePrep";
import { ProgressBar } from "../ui/ProgressBar";
import { ProgressRing } from "../ui/ProgressRing";
import { SectionIcon } from "../ui/SectionIcon";

interface Track {
  title: string;
  subtitle: string;
  icon: SectionIconName;
  tone: string;
  sectionIds: string[];
}

const TRACKS: Track[] = [
  {
    title: "SQL",
    subtitle: "Theory, 25 queries and scenario answers",
    icon: "database",
    tone: "lime",
    sectionIds: ["sql-mcq", "sql-practical", "sql-scenarios"],
  },
  {
    title: "Power BI & DAX",
    subtitle: "Concepts, measures and troubleshooting",
    icon: "chart",
    tone: "violet",
    sectionIds: ["powerbi-mcq", "dax-practical", "pbi-scenarios"],
  },
  {
    title: "Data modelling & ETL",
    subtitle: "Warehouse design, SCDs and the Medallion story",
    icon: "box",
    tone: "blue",
    sectionIds: ["data-engineering", "data-modelling"],
  },
  {
    title: "Projects & architecture",
    subtitle: "Defend every line of the NYC Taxi and RideShare stories",
    icon: "folder",
    tone: "amber",
    sectionIds: ["projects", "adf", "databricks-pyspark"],
  },
];

function combine(sectionIds: string[], prep: PrepApi): Progress {
  let done = 0;
  let total = 0;
  for (const id of sectionIds) {
    const progress = prep.getSectionProgress(id);
    done += progress.done;
    total += progress.total;
  }
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

function nextTopicInTrack(sectionIds: string[], prep: PrepApi): { section: Section; topicText: string } | null {
  for (const id of sectionIds) {
    const section = prep.sectionMap.get(id);
    if (!section) continue;
    const topic = section.topics.find((item) => !prep.state.completed[item.id]);
    if (topic) return { section, topicText: topic.text };
  }
  return null;
}

export function OverviewView({
  prep,
  onNavigate,
  onOpenAi,
}: {
  prep: PrepApi;
  onNavigate: (view: View) => void;
  onOpenAi: () => void;
}) {
  const { overall, streak, continueTarget, sections, progressById } = prep;
  const mastered = sections.filter((section) => (progressById.get(section.id)?.percent ?? 0) === 100).length;
  const criticalLeft = sections
    .filter((section) => section.priority === "critical")
    .reduce((sum, section) => sum + (section.topics.length - (progressById.get(section.id)?.done ?? 0)), 0);
  const dateConfirmed = Boolean(prep.state.planDone[CONFIRM_DATE_TASK.id]);
  const planDone = PLAN_DAYS.filter((day) => prep.state.planDone[day.id]).length;

  return (
    <div className="view-stack">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="live-dot" aria-hidden="true" />
            {sections.length} sections · 4 interview rounds
          </span>
          <h2>
            Walk in ready.
            <br />
            <span className="text-accent">Not almost ready.</span>
          </h2>
          <p>
            Every question from your brief, in one honest checklist. Track what you know, drill what you
            don’t, and use the AI coach when you want to go deeper.
          </p>
          <div className="hero-actions">
            {continueTarget ? (
              <button
                type="button"
                className="button button--primary button--large"
                onClick={() => onNavigate({ name: "section", sectionId: continueTarget.section.id })}
              >
                Continue with {continueTarget.section.shortTitle}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            ) : (
              <span className="hero-complete">
                <Trophy size={17} /> Every topic is complete. Run a mock interview.
              </span>
            )}
            <button type="button" className="button button--ghost button--large" onClick={onOpenAi}>
              <Sparkles size={16} aria-hidden="true" />
              Ask the AI coach
            </button>
          </div>
          {continueTarget ? (
            <p className="hero-next">
              <span>Up next</span>
              {continueTarget.topic.text}
            </p>
          ) : null}
        </div>

        <div className="hero-progress" aria-label="Overall preparation progress">
          <ProgressRing
            percent={overall.percent}
            size={168}
            stroke={11}
            label={`${overall.done} of ${overall.total} topics complete`}
          >
            <span className="hero-ring-value">{overall.percent}%</span>
            <span className="hero-ring-label">prepared</span>
          </ProgressRing>
          <div className="hero-progress-meta">
            <strong>
              {overall.done} <span>/ {overall.total}</span>
            </strong>
            <span>topics checked off</span>
          </div>
        </div>
      </section>

      {!dateConfirmed ? (
        <section className="alert-card" aria-label="Action needed">
          <span className="alert-icon">
            <CalendarClock size={20} aria-hidden="true" />
          </span>
          <div className="alert-copy">
            <strong>{CONFIRM_DATE_TASK.title}</strong>
            <p>{CONFIRM_DATE_TASK.description}</p>
          </div>
          <button
            type="button"
            className="button button--subtle"
            onClick={() => prep.togglePlanItem(CONFIRM_DATE_TASK.id)}
          >
            <Check size={15} aria-hidden="true" />
            Mark confirmed
          </button>
        </section>
      ) : null}

      <section className="stat-grid" aria-label="Preparation stats">
        <article className="stat-card">
          <span className="stat-icon tone-lime">
            <Target size={18} />
          </span>
          <div>
            <strong>{overall.done}</strong>
            <span>topics complete</span>
          </div>
          <span className="stat-foot">{Math.max(0, overall.total - overall.done)} to go</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon tone-violet">
            <Flame size={18} />
          </span>
          <div>
            <strong>{streak}</strong>
            <span>day streak</span>
          </div>
          <span className="stat-foot">{prep.completedToday ? "Active today" : "Start with one topic"}</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon tone-blue">
            <Layers3 size={18} />
          </span>
          <div>
            <strong>
              {mastered}
              <em>/{sections.length}</em>
            </strong>
            <span>sections mastered</span>
          </div>
          <span className="stat-foot">{criticalLeft} critical topics left</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon tone-amber">
            <CalendarDays size={18} />
          </span>
          <div>
            <strong>
              {planDone}
              <em>/7</em>
            </strong>
            <span>sprint days done</span>
          </div>
          <button type="button" className="stat-link" onClick={() => onNavigate({ name: "plan" })}>
            Open plan <ArrowRight size={13} />
          </button>
        </article>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <h3>Focus first</h3>
            <p>The four tracks that carry the most weight in this interview.</p>
          </div>
          <button type="button" className="link-button" onClick={() => onNavigate({ name: "sections" })}>
            All sections <ArrowRight size={14} />
          </button>
        </div>
        <div className="track-grid">
          {TRACKS.map((track) => {
            const progress = combine(track.sectionIds, prep);
            const next = nextTopicInTrack(track.sectionIds, prep);
            return (
              <button
                key={track.title}
                type="button"
                className={`track-card tone-${track.tone}`}
                onClick={() =>
                  next
                    ? onNavigate({ name: "section", sectionId: next.section.id })
                    : onNavigate({ name: "sections" })
                }
              >
                <span className="track-top">
                  <span className={`track-icon tone-${track.tone}`}>
                    <SectionIcon name={track.icon} size={19} />
                  </span>
                  <span className="track-percent">{progress.percent}%</span>
                </span>
                <span className="track-title">{track.title}</span>
                <span className="track-subtitle">{track.subtitle}</span>
                <ProgressBar percent={progress.percent} tone={track.tone} slim />
                <span className="track-foot">
                  <span className="track-count">
                    {progress.done}/{progress.total} complete
                  </span>
                  <span className="track-next">
                    {next ? (
                      <>
                        Next up <ArrowRight size={13} />
                      </>
                    ) : (
                      <>
                        Mastered <Check size={13} />
                      </>
                    )}
                  </span>
                </span>
                {next ? <span className="track-next-text">{next.topicText}</span> : null}
              </button>
            );
          })}
        </div>
      </section>

      <section className="overview-columns">
        <article className="panel">
          <div className="panel-head">
            <div>
              <h3>
                <CalendarDays size={17} aria-hidden="true" /> 7-day sprint
              </h3>
              <p>A suggested path. Check days off as you go.</p>
            </div>
            <button type="button" className="link-button" onClick={() => onNavigate({ name: "plan" })}>
              View plan <ArrowRight size={14} />
            </button>
          </div>
          <ul className="sprint-list">
            {PLAN_DAYS.map((day) => {
              const done = Boolean(prep.state.planDone[day.id]);
              return (
                <li key={day.id} className={done ? "is-done" : ""}>
                  <button
                    type="button"
                    className="check-button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={`Mark day ${day.day} ${done ? "incomplete" : "complete"}`}
                    onClick={() => prep.togglePlanItem(day.id)}
                  >
                    <Check size={12} strokeWidth={3} />
                  </button>
                  <span className="sprint-day">Day {day.day}</span>
                  <span className="sprint-title">{day.title}</span>
                  <span className="sprint-duration">{day.duration}</span>
                </li>
              );
            })}
          </ul>
        </article>

        <article className="panel">
          <div className="panel-head">
            <div>
              <h3>
                <Target size={17} aria-hidden="true" /> Where to spend your time
              </h3>
              <p>Recommended study allocation from the brief.</p>
            </div>
          </div>
          <div className="allocation-list">
            {ALLOCATIONS.map((item) => (
              <div className="allocation-row" key={item.label}>
                <div className="allocation-top">
                  <span>{item.label}</span>
                  <strong>{item.percent}%</strong>
                </div>
                <div className="allocation-track">
                  <span
                    className={`allocation-fill tone-${item.tone}`}
                    style={{ width: `${(item.percent / 30) * 100}%` }}
                  />
                </div>
                <p>{item.note}</p>
              </div>
            ))}
          </div>
          <p className="panel-footnote">
            These are study recommendations, not the company’s official weightings.
          </p>
        </article>
      </section>

      <section className="coach-banner">
        <span className="coach-banner-icon">
          <Sparkles size={22} aria-hidden="true" />
        </span>
        <div className="coach-banner-copy">
          <h3>Stuck on an answer? Interrogate it.</h3>
          <p>
            Use the coach to explain a topic, run a one-question-at-a-time quiz, or sit a realistic mock
            interview. Powered by <code>openai/gpt-oss-20b</code>.
          </p>
        </div>
        <button type="button" className="button button--primary" onClick={onOpenAi}>
          Open AI Coach <ArrowRight size={16} />
        </button>
      </section>

      <footer className="app-footer">
        <FolderKanban size={14} aria-hidden="true" />
        <span>PrepDeck · built for the {`Data & BI Consultant`} interview loop</span>
        <span className="footer-dot" aria-hidden="true" />
        <span>Progress is saved only in this browser</span>
      </footer>
    </div>
  );
}
