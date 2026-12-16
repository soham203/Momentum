export interface Toast {
  id: number;
  message: string;
  tone: "info" | "error";
  action?: { label: string; onClick: () => void };
}

const DURATION_MS = 6000;
const MAX_VISIBLE = 3;

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function update(next: Toast[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

export function dismissToast(id: number): void {
  update(toasts.filter((t) => t.id !== id));
}

export function showToast(message: string, options: Partial<Pick<Toast, "tone" | "action">> = {}): void {
  const id = nextId++;
  const others = toasts.filter((t) => t.message !== message);
  update([...others, { id, message, tone: "info" as const, ...options }].slice(-MAX_VISIBLE));
  setTimeout(() => dismissToast(id), DURATION_MS);
}

export function subscribeToasts(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getToasts(): Toast[] {
  return toasts;
}
