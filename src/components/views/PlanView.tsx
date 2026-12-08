import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  Check,
  Clock3,
  Sparkles,
  Target,
} from "lucide-react";
import { CONFIRM_DATE_TASK, KEY_ADVICE, PLAN_DAYS } from "../../data/plan";
import type { View } from "../../types";
import type { PrepApi } from "../../hooks/usePrep";
import { ProgressBar } from "../ui/ProgressBar";
import { ProgressRing } from "../ui/ProgressRing";

export function PlanView({
  prep,
  onNavigate,
  onAskCoach,
}: {
  prep: PrepApi;
  onNavigate: (view: View) => void;
  onAskCoach: (prompt: string, displayText?: string) => void;
}) {
  const doneDays = PLAN_DAYS.filter((day) => prep.state.planDone[day.id]).length;
  const planPercent = Math.round((doneDays / PLAN_DAYS.length) * 100);
  const dateConfirmed = Boolean(prep.state.planDone[CONFIRM_DATE_TASK.id]);
  const totalTopics = prep.overall.total;

  return (
    <div className="view-stack">
      <section className="plan-hero">
        <div className="plan-hero-copy">
          <span className="eyebrow">
            <CalendarCheck size={14} aria-hidden="true" />
            Recommended sequence
          </span>
          <h2>Seven days to a sharper interview.</h2>
          <p>
            This is a suggested rhythm, not a countdown. Move days around to fit the date HR confirms.
            Power BI/DAX and SQL get the most repetition because that is where the role — and your gap — sit.
          </p>
          <div className="plan-hero-progress">
            <div className="plan-hero-progress-head">
              <span>
                {doneDays} of {PLAN_DAYS.length} days complete
              </span>
              <strong>{planPercent}%</strong>
            </div>
            <ProgressBar percent={planPercent} tone="lime" />
          </div>
        </div>
        <div className="plan-hero-side">
          <ProgressRing percent={planPercent} size={132} stroke={9}>
            <span className="hero-ring-value">{doneDays}</span>
            <span className="hero-ring-label">of 7 days</span>
          </ProgressRing>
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

      <div className="plan-layout">
        <div className="plan-days">
          {PLAN_DAYS.map((day) => {
            const done = Boolean(prep.state.planDone[day.id]);
            return (
              <article className={`plan-card${done ? " is-done" : ""}`} key={day.id}>
                <div className="plan-card-number">
                  <span>Day</span>
                  <strong>{day.day}</strong>
                </div>
                <div className="plan-card-body">
                  <div className="plan-card-head">
                    <h3>{day.title}</h3>
                    <span className="plan-duration">
                      <Clock3 size={13} aria-hidden="true" />
                      {day.duration}
                    </span>
                  </div>
                  <p>{day.description}</p>
                  <div className="plan-section-links">
                    {day.sections.map((sectionId) => {
                      const section = prep.sectionMap.get(sectionId);
                      if (!section) return null;
                      return (
                        <button
                          key={sectionId}
                          type="button"
                          className="section-link-chip"
                          onClick={() => onNavigate({ name: "section", sectionId })}
                        >
                          {section.shortTitle}
                          <ArrowRight size={12} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                  <div className="plan-card-actions">
                    <button
                      type="button"
                      className={`plan-check${done ? " is-done" : ""}`}
                      role="checkbox"
                      aria-checked={done}
                      onClick={() => prep.togglePlanItem(day.id)}
                    >
                      <span className="plan-check-box">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      {done ? "Day complete" : "Mark day complete"}
                    </button>
                    <button
                      type="button"
                      className="button button--ghost button--small"
                      onClick={() =>
                        onAskCoach(
                          `Create a focused ${day.duration} study drill for Day ${day.day} — ${day.title}. Cover: ${day.description}. Ask me one question at a time, mix recall and scenario questions, and give short feedback after each answer.`,
                          `Drill Day ${day.day}: ${day.title}`,
                        )
                      }
                    >
                      <Sparkles size={14} aria-hidden="true" />
                      AI drill
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="plan-side">
          <article className="panel">
            <div className="panel-head">
              <div>
                <h3>
                  <Target size={17} aria-hidden="true" /> Sprint rules
                </h3>
                <p>Three decisions that matter more than extra hours.</p>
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
          </article>

          <article className="panel">
            <div className="panel-head">
              <div>
                <h3>Sprint by the numbers</h3>
                <p>What you are actually covering.</p>
              </div>
            </div>
            <dl className="mini-stats">
              <div>
                <dt>Syllabus topics</dt>
                <dd>{totalTopics}</dd>
              </div>
              <div>
                <dt>Sections</dt>
                <dd>{prep.sections.length}</dd>
              </div>
              <div>
                <dt>Completed</dt>
                <dd>{prep.overall.done}</dd>
              </div>
              <div>
                <dt>Current streak</dt>
                <dd>{prep.streak} days</dd>
              </div>
            </dl>
            <p className="panel-footnote">
              A single topic is a win. The streak is only there to keep you honest.
            </p>
          </article>
        </aside>
      </div>
    </div>
  );
}
