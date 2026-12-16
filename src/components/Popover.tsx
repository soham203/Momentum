import { useCallback, useRef, useState, type ReactNode } from "react";
import { useDismiss } from "../hooks/useDismiss";

interface PopoverProps {
  label: string;
  icon: ReactNode;
  onOpen?: () => void;
  children: (close: () => void) => ReactNode;
}

/** Header dropdown: spans the screen under the header on phones, anchors to its button on desktop. */
export function Popover({ label, icon, onOpen, children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div className="md:relative" ref={ref}>
      <button
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        aria-label={label}
        aria-expanded={open}
        className="icon-btn"
      >
        {icon}
      </button>
      {open && (
        <div className="absolute inset-x-3 top-full max-h-[70dvh] overflow-y-auto border border-ink bg-paper text-left shadow-lg md:right-0 md:left-auto md:w-80">
          {children(close)}
        </div>
      )}
    </div>
  );
}
