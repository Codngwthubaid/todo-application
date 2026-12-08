import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Sidebar } from "./components/layout/Sidebar";
import { TopBar } from "./components/layout/TopBar";
import { SettingsModal } from "./components/SettingsModal";
import { GuideView } from "./components/views/GuideView";
import { OverviewView } from "./components/views/OverviewView";
import { PlanView } from "./components/views/PlanView";
import { SearchView } from "./components/views/SearchView";
import { SectionView } from "./components/views/SectionView";
import { SectionsView } from "./components/views/SectionsView";
import { CONFIRM_DATE_TASK, ROUNDS } from "./data/plan";
import { useAiCoach } from "./hooks/useAiCoach";
import { usePrep } from "./hooks/usePrep";
import { useTheme } from "./hooks/useTheme";
import { isApiKeyConfigured } from "./services/ai";
import { restoreFocus, trapTab } from "./utils/focus";
import { lockBodyScroll } from "./utils/scrollLock";
import type { Section, View } from "./types";

const AiPanel = lazy(() =>
  import("./components/ai/AiPanel").then((module) => ({ default: module.AiPanel })),
);

const DATE_LABEL = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

function viewFromHash(): View | null {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [root, param] = raw.split("/");
  if (root === "" || root === "overview") return { name: "overview" };
  if (root === "sections") return { name: "sections" };
  if (root === "plan") return { name: "plan" };
  if (root === "guide") return { name: "guide" };
  if (root === "section" && param) {
    try {
      return { name: "section", sectionId: decodeURIComponent(param) };
    } catch {
      // Malformed escape, e.g. #/section/%E0%A4%A. Falls through to the index.
      return { name: "section", sectionId: param };
    }
  }
  return null;
}

function hashForView(view: View): string {
  if (view.name === "section") return `#/section/${encodeURIComponent(view.sectionId)}`;
  return `#/${view.name}`;
}

export default function App() {
  const prep = usePrep();
  const { theme, toggle, setTheme } = useTheme();
  const coach = useAiCoach();

  const [view, setView] = useState<View>(() => viewFromHash() ?? { name: "overview" });
  const [search, setSearch] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoaded, setAiLoaded] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(() => isApiKeyConfigured());
  const contentRef = useRef<HTMLElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  const currentSection = view.name === "section" ? prep.sectionMap.get(view.sectionId) : undefined;

  useEffect(() => {
    if (aiOpen) setAiLoaded(true);
  }, [aiOpen]);

  const navigate = useCallback((next: View, options?: { replace?: boolean }) => {
    setView(next);
    setSearch("");
    setMobileNavOpen(false);
    const hash = hashForView(next);
    if (window.location.hash !== hash) {
      if (options?.replace) {
        window.history.replaceState(null, "", hash);
      } else {
        window.history.pushState(null, "", hash);
      }
    }
    contentRef.current?.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (view.name === "section" && !prep.sectionMap.has(view.sectionId)) {
      navigate({ name: "sections" }, { replace: true });
    }
  }, [navigate, prep.sectionMap, view]);

  useEffect(() => {
    const onHistoryChange = (): void => {
      const next = viewFromHash();
      if (!next) return;
      setView(next);
      setSearch("");
      setMobileNavOpen(false);
      contentRef.current?.scrollTo({ top: 0 });
    };
    window.addEventListener("popstate", onHistoryChange);
    window.addEventListener("hashchange", onHistoryChange);
    return () => {
      window.removeEventListener("popstate", onHistoryChange);
      window.removeEventListener("hashchange", onHistoryChange);
    };
  }, []);

  const openSection = useCallback(
    (sectionId: string) => {
      navigate({ name: "section", sectionId });
    },
    [navigate],
  );

  const explainTopic = useCallback(
    (section: Section, topicId: string) => {
      const topic = section.topics.find((item) => item.id === topicId);
      if (!topic) return;
      coach.explainTopic(section, topic);
      setAiOpen(true);
    },
    [coach],
  );

  const startQuiz = useCallback(
    (section?: Section) => {
      coach.startQuiz(section);
      setAiOpen(true);
    },
    [coach],
  );

  const startMock = useCallback(
    (section?: Section) => {
      coach.startMock(section);
      setAiOpen(true);
    },
    [coach],
  );

  const askCoach = useCallback(
    (prompt: string, displayText?: string) => {
      coach.startCustom(prompt, displayText);
      setAiOpen(true);
    },
    [coach],
  );

  const handleKeyChange = useCallback(() => {
    setHasApiKey(isApiKeyConfigured());
  }, []);

  const handleResetProgress = useCallback(() => {
    prep.resetProgress();
  }, [prep]);

  useEffect(() => {
    if (!mobileNavOpen) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const releaseScrollLock = lockBodyScroll();

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
        return;
      }
      trapTab(event, mobileDrawerRef.current);
    };

    document.addEventListener("keydown", onKeyDown);
    const frame = window.requestAnimationFrame(() => {
      mobileDrawerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    });

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.cancelAnimationFrame(frame);
      releaseScrollLock();
      restoreFocus(previouslyFocused);
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [view.name, view.name === "section" ? view.sectionId : "", search]);

  const topBar = useMemo(() => {
    if (search.trim()) {
      return { eyebrow: "Search all topics", title: "Search" };
    }
    if (view.name === "overview") {
      return { eyebrow: DATE_LABEL, title: "Overview" };
    }
    if (view.name === "sections") {
      return { eyebrow: "Syllabus", title: "All topics" };
    }
    if (view.name === "section") {
      const round = currentSection ? ROUNDS.find((item) => item.id === currentSection.round) : undefined;
      return {
        eyebrow: round ? `${round.label} · ${round.title}` : "Section",
        title: currentSection?.shortTitle ?? "Section",
      };
    }
    if (view.name === "plan") {
      return { eyebrow: "Preparation", title: "Study plan" };
    }
    return { eyebrow: "The process", title: "Interview guide" };
  }, [currentSection, search, view.name]);

  const sectionIndex = currentSection ? prep.sections.findIndex((item) => item.id === currentSection.id) : -1;
  const previousSection = sectionIndex > 0 ? prep.sections[sectionIndex - 1] : null;
  const nextSection =
    sectionIndex >= 0 && sectionIndex < prep.sections.length - 1 ? prep.sections[sectionIndex + 1] : null;
  const dateConfirmed = Boolean(prep.state.planDone[CONFIRM_DATE_TASK.id]);

  const sidebar = (
    <Sidebar
      sections={prep.sections}
      progressById={prep.progressById}
      overall={prep.overall}
      view={view}
      onNavigate={navigate}
      onOpenAi={() => setAiOpen(true)}
    />
  );

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          contentRef.current?.scrollTo({ top: 0 });
          contentRef.current?.focus();
        }}
      >
        Skip to content
      </a>
      <div className="sidebar-desktop">{sidebar}</div>

      <div className="main">
        <TopBar
          title={topBar.title}
          eyebrow={topBar.eyebrow}
          search={search}
          onSearchChange={setSearch}
          onOpenMenu={() => setMobileNavOpen(true)}
          onOpenAi={() => setAiOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          theme={theme}
          onToggleTheme={toggle}
        />

        <main className="content" id="main-content" ref={contentRef} tabIndex={-1}>
          {search.trim() ? (
            <SearchView
              query={search}
              sections={prep.sections}
              completed={prep.state.completed}
              notes={prep.state.notes}
              onOpenSection={openSection}
              onToggleTopic={prep.toggleTopic}
              onNoteChange={prep.setNote}
              onExplainTopic={explainTopic}
              onClearSearch={() => setSearch("")}
            />
          ) : view.name === "section" && currentSection ? (
            <SectionView
              key={currentSection.id}
              section={currentSection}
              progress={prep.getSectionProgress(currentSection.id)}
              completed={prep.state.completed}
              notes={prep.state.notes}
              previous={previousSection}
              next={nextSection}
              onBack={() => navigate({ name: "sections" })}
              onToggleTopic={prep.toggleTopic}
              onNoteChange={prep.setNote}
              onAddCustomTopic={prep.addCustomTopic}
              onDeleteCustomTopic={prep.deleteCustomTopic}
              onExplainTopic={explainTopic}
              onQuiz={startQuiz}
              onMock={startMock}
              onOpenSection={openSection}
            />
          ) : view.name === "sections" || view.name === "section" ? (
            <SectionsView
              sections={prep.sections}
              progressById={prep.progressById}
              onOpenSection={openSection}
            />
          ) : view.name === "plan" ? (
            <PlanView prep={prep} onNavigate={navigate} onAskCoach={askCoach} />
          ) : view.name === "guide" ? (
            <GuideView sections={prep.sections} dateConfirmed={dateConfirmed} onNavigate={navigate} />
          ) : (
            <OverviewView prep={prep} onNavigate={navigate} onOpenAi={() => setAiOpen(true)} />
          )}
        </main>
      </div>

      {mobileNavOpen ? (
        <div
          className="mobile-drawer-layer"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setMobileNavOpen(false);
          }}
        >
          <div
            ref={mobileDrawerRef}
            className="mobile-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
          >
            <button
              type="button"
              className="icon-button mobile-drawer-close"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
            {sidebar}
          </div>
        </div>
      ) : null}

      {aiLoaded ? (
        <Suspense fallback={null}>
          <AiPanel
            open={aiOpen}
            coach={coach}
            hasApiKey={hasApiKey}
            onClose={() => setAiOpen(false)}
            onOpenSettings={() => setSettingsOpen(true)}
            blocked={settingsOpen}
          />
        </Suspense>
      ) : null}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        onThemeChange={setTheme}
        hasApiKey={hasApiKey}
        onKeyChange={handleKeyChange}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
