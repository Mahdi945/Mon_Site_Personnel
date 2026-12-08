/**
 * localStorage that never throws. Accessing `window.localStorage` raises a
 * SecurityError when the visitor blocks site data (e.g. "block all cookies"),
 * which would otherwise stop the app from booting.
 */
export const safeStorage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* storage blocked or full: the choice just isn't remembered */
    }
  },
  remove(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* storage blocked: nothing was stored */
    }
  },
};
