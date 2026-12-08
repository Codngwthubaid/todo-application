import type { Priority } from "../types";

export const PRIORITY_TONE: Record<Priority, "lime" | "violet" | "blue"> = {
  critical: "lime",
  high: "violet",
  medium: "blue",
};
