import type { MessageKey } from './store/i18n';

export interface Note {
  id: string;
  content: string;
  color: string;
  position_x: number;
  position_y: number;
  width: number;
  height: number;
  created_at: number;
  updated_at: number;
  is_visible: boolean;
  // Remembered font for this note (one of NOTE_FONTS[].value). Empty/undefined = default.
  font?: string;
  // Remembered text size in px. 0/undefined = default (DEFAULT_FONT_SIZE).
  font_size?: number;
  // Float above other windows (default) or behave like a normal window.
  always_on_top?: boolean;
  // Reminder time (unix seconds); cleared when it fires.
  reminder_at?: number | null;
  // A reminder fired and hasn't been dismissed: the note shows its banner.
  reminder_ringing?: boolean;
}

// Does this note contain markdown worth a preview toggle? Plain notes return false,
// so the eye/preview button only shows on markdown or template-rendered notes.
export function hasMarkdown(content: string): boolean {
  if (!content) return false;
  // Block markers at the start of a line: # heading, - / * bullet, > quote
  if (/^\s{0,3}(#{1,6}\s|[-*]\s|>\s)/m.test(content)) return true;
  // A pasted image: ![](images/…)
  if (/!\[[^\]]*\]\([^)\s]+\)/.test(content)) return true;
  // Task checkbox: - [ ] / - [x] (space after the dash optional)
  if (/[-*]\s*\[[ xX]\]/.test(content)) return true;
  // Inline: **bold**, ~~strike~~, `code`, ==highlight==
  // (a highlight can't start or end with a space, so `a == b` is not one)
  if (/\*\*[^*\n]+\*\*|~~[^~\n]+~~|`[^`\n]+`|==(\{\w+\})?[^\s=]([^\n]*?[^\s=])?==/.test(content)) return true;
  return false;
}

// Older notes may use the "-[ ]" checkbox shorthand; standard markdown needs "- [ ]".
export function normalizeTaskShorthand(content: string): string {
  return content.replace(/^(\s*[-*+])\[([ xX])\]/gm, '$1 [$2]');
}

// Per-note text size — two buttons (A− / A+) step through these presets, clamped.
export const DEFAULT_FONT_SIZE = 18;
export const FONT_SIZE_PRESETS = [13, 15, 18, 22, 26, 32] as const;
export const MIN_FONT_SIZE = FONT_SIZE_PRESETS[0];
export const MAX_FONT_SIZE = FONT_SIZE_PRESETS[FONT_SIZE_PRESETS.length - 1];

// Step to the previous/next size preset (dir = -1 or +1), clamped at the ends.
export function stepFontSize(px: number, dir: -1 | 1): number {
  if (dir === 1) {
    return FONT_SIZE_PRESETS.find((p) => p > px) ?? MAX_FONT_SIZE;
  }
  return [...FONT_SIZE_PRESETS].reverse().find((p) => p < px) ?? MIN_FONT_SIZE;
}

// Sticky note colors — airy soft pastels. These same hues tint the surface in dark
// mode (see toDarkPastel), so there's no separate "black" swatch: use the dark-mode
// toggle for a dark note instead.
export const NOTE_COLORS = {
  buttercream: '#fff9c4',
  blush: '#fff0f5',
  sky: '#eef5ff',
  mint: '#eefaf2',
  lilac: '#f5eeff',
  peach: '#fff5eb',
  bubblegum: '#ffe8f5',
  seafoam: '#e1f7f2',
} as const;

export type NoteColor = keyof typeof NOTE_COLORS;

// Highlighter colors - soft and cute
export const HIGHLIGHTER_COLORS = {
  yellow: 'rgba(255, 245, 157, 0.6)',
  pink: 'rgba(248, 187, 208, 0.5)',
  green: 'rgba(165, 214, 167, 0.5)',
  blue: 'rgba(144, 202, 249, 0.5)',
  purple: 'rgba(206, 147, 216, 0.5)',
} as const;

export type HighlighterColor = keyof typeof HIGHLIGHTER_COLORS;

// Available fonts for notes
export const NOTE_FONTS = [
  { nameKey: 'font.clean', value: "'Segoe UI', system-ui, sans-serif" },
  { nameKey: 'font.handwriting', value: "'Caveat', 'Patrick Hand', cursive" },
  { nameKey: 'font.mono', value: "'Cascadia Code', 'Fira Code', monospace" },
] as const;

// Built-in templates. `{{date}}` / `{{time}}` are filled in when a note is created.
export const NOTE_TEMPLATES: { nameKey: MessageKey; content: string }[] = [
  { nameKey: 'template.todo', content: '# To-do\n\n- [ ] \n- [ ] \n- [ ] ' },
  { nameKey: 'template.meeting', content: '# Meeting {{date}}\n\nAttendees: \n\n## Notes\n- \n\n## To-do\n- [ ] ' },
  { nameKey: 'template.groceries', content: '# Groceries\n\n- [ ] \n- [ ] \n- [ ] ' },
];

// Fill {{date}} / {{time}} placeholders with the current local date/time.
export function applyTemplatePlaceholders(content: string): string {
  const now = new Date();
  return content
    .replace(/\{\{date\}\}/g, now.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }))
    .replace(/\{\{time\}\}/g, now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
}

// Convert a light pastel note color into a dark-mode surface that KEEPS the hue.
// We blend the pastel heavily toward a dark base so the note reads as dark, but a
// faint tint of the original color survives — "dark mode with pastels".
export function toDarkPastel(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length < 6) return '#26262e';
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  // Dark anthracite base; keep ~22% of the pastel so the chosen hue is clearly
  // visible while the surface still reads as dark — a buttercream note becomes warm
  // dark grey, a sky note a cold blue-ish anthracite ("dark mode with pastels").
  const base = { r: 0x1c, g: 0x1c, b: 0x20 };
  const keep = 0.22;
  const mix = (c: number, bse: number) => Math.round(bse * (1 - keep) + c * keep);
  const dr = mix(r, base.r);
  const dg = mix(g, base.g);
  const db = mix(b, base.b);
  return `#${((1 << 24) | (dr << 16) | (dg << 8) | db).toString(16).slice(1)}`;
}

// Whether a color is dark enough that it needs light text on top (used so the
// pure-black note — and dark-mode notes — stay readable regardless of theme).
export function isDarkColor(hex: string): boolean {
  const c = hex.replace('#', '');
  if (c.length < 6) return false;
  const n = parseInt(c, 16);
  const r = (n >> 16) & 0xff;
  const g = (n >> 8) & 0xff;
  const b = n & 0xff;
  // Perceived luminance (ITU-R BT.601)
  return 0.299 * r + 0.587 * g + 0.114 * b < 110;
}

// Slightly lift a dark-mode surface color (for titlebars / hover states).
export function lightenColor(hex: string, amount = 0.06): string {
  const clean = hex.replace('#', '');
  if (clean.length < 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, ((num >> 16) & 0xff) + Math.round(255 * amount));
  const g = Math.min(255, ((num >> 8) & 0xff) + Math.round(255 * amount));
  const b = Math.min(255, (num & 0xff) + Math.round(255 * amount));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
