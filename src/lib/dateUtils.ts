export function todayISO(): string {
  return toISODate(new Date());
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Parses YYYY-MM-DD as local noon, which keeps day arithmetic clear of DST edges. */
export function fromISODate(iso: string): Date {
  return new Date(`${iso}T12:00:00`);
}

export function addDays(date: Date, n: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + n);
  return result;
}

/** Index 0 = Monday, 6 = Sunday (unlike Date#getDay, which is 0 = Sunday). */
export function dayIndexMonFirst(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function startOfWeekMonday(date: Date): Date {
  return addDays(date, -dayIndexMonFirst(date));
}
