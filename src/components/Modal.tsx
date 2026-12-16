import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Bottom sheet on phones, centred dialog on larger screens. Native <dialog>
 * supplies the focus trap, inert background and focus restoration.
 */
export function Modal({ title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // With a mouse, start in the first field. On touch that would throw the
    // keyboard over the sheet before the user has seen it.
    const field = dialog.querySelector<HTMLElement>("[data-autofocus]");
    if (field && window.matchMedia("(pointer: fine)").matches) field.focus();
    else dialog.querySelector<HTMLElement>("h2")?.focus();

    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-x-0 top-auto bottom-0 max-h-[90dvh] w-full max-w-none flex-col border-t-2 border-accent bg-paper text-ink backdrop:bg-black/50 open:flex md:inset-0 md:m-auto md:h-fit md:max-w-md"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-hairline py-1 pr-2 pl-5">
        <h2 tabIndex={-1} className="font-serif text-xl text-ink outline-none">
          {title}
        </h2>
        <button type="button" onClick={onClose} aria-label="Close" className="icon-btn">
          <X size={18} />
        </button>
      </div>
      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-5">{children}</div>
    </dialog>
  );
}

/** Keeps a form's action in view while the rest of the sheet scrolls. */
export function ModalFooter({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 -mx-5 border-t border-hairline bg-paper px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}
