// Reminder times: the quick choices in the ⋯ menu and how a reminder time is shown.

export type ReminderPreset = 'hour' | 'evening' | 'tomorrow';

/** Quick choices from `now`, as unix seconds. "This evening" only before 5 pm. */
export function reminderPresets(now: Date): { key: ReminderPreset; at: number }[] {
  const out: { key: ReminderPreset; at: number }[] = [];
  out.push({ key: 'hour', at: Math.floor(now.getTime() / 1000) + 3600 });
  if (now.getHours() < 17) {
    const evening = new Date(now);
    evening.setHours(18, 0, 0, 0);
    out.push({ key: 'evening', at: Math.floor(evening.getTime() / 1000) });
  }
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  out.push({ key: 'tomorrow', at: Math.floor(tomorrow.getTime() / 1000) });
  return out;
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const two = (n: number) => String(n).padStart(2, '0');
const clock = (d: Date) => `${two(d.getHours())}:${two(d.getMinutes())}`;
/** "24.11.", with the year only when it isn't this one: "02.01.2027". */
export const shortDate = (d: Date, now: Date) =>
  `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear() === now.getFullYear() ? '' : d.getFullYear()}`;

/** "Today 18:00", "Tomorrow 09:00" or "24.11. 09:00": German format, 24 hours. */
export function formatReminder(at: number, now: Date, words: { today: string; tomorrow: string }): string {
  const d = new Date(at * 1000);
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const day = sameDay(d, now) ? words.today : sameDay(d, tomorrow) ? words.tomorrow : shortDate(d, now);
  return `${day} ${clock(d)}`;
}

/** Value for <input type="datetime-local"> (local time, minutes). */
export function toLocalInput(at: number): string {
  const d = new Date(at * 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Unix seconds from an <input type="datetime-local"> value, or null. */
export function fromLocalInput(value: string): number | null {
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1000) : null;
}

/** Short form for the list: "18:00" today, else "24.11.". */
export function shortReminder(at: number, now: Date): string {
  const d = new Date(at * 1000);
  return sameDay(d, now) ? clock(d) : shortDate(d, now);
}
