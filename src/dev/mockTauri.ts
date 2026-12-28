// Dev-only: lets the UI run in a plain browser (`npm run dev`, then open
// http://localhost:1420/?noteId=demo or /?view=list) by faking the Tauri backend in
// memory. Never loaded inside the real app (main.tsx only imports it when the Tauri
// runtime is missing).
import { mockIPC, mockWindows } from '@tauri-apps/api/mocks';
import type { Note } from '../types';

const now = () => Math.floor(Date.now() / 1000);
const make = (id: string, content: string): Note => ({
  id,
  content,
  color: '#fff9c4',
  position_x: 200,
  position_y: 200,
  width: 280,
  height: 320,
  created_at: now(),
  updated_at: now(),
  is_visible: true,
  font: '',
  font_size: 0,
  always_on_top: true,
});

const notes = new Map<string, Note>([
  ['demo', make('demo', '')],
  ['todo', make('todo', '# To-do\n\n- [ ] milk\n- [x] eggs\n- [ ] ')],
]);

// Exposed so tests in the browser console can inspect what was "saved".
(window as unknown as { __mockNotes: Map<string, Note>; __saveCount: number }).__mockNotes = notes;
(window as unknown as { __saveCount: number }).__saveCount = 0;

export function installMockTauri() {
  const deleted = new Map<string, Note>();
  // ?reminder gives the to-do note a reminder later today (notes list preview).
  if (location.search.includes('reminder')) {
    const n = notes.get('todo');
    const at = new Date();
    at.setHours(18, 30, 0, 0);
    if (n) notes.set('todo', { ...n, reminder_at: Math.floor(at.getTime() / 1000) });
  }
  // ?ringing shows a note whose reminder just went off.
  if (location.search.includes('ringing')) {
    const n = notes.get('todo');
    if (n) notes.set('todo', { ...n, reminder_ringing: true });
  }
  mockWindows('main');
  mockIPC((cmd, args) => {
    const a = (args ?? {}) as Record<string, unknown>;
    switch (cmd) {
      case 'get_note':
        return notes.get(a.id as string) ?? null;
      case 'get_all_notes':
        return [...notes.values()];
      case 'update_note': {
        const n = { ...(a.note as Note), updated_at: now() };
        notes.set(n.id, n);
        (window as unknown as { __saveCount: number }).__saveCount++;
        return n;
      }
      case 'set_note_content': {
        const n = notes.get(a.id as string);
        if (n) notes.set(n.id, { ...n, content: a.content as string, updated_at: now() });
        return null;
      }
      case 'create_note': {
        const id = `n${notes.size + 1}`;
        const n = { ...[...notes.values()][0], id, content: (a.content as string) ?? '', updated_at: now() };
        notes.set(id, n);
        return n;
      }
      case 'set_note_reminder': {
        const n = notes.get(a.id as string);
        if (n) notes.set(n.id, { ...n, reminder_at: (a.at as number | null) ?? null, reminder_ringing: false });
        return null;
      }
      case 'dismiss_reminder': {
        const n = notes.get(a.id as string);
        if (n) notes.set(n.id, { ...n, reminder_ringing: false });
        return null;
      }
      case 'delete_note': {
        const n = notes.get(a.id as string);
        if (n) deleted.set(n.id, n);
        notes.delete(a.id as string);
        return null;
      }
      case 'restore_note': {
        const n = deleted.get(a.id as string);
        if (n) notes.set(n.id, n);
        return null;
      }
      case 'copy_note':
        (window as unknown as { __lastCopy: unknown }).__lastCopy = { cmd, ...a };
        return null;
      case 'last_copy':
        return null;
      case 'set_note_on_top':
      case 'close_note':
      case 'open_note':
        return null;
      case 'get_data_dir':
        return '/mock';
      case 'read_image':
        return window.__pinImages?.[(a.path as string) ?? ''] ?? '';
      case 'save_image': {
        const bytes = args as unknown as Uint8Array;
        let bin = '';
        bytes.forEach((b) => (bin += String.fromCharCode(b)));
        const path = `images/mock-${Object.keys(window.__pinImages ?? {}).length + 1}.png`;
        window.__pinImages = { ...(window.__pinImages ?? {}), [path]: `data:image/png;base64,${btoa(bin)}` };
        return path;
      }
      default:
        return null;
    }
  }, { shouldMockEvents: true });
}
