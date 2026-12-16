import { useCallback, useRef, useState } from "react";
import { MoreHorizontal, type LucideIcon } from "lucide-react";
import { useDismiss } from "../hooks/useDismiss";

export interface MenuAction {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  danger?: boolean;
}

export function ActionMenu({ label, actions }: { label: string; actions: MenuAction[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div className="relative shrink-0" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-label={label} aria-expanded={open} className="icon-btn">
        <MoreHorizontal size={18} />
      </button>
      {open && (
        <ul className="absolute top-full right-0 z-20 min-w-44 border border-ink bg-paper shadow-lg">
          {actions.map(({ label: text, icon: Icon, onSelect, danger }) => (
            <li key={text}>
              <button
                onClick={() => {
                  close();
                  onSelect();
                }}
                className={`flex min-h-12 w-full items-center gap-3 px-4 text-left text-sm hover:bg-accent-soft ${
                  danger ? "text-accent" : "text-ink"
                }`}
              >
                <Icon size={16} />
                {text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
