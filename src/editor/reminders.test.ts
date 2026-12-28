import { describe, it, expect } from 'vitest';
import { formatReminder, fromLocalInput, reminderPresets, shortReminder, toLocalInput } from './reminders';

const at = (d: Date) => Math.floor(d.getTime() / 1000);
const words = { today: 'Today', tomorrow: 'Tomorrow' };

describe('reminders', () => {
  it('quick choices: in an hour, this evening (before 5 pm only), tomorrow 9 am', () => {
    const morning = new Date(2026, 10, 19, 10, 30);
    const p = reminderPresets(morning);
    expect(p.map((x) => x.key)).toEqual(['hour', 'evening', 'tomorrow']);
    expect(p[0].at).toBe(at(morning) + 3600);
    expect(p[1].at).toBe(at(new Date(2026, 10, 19, 18, 0)));
    expect(p[2].at).toBe(at(new Date(2026, 10, 20, 9, 0)));
    expect(reminderPresets(new Date(2026, 10, 19, 20, 0)).map((x) => x.key)).toEqual(['hour', 'tomorrow']);
    // Last day of the month rolls over.
    expect(reminderPresets(new Date(2026, 10, 30, 22, 0))[1].at).toBe(at(new Date(2026, 11, 1, 9, 0)));
  });
  it('shows Today / Tomorrow / a date', () => {
    const now = new Date(2026, 10, 19, 10, 0);
    expect(formatReminder(at(new Date(2026, 10, 19, 18, 0)), now, words)).toBe('Today 18:00');
    expect(formatReminder(at(new Date(2026, 10, 20, 9, 0)), now, words)).toBe('Tomorrow 09:00');
    expect(formatReminder(at(new Date(2026, 10, 24, 9, 0)), now, words)).toBe('24.11. 09:00');
    expect(formatReminder(at(new Date(2027, 0, 2, 9, 0)), now, words)).toBe('02.01.2027 09:00');
  });
  it('date-time box values round-trip', () => {
    const t = at(new Date(2026, 10, 19, 7, 5));
    expect(toLocalInput(t)).toBe('2026-11-19T07:05');
    expect(fromLocalInput(toLocalInput(t))).toBe(t);
    expect(fromLocalInput('')).toBeNull();
  });
  it('short form for the notes list', () => {
    const now = new Date(2026, 10, 19, 10, 0);
    expect(shortReminder(at(new Date(2026, 10, 19, 18, 0)), now)).toBe('18:00');
    expect(shortReminder(at(new Date(2026, 10, 24, 9, 0)), now)).toBe('24.11.');
    expect(shortReminder(at(new Date(2026, 11, 3, 9, 0)), now)).toBe('03.12.');
  });
});
