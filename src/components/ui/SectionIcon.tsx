import {
  BarChart3,
  Box,
  BrainCircuit,
  Briefcase,
  Calculator,
  Cloud,
  Database,
  FileCode2,
  FolderKanban,
  GitBranch,
  Layers,
  LineChart,
  MessageSquare,
  Network,
  Sigma,
  SpellCheck,
  Terminal,
  Users,
  Workflow,
  Zap,
} from "lucide-react";
import type { ComponentType } from "react";
import type { SectionIcon as SectionIconName } from "../../types";

const ICONS: Record<SectionIconName, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  database: Database,
  chart: BarChart3,
  network: Network,
  python: FileCode2,
  cloud: Cloud,
  brain: BrainCircuit,
  calculator: Calculator,
  verbal: SpellCheck,
  users: Users,
  messages: MessageSquare,
  terminal: Terminal,
  sigma: Sigma,
  "chart-line": LineChart,
  box: Box,
  workflow: Workflow,
  "git-branch": GitBranch,
  zap: Zap,
  layers: Layers,
  folder: FolderKanban,
  briefcase: Briefcase,
  compass: LineChart,
};

export function SectionIcon({
  name,
  size = 18,
  strokeWidth = 1.8,
}: {
  name: SectionIconName;
  size?: number;
  strokeWidth?: number;
}) {
  const Icon = ICONS[name];
  return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}
