import { useEffect, useState } from "react";

function readValue<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * A typed localStorage-backed state hook.
 * Keeps a single tab and other open tabs in sync.
 */
export function usePersistentState<T>(
  key: string,
  initialValue: T,
): [T, (next: T | ((previous: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => readValue(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be full or blocked; the app still works in-memory.
    }
  }, [key, value]);

  useEffect(() => {
    const onStorage = (event: StorageEvent): void => {
      if (event.key !== key) return;
      setValue(readValue(key, initialValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // initialValue is only used as a fallback; stringify-stable enough for this app.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [value, setValue];
}
