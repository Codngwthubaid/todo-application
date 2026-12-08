import { Menu, Moon, Search, Settings, Sparkles, Sun, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ThemePreference } from "../../types";
import { SEARCH_SHORTCUT_LABEL } from "../../utils/platform";

export function TopBar({
  title,
  eyebrow,
  search,
  onSearchChange,
  onOpenMenu,
  onOpenAi,
  onOpenSettings,
  theme,
  onToggleTheme,
}: {
  title: string;
  eyebrow: string;
  search: string;
  onSearchChange: (value: string) => void;
  onOpenMenu: () => void;
  onOpenAi: () => void;
  onOpenSettings: () => void;
  theme: ThemePreference;
  onToggleTheme: () => void;
}) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        // Respect an open modal or drawer instead of pulling focus behind it.
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="topbar">
      <button type="button" className="icon-button topbar-menu" onClick={onOpenMenu} aria-label="Open navigation">
        <Menu size={19} />
      </button>

      <div className="topbar-title">
        <span className="topbar-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
      </div>

      <label className={`search-field${search ? " has-value" : ""}`}>
        <Search size={15} aria-hidden="true" />
        <input
          ref={searchRef}
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") onSearchChange("");
          }}
          placeholder="Search topics…"
          aria-label="Search all topics"
        />
        {search ? (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        ) : (
          <kbd className="search-kbd">{SEARCH_SHORTCUT_LABEL}</kbd>
        )}
      </label>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-button topbar-theme"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={onOpenSettings}
          aria-label="Open settings"
          title="Settings"
        >
          <Settings size={17} />
        </button>
        <button type="button" className="button button--primary topbar-ai" onClick={onOpenAi}>
          <Sparkles size={16} aria-hidden="true" />
          <span>AI Coach</span>
        </button>
      </div>
    </header>
  );
}
