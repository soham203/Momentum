import { Plus } from "lucide-react";

export function FloatingAddButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Add habit"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-paper shadow-lg transition-transform hover:scale-105 active:scale-95 lg:hidden"
    >
      <Plus size={26} />
    </button>
  );
}
