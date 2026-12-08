/**
 * Reference-counted body scroll lock.
 *
 * The AI drawer and the settings modal can be open at the same time. Each
 * caller receives its own release function, and the class is only removed
 * once every layer has released it.
 */

let lockCount = 0;

export function lockBodyScroll(): () => void {
  if (typeof document === "undefined") return () => {};

  lockCount += 1;
  if (lockCount === 1) {
    document.body.classList.add("no-scroll");
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      document.body.classList.remove("no-scroll");
    }
  };
}
