import { getErrorMessage } from "../lib/errors";

/** Loading / error placeholder for pages backed by useTrackerData. */
export function PageStatus({ error }: { error: Error | null }) {
  if (!error) return <p className="p-6 text-sm text-ink-soft">Loading…</p>;
  return (
    <div role="alert" className="flex flex-col items-start gap-4 p-6 text-sm">
      <p className="text-accent">Couldn't load your data: {getErrorMessage(error)}</p>
      <button onClick={() => window.location.reload()} className="btn-primary">
        Try again
      </button>
    </div>
  );
}
