/** Shared domain types for PrepDeck. */

export type RoundId = "r1" | "r2" | "r3" | "r4";

export type Priority = "critical" | "high" | "medium";

export type Difficulty = "Easy" | "Medium" | "Hard";

/** A topic exactly as authored in the syllabus data. */
export interface TopicSeed {
  text: string;
  /** Small contextual chip, e.g. a DAX function or HR category. */
  tag?: string;
  difficulty?: Difficulty;
}

/** A section of the interview syllabus. */
export interface SectionSeed {
  id: string;
  title: string;
  shortTitle: string;
  round: RoundId;
  priority: Priority;
  icon: SectionIcon;
  description: string;
  topics: TopicSeed[];
}

export type SectionIcon =
  | "database"
  | "chart"
  | "network"
  | "python"
  | "cloud"
  | "brain"
  | "calculator"
  | "verbal"
  | "users"
  | "messages"
  | "terminal"
  | "sigma"
  | "chart-line"
  | "box"
  | "workflow"
  | "git-branch"
  | "zap"
  | "layers"
  | "folder"
  | "briefcase"
  | "compass";

/** A topic with a stable, runtime ID. */
export interface Topic extends TopicSeed {
  id: string;
  sectionId: string;
  custom?: boolean;
}

/** A section after custom topics have been folded in. */
export interface Section extends Omit<SectionSeed, "topics"> {
  topics: Topic[];
}

/** User-created topic, persisted in localStorage. */
export interface CustomTopic {
  id: string;
  sectionId: string;
  text: string;
  createdAt: number;
}

export interface PrepState {
  completed: Record<string, true>;
  notes: Record<string, string>;
  customTopics: CustomTopic[];
  planDone: Record<string, true>;
  /** ISO dates (YYYY-MM-DD) on which the user completed something. */
  activity: Record<string, true>;
}

export interface Progress {
  done: number;
  total: number;
  percent: number;
}

export interface Round {
  id: RoundId;
  label: string;
  title: string;
  description: string;
  focus: string[];
}

export interface PlanDay {
  id: string;
  day: number;
  title: string;
  description: string;
  sections: string[];
  /** Suggested study time. */
  duration: string;
}

export interface Allocation {
  label: string;
  percent: number;
  tone: "lime" | "violet" | "blue" | "amber" | "rose" | "teal" | "slate";
  note: string;
}

export interface ReadinessRow {
  skill: string;
  status: "Strong" | "Needs revision" | "Needs preparation" | "High priority" | "Not established" | "Not assessed";
}

export type AiMode = "explain" | "quiz" | "mock" | "custom";

export interface AiContext {
  mode: AiMode;
  sectionId?: string;
  sectionTitle?: string;
  topic?: string;
}

export interface AiMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: number;
}

export type ApiErrorKind =
  | "missing-key"
  | "invalid-key"
  | "quota"
  | "rate-limit"
  | "network"
  | "timeout"
  | "empty"
  | "bad-request"
  | "unavailable"
  | "aborted"
  | "unknown";

export interface FriendlyError {
  kind: ApiErrorKind;
  title: string;
  message: string;
  retryable: boolean;
}

export type View =
  | { name: "overview" }
  | { name: "sections" }
  | { name: "section"; sectionId: string }
  | { name: "plan" }
  | { name: "guide" };

export type ThemePreference = "dark" | "light";
