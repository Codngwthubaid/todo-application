import {
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AI_MODEL } from "../config";
import { getApiKeyOverride, setApiKeyOverride } from "../services/ai";
import type { ThemePreference } from "../types";
import { Modal } from "./ui/Modal";

export function SettingsModal({
  open,
  onClose,
  theme,
  onThemeChange,
  hasApiKey,
  onKeyChange,
  onResetProgress,
}: {
  open: boolean;
  onClose: () => void;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  hasApiKey: boolean;
  onKeyChange: () => void;
  onResetProgress: () => void;
}) {
  const [key, setKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [overrideSaved, setOverrideSaved] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const hasEnvKey = Boolean((import.meta.env.VITE_GROQ_API_KEY as string | undefined)?.trim());

  useEffect(() => {
    if (!open) return;
    setKey("");
    setShowKey(false);
    setSaved(false);
    setOverrideSaved(Boolean(getApiKeyOverride()));
    setResetArmed(false);
    setResetDone(false);
  }, [open]);

  const saveKey = (): void => {
    setApiKeyOverride(key);
    setOverrideSaved(Boolean(key.trim()));
    onKeyChange();
    setSaved(true);
    setKey("");
    window.setTimeout(() => setSaved(false), 2500);
  };

  const removeOverride = (): void => {
    setApiKeyOverride("");
    setOverrideSaved(false);
    onKeyChange();
    setSaved(true);
    setKey("");
    window.setTimeout(() => setSaved(false), 2500);
  };

  const reset = (): void => {
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    onResetProgress();
    setResetArmed(false);
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Settings"
      description="Coach access, appearance and the data saved in this browser."
      className="settings-modal"
    >
      <section className="settings-section">
        <div className="settings-section-head">
          <span className="settings-icon">
            <KeyRound size={17} aria-hidden="true" />
          </span>
          <div>
            <h3>AI coach access</h3>
            <p>Bring your own Groq key. It is stored only in this browser.</p>
          </div>
          <span className={`key-status${hasApiKey ? " is-ready" : ""}`}>
            <i aria-hidden="true" />
            {hasApiKey ? "Ready" : "No key"}
          </span>
        </div>

        <div className="key-form">
          <label htmlFor="groq-key">Groq API key</label>
          <div className="key-input-row">
            <div className="key-input">
              <input
                id="groq-key"
                type={showKey ? "text" : "password"}
                value={key}
                onChange={(event) => setKey(event.target.value)}
                placeholder={
                  overrideSaved
                    ? "A key is saved — enter a new one to replace it"
                    : hasEnvKey
                      ? "Using VITE_GROQ_API_KEY from .env — override it here"
                      : "gsk_…"
                }
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="icon-button icon-button--small"
                onClick={() => setShowKey((visible) => !visible)}
                aria-label={showKey ? "Hide API key" : "Show API key"}
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <button
              type="button"
              className="button button--primary button--small"
              onClick={saveKey}
              disabled={!key.trim()}
            >
              {saved ? <Check size={14} /> : null}
              {saved ? "Saved" : "Save key"}
            </button>
          </div>
          <div className="key-form-foot">
            <span>
              {overrideSaved
                ? "A browser override is saved. It takes precedence over .env."
                : hasEnvKey
                  ? "A key from .env is active."
                  : "No key configured yet."}
            </span>
            <div className="key-form-links">
              {overrideSaved ? (
                <button type="button" className="text-button" onClick={removeOverride}>
                  Remove saved key
                </button>
              ) : null}
              <a
                className="text-link"
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noreferrer noopener"
              >
                Get a key <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>

        <div className="model-card">
          <div>
            <span className="model-card-label">Model</span>
            <code>{AI_MODEL}</code>
          </div>
          <span className="model-badge">OpenAI OSS</span>
          <p>
            Served through Groq’s OpenAI-compatible API. The model name lives in{" "}
            <code>src/config.ts</code>.
          </p>
        </div>

        <div className="settings-note">
          <ShieldCheck size={15} aria-hidden="true" />
          <p>
            A Vite <code>VITE_*</code> key is embedded in the client bundle. That is acceptable for this
            personal prep app, but never use a high-value key. Set spend limits and rotate it if needed.
          </p>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <span className="settings-icon">
            {theme === "dark" ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}
          </span>
          <div>
            <h3>Appearance</h3>
            <p>Choose how PrepDeck looks in this browser.</p>
          </div>
        </div>
        <div className="theme-options" role="radiogroup" aria-label="Theme">
          <button
            type="button"
            role="radio"
            aria-checked={theme === "dark"}
            className={theme === "dark" ? "is-active" : ""}
            onClick={() => onThemeChange("dark")}
          >
            <Moon size={15} /> Dark
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={theme === "light"}
            className={theme === "light" ? "is-active" : ""}
            onClick={() => onThemeChange("light")}
          >
            <Sun size={15} /> Light
          </button>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <span className="settings-icon settings-icon--danger">
            <Trash2 size={17} aria-hidden="true" />
          </span>
          <div>
            <h3>Local data</h3>
            <p>Progress, notes, plan checks and streak are stored only in this browser.</p>
          </div>
        </div>
        <div className="danger-row">
          <div>
            <strong>Reset all progress</strong>
            <span>Clears completed topics, notes, plan checks and the streak. Custom topics are kept.</span>
          </div>
          <button
            type="button"
            className={`button button--danger button--small${resetArmed ? " is-armed" : ""}`}
            onClick={reset}
          >
            {resetDone ? <RotateCcw size={14} /> : <Trash2 size={14} />}
            {resetDone ? "Progress cleared" : resetArmed ? "Click again to confirm" : "Reset progress"}
          </button>
        </div>
      </section>

      <footer className="settings-foot">
        <span>PrepDeck v1.0</span>
        <span>Built for the Data & BI Consultant interview loop.</span>
      </footer>
    </Modal>
  );
}
