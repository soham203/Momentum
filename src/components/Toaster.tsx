import { useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { dismissToast, getToasts, subscribeToasts } from "../lib/toast";

export function Toaster() {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex flex-col items-center gap-2 md:bottom-6"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex w-full max-w-md items-center border-l-4 bg-ink pl-4 text-sm text-paper shadow-lg ${
            t.tone === "error" ? "border-accent" : "border-good"
          }`}
        >
          <p className="min-w-0 flex-1 py-3 break-words">{t.message}</p>
          {t.action && (
            <button
              onClick={() => {
                t.action!.onClick();
                dismissToast(t.id);
              }}
              className="min-h-11 px-3 font-semibold underline underline-offset-4"
            >
              {t.action.label}
            </button>
          )}
          <button
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss"
            className="flex h-11 w-11 shrink-0 items-center justify-center text-paper/70 hover:text-paper"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
