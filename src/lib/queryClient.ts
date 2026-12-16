import { MutationCache, QueryClient } from "@tanstack/react-query";
import { showToast } from "./toast";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /** Toast shown when the mutation fails. Omit when the caller shows the error inline. */
      errorMessage?: string;
    };
  }
}

export const queryClient = new QueryClient({
  // Full habit history is fetched, so don't re-download it on every page change.
  // Mutations still invalidate immediately.
  defaultOptions: { queries: { staleTime: 60_000 } },
  mutationCache: new MutationCache({
    onError: (_error, _variables, _context, mutation) => {
      const message = mutation.meta?.errorMessage;
      if (message) showToast(message, { tone: "error" });
    },
  }),
});
