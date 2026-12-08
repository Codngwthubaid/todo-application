/** Keyboard focus helpers for modal-style overlays. */

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function getFocusable(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.getClientRects().length > 0 && element.getAttribute("aria-hidden") !== "true",
  );
}

/**
 * Restore focus after an overlay closes. If the original trigger is gone,
 * fall back to the next open dialog, then to the main content region.
 */
export function restoreFocus(previous: HTMLElement | null): void {
  if (previous?.isConnected) {
    previous.focus();
    return;
  }
  const fallback =
    document.querySelector<HTMLElement>('[role="dialog"][aria-modal="true"]') ??
    document.getElementById("main-content");
  fallback?.focus();
}

/**
 * Keep Tab / Shift+Tab cycling inside a dialog.
 * Call from a keydown listener while the dialog is the topmost layer.
 */
export function trapTab(event: KeyboardEvent, container: HTMLElement | null): void {
  if (event.key !== "Tab") return;

  const focusable = getFocusable(container);
  if (focusable.length === 0) {
    event.preventDefault();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;

  if (event.shiftKey) {
    if (active === first || !container?.contains(active)) {
      event.preventDefault();
      last.focus();
    }
    return;
  }

  if (active === last || !container?.contains(active)) {
    event.preventDefault();
    first.focus();
  }
}
