import { useCallback, useMemo } from "react";
import { SECTIONS, getTopicId } from "../data/sections";
import { STORAGE_KEYS } from "../config";
import type { CustomTopic, PrepState, Progress, Section, Topic } from "../types";
import { computeStreak, toDateKey } from "../utils/date";
import { createId } from "../utils/id";
import { usePersistentState } from "./usePersistentState";

const EMPTY_STATE: PrepState = {
  completed: {},
  notes: {},
  customTopics: [],
  planDone: {},
  activity: {},
};

const PRIORITY_RANK: Record<Section["priority"], number> = {
  critical: 0,
  high: 1,
  medium: 2,
};

function progressOf(topics: Topic[], completed: PrepState["completed"]): Progress {
  const done = topics.reduce((count, topic) => (completed[topic.id] ? count + 1 : count), 0);
  const total = topics.length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export interface PrepApi {
  state: PrepState;
  sections: Section[];
  sectionMap: Map<string, Section>;
  progressById: Map<string, Progress>;
  overall: Progress;
  streak: number;
  completedToday: boolean;
  toggleTopic: (topicId: string) => void;
  setNote: (topicId: string, text: string) => void;
  addCustomTopic: (sectionId: string, text: string) => void;
  deleteCustomTopic: (topicId: string) => void;
  togglePlanItem: (id: string) => void;
  resetProgress: () => void;
  continueTarget: { section: Section; topic: Topic } | null;
  getSectionProgress: (sectionId: string) => Progress;
}

export function usePrep(): PrepApi {
  const [rawState, setState] = usePersistentState<PrepState>(STORAGE_KEYS.state, EMPTY_STATE);

  // Tolerate older/partial persisted payloads.
  const state: PrepState = {
    completed: rawState?.completed ?? {},
    notes: rawState?.notes ?? {},
    customTopics: rawState?.customTopics ?? [],
    planDone: rawState?.planDone ?? {},
    activity: rawState?.activity ?? {},
  };

  const sections = useMemo<Section[]>(() => {
    return SECTIONS.map((seed) => {
      const baseTopics: Topic[] = seed.topics.map((topic, index) => ({
        ...topic,
        id: getTopicId(seed.id, index),
        sectionId: seed.id,
      }));
      const customTopics: Topic[] = state.customTopics
        .filter((custom) => custom.sectionId === seed.id)
        .map((custom: CustomTopic) => ({
          id: custom.id,
          sectionId: custom.sectionId,
          text: custom.text,
          custom: true,
          tag: "Custom",
        }));
      return { ...seed, topics: [...baseTopics, ...customTopics] };
    });
  }, [state.customTopics]);

  const sectionMap = useMemo(() => new Map(sections.map((section) => [section.id, section])), [sections]);

  const progressById = useMemo(() => {
    const map = new Map<string, Progress>();
    for (const section of sections) {
      map.set(section.id, progressOf(section.topics, state.completed));
    }
    return map;
  }, [sections, state.completed]);

  const overall = useMemo<Progress>(() => {
    let done = 0;
    let total = 0;
    for (const progress of progressById.values()) {
      done += progress.done;
      total += progress.total;
    }
    return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
  }, [progressById]);

  const streak = useMemo(() => computeStreak(state.activity), [state.activity]);
  const completedToday = useMemo(
    () => Object.keys(state.activity).filter((key) => key === toDateKey()).length > 0,
    [state.activity],
  );

  const toggleTopic = useCallback(
    (topicId: string) => {
      setState((previous) => {
        const wasDone = Boolean(previous.completed[topicId]);
        const completed = { ...previous.completed };
        if (wasDone) {
          delete completed[topicId];
        } else {
          completed[topicId] = true;
        }
        return {
          ...previous,
          completed,
          activity: wasDone ? previous.activity : { ...previous.activity, [toDateKey()]: true },
        };
      });
    },
    [setState],
  );

  const setNote = useCallback(
    (topicId: string, text: string) => {
      setState((previous) => {
        const notes = { ...previous.notes };
        if (text.trim().length === 0) {
          delete notes[topicId];
        } else {
          notes[topicId] = text;
        }
        return { ...previous, notes };
      });
    },
    [setState],
  );

  const addCustomTopic = useCallback(
    (sectionId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((previous) => ({
        ...previous,
        customTopics: [
          ...previous.customTopics,
          { id: createId("custom"), sectionId, text: trimmed, createdAt: Date.now() },
        ],
      }));
    },
    [setState],
  );

  const deleteCustomTopic = useCallback(
    (topicId: string) => {
      setState((previous) => {
        const completed = { ...previous.completed };
        const notes = { ...previous.notes };
        delete completed[topicId];
        delete notes[topicId];
        return {
          ...previous,
          completed,
          notes,
          customTopics: previous.customTopics.filter((topic) => topic.id !== topicId),
        };
      });
    },
    [setState],
  );

  const togglePlanItem = useCallback(
    (id: string) => {
      setState((previous) => {
        const wasDone = Boolean(previous.planDone[id]);
        const planDone = { ...previous.planDone };
        if (wasDone) {
          delete planDone[id];
        } else {
          planDone[id] = true;
        }
        return {
          ...previous,
          planDone,
          activity: wasDone ? previous.activity : { ...previous.activity, [toDateKey()]: true },
        };
      });
    },
    [setState],
  );

  const resetProgress = useCallback(() => {
    setState((previous) => ({
      ...EMPTY_STATE,
      customTopics: previous.customTopics,
    }));
  }, [setState]);

  const continueTarget = useMemo(() => {
    const ordered = [...sections].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    for (const section of ordered) {
      const topic = section.topics.find((item) => !state.completed[item.id]);
      if (topic) return { section, topic };
    }
    return null;
  }, [sections, state.completed]);

  const getSectionProgress = useCallback(
    (sectionId: string): Progress => progressById.get(sectionId) ?? { done: 0, total: 0, percent: 0 },
    [progressById],
  );

  return {
    state,
    sections,
    sectionMap,
    progressById,
    overall,
    streak,
    completedToday,
    toggleTopic,
    setNote,
    addCustomTopic,
    deleteCustomTopic,
    togglePlanItem,
    resetProgress,
    continueTarget,
    getSectionProgress,
  };
}
