/** Supabase query errors are plain objects, not Error instances, so `instanceof Error` misses them. */
export function getErrorMessage(err: unknown): string {
  if (typeof err === "object" && err !== null) {
    const { code, message } = err as { code?: unknown; message?: unknown };
    if (code === "23514") return "One of those values is too long or isn't allowed.";
    if (code === "42501") return "You don't have permission to do that. Try signing in again.";
    if (typeof message === "string" && message) return message;
  }
  return "Something went wrong. Please try again.";
}
