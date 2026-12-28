// Every visible text in one place (string table, like in Taskroom). English only for now; a second
// language becomes a second table with the same keys.

const messages = {
  'notesList.title': 'Stickies',
  'notesList.justNow': 'Just now',
  'notesList.minutesAgo': '{count}m ago',
  'notesList.hoursAgo': '{count}h ago',
  'notesList.daysAgo': '{count}d ago',
  'notesList.emptyNote': 'Empty sticky',
  'notesList.image': '[Image]',
  'notesList.switchToLight': 'Switch to light mode',
  'notesList.switchToDark': 'Switch to dark mode',
  'notesList.newNoteTitle': 'New sticky or from template',
  'notesList.blankNote': 'Blank sticky',
  'notesList.templates': 'Templates',
  'notesList.minimize': 'Minimize',
  'notesList.close': 'Close',
  'notesList.searchPlaceholder': 'Search stickies',
  'notesList.clearSearch': 'Clear search',
  'notesList.noNotes': 'No stickies yet',
  'notesList.delete': 'Delete',
  'notesList.deleted': 'Sticky deleted',
  'notesList.undo': 'Undo',
  'notesList.newNote': 'New sticky',
  'notesList.noMatchesFor': 'Nothing found for “{query}”',
  'notesList.rename': 'Rename',
  'notesList.renamePlaceholder': 'Title',

  'note.notFound': 'Sticky not found',
  'note.allNotes': 'All stickies',
  'note.changeColor': 'Change color',
  'note.font': 'Font: {name}',
  'note.smallerText': 'Smaller text',
  'note.largerText': 'Larger text',
  'note.edit': 'Edit',
  'note.preview': 'Preview',
  'note.find': 'Find in sticky',
  'note.more': 'More',
  'more.textSize': 'Text size',
  'remind.title': 'Remind me',
  'remind.hour': 'In 1 hour',
  'remind.evening': 'This evening',
  'remind.tomorrow': 'Tomorrow',
  'remind.pick': 'Pick a date and time',
  'remind.set': 'Set',
  'remind.remove': 'Remove',
  'remind.today': 'Today',
  'remind.tomorrowShort': 'Tomorrow',
  'remind.setFor': 'Reminder set for {when}',
  'remind.cleared': 'Reminder removed',
  'remind.ringing': 'Reminder',
  'remind.snooze': 'In 10 min',
  'remind.done': 'Done',
  'remind.badge': 'Reminder: {when}',
  'find.placeholder': 'Find in sticky',
  'find.noResults': 'No results',
  'find.prev': 'Previous match (Shift+Enter)',
  'find.next': 'Next match (Enter)',
  'find.close': 'Close (Esc)',
  'note.close': 'Close, stays in the list (Ctrl+W)',
  'note.keepOnTop': 'Pin above other windows',
  'note.keepingOnTop': 'Unpin',
  'note.resize': 'Drag to resize',

  'font.handwriting': 'Handwriting',
  'font.clean': 'Standard',
  'font.mono': 'Mono',

  'color.buttercream': 'Buttercream',
  'color.blush': 'Blush',
  'color.sky': 'Sky',
  'color.mint': 'Mint',
  'color.lilac': 'Lilac',
  'color.peach': 'Peach',
  'color.bubblegum': 'Bubblegum',
  'color.seafoam': 'Seafoam',

  'highlight.yellow': 'Yellow',
  'highlight.pink': 'Pink',
  'highlight.green': 'Green',
  'highlight.blue': 'Blue',
  'highlight.purple': 'Purple',

  'editor.placeholder': 'Take a note',
  'editor.highlightTitle': '{color} highlight',
  'editor.removeHighlight': 'Remove highlight',

  'template.todo': 'To-do',
  'template.groceries': 'Groceries',
  'template.meeting': 'Meeting',
};

export type MessageKey = keyof typeof messages;

export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const text: string = messages[key];
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (_, name: string) =>
    params[name] !== undefined ? String(params[name]) : `{${name}}`,
  );
}

export function useI18n() {
  return { t };
}
