import { useSyncExternalStore } from "react";

/** Chromium-only event, so it isn't in TypeScript's DOM types. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

let installEvent: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setInstallEvent(event: BeforeInstallPromptEvent | null) {
  installEvent = event;
  listeners.forEach((listener) => listener());
}

/** Call at startup: the browser may fire the event before any screen that uses it has loaded. */
export function initInstall(): void {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setInstallEvent(event as BeforeInstallPromptEvent);
  });
  window.addEventListener("appinstalled", () => setInstallEvent(null));
}

/** A function that opens the browser's install dialog, or null when it isn't available. */
export function useInstallPrompt(): (() => void) | null {
  const event = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => installEvent
  );
  if (!event) return null;
  return () => {
    void event.prompt();
    setInstallEvent(null); // each event can only be used once
  };
}

export function isInstalled(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches;
}

export function isIOS(): boolean {
  // iPadOS reports itself as a Mac, but Macs have no touch screen.
  return /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}
