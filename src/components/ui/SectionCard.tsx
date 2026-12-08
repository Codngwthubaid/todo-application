import { ArrowUpRight } from "lucide-react";
import type { Progress, Section } from "../../types";
import { PRIORITY_TONE } from "../../utils/tones";
import { PriorityChip } from "./Chips";
import { ProgressBar } from "./ProgressBar";
import { SectionIcon } from "./SectionIcon";

export function SectionCard({
  section,
  progress,
  onOpen,
}: {
  section: Section;
  progress: Progress;
  onOpen: () => void;
}) {
  const tone = PRIORITY_TONE[section.priority];
  return (
    <button type="button" className="section-card" onClick={onOpen}>
      <span className={`section-card-icon tone-${tone}`}>
        <SectionIcon name={section.icon} size={20} />
      </span>
      <span className="section-card-title-row">
        <span className="section-card-title">{section.title}</span>
        <ArrowUpRight size={15} className="section-card-arrow" aria-hidden="true" />
      </span>
      <span className="section-card-description">{section.description}</span>
      <span className="section-card-meta">
        <PriorityChip priority={section.priority} />
        <span className="section-card-count">
          {progress.done}/{progress.total}
        </span>
      </span>
      <ProgressBar percent={progress.percent} tone={tone} slim />
    </button>
  );
}
