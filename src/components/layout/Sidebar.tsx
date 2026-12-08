import {
  CalendarDays,
  Compass,
  LayoutDashboard,
  ListChecks,
  Sparkles,
} from "lucide-react";
import type { Progress, Section, View } from "../../types";
import { ROUNDS } from "../../data/plan";
import { ProgressBar } from "../ui/ProgressBar";
import { SectionIcon } from "../ui/SectionIcon";

const NAV_ITEMS: Array<{
  view: View;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { view: { name: "overview" }, label: "Overview", icon: LayoutDashboard },
  { view: { name: "sections" }, label: "All topics", icon: ListChecks },
  { view: { name: "plan" }, label: "Study plan", icon: CalendarDays },
  { view: { name: "guide" }, label: "Interview guide", icon: Compass },
];

export function Sidebar({
  sections,
  progressById,
  overall,
  view,
  onNavigate,
  onOpenAi,
}: {
  sections: Section[];
  progressById: Map<string, Progress>;
  overall: Progress;
  view: View;
  onNavigate: (view: View) => void;
  onOpenAi: () => void;
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
            <path
              d="M5 12.5 10 17.5 19 7"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="brand-copy">
          <span className="brand-name">PrepDeck</span>
          <span className="brand-sub">Interview command center</span>
        </span>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const active = view.name === item.view.name;
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              className={`nav-item${active ? " is-active" : ""}`}
              onClick={() => onNavigate(item.view)}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-scroll">
        <p className="sidebar-label">Syllabus by round</p>
        {ROUNDS.map((round) => {
          const roundSections = sections.filter((section) => section.round === round.id);
          if (roundSections.length === 0) return null;
          return (
            <div className="sidebar-round" key={round.id}>
              <p className="sidebar-round-label">
                <span>{round.label}</span>
                {round.title}
              </p>
              <ul className="sidebar-section-list">
                {roundSections.map((section) => {
                  const progress = progressById.get(section.id) ?? { done: 0, total: 0, percent: 0 };
                  const active = view.name === "section" && view.sectionId === section.id;
                  return (
                    <li key={section.id}>
                      <button
                        type="button"
                        className={`sidebar-section${active ? " is-active" : ""}`}
                        onClick={() => onNavigate({ name: "section", sectionId: section.id })}
                        aria-current={active ? "page" : undefined}
                      >
                        <span className="sidebar-section-icon">
                          <SectionIcon name={section.icon} size={14} />
                        </span>
                        <span className="sidebar-section-name">{section.shortTitle}</span>
                        <span
                          className={`sidebar-section-count${progress.percent === 100 ? " is-complete" : ""}`}
                        >
                          {progress.done}/{progress.total}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="sidebar-foot">
        <div className="sidebar-progress">
          <div className="sidebar-progress-top">
            <span>Overall progress</span>
            <strong>{overall.percent}%</strong>
          </div>
          <ProgressBar percent={overall.percent} tone="lime" slim />
          <span className="sidebar-progress-meta">
            {overall.done} of {overall.total} topics complete
          </span>
        </div>
        <button type="button" className="sidebar-ai" onClick={onOpenAi}>
          <Sparkles size={16} aria-hidden="true" />
          <span>Ask the AI coach</span>
        </button>
      </div>
    </aside>
  );
}
