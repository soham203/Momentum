import type { ReactNode } from "react";

export function SectionHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-13 items-center justify-between gap-4 border-b border-hairline px-4 py-1 md:px-6 md:py-2">
      <h2 className="font-serif text-xl text-ink md:text-2xl">{title}</h2>
      {children}
    </div>
  );
}
