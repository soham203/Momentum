import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-paper px-4 py-8">
      <Link to="/" className="mb-4 flex min-h-11 items-center font-serif text-xl tracking-tight text-ink">
        Momentum
      </Link>
      <div className="w-full max-w-sm border border-hairline p-6 sm:p-8">
        <h1 className="font-serif text-3xl text-ink">{title}</h1>
        <p className="mt-2 text-sm break-words text-ink-soft">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
