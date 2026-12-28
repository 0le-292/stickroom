// A note's title is its first line.

/** The note's title as the notes list shows it (first line, no Markdown marks). */
export function noteListTitle(content: string): string {
  const first = content.split('\n').find((l) => l.trim() && !/^!\[[^\]]*\]\([^)]*\)\s*$/.test(l.trim())) ?? '';
  return first
    .replace(/^#{1,6}\s+/, '')
    .replace(/^\s*[-*+]\s+(\[[ xX]\]\s*)?/, '')
    .replace(/^>\s?/, '')
    .replace(/==\{\w+\}/g, '')
    .replace(/[=*_~`]/g, '')
    .trim();
}

/**
 * Give the note a new title: the first line becomes `title` (keeping it a heading if it
 * was one). If the note starts with a list, quote or picture, the title goes above it.
 */
export function renameNote(content: string, title: string): string {
  const name = title.replace(/\s+/g, ' ').trim();
  if (!name) return content;
  const lines = content.split('\n');
  const i = lines.findIndex((l) => l.trim() !== '');
  if (i === -1) return `# ${name}`;
  const line = lines[i];
  const h = /^(#{1,6})\s+/.exec(line);
  if (h) lines[i] = `${h[1]} ${name}`;
  else if (/^\s*([-*+]\s|>|!\[)/.test(line)) lines.splice(i, 0, `# ${name}`);
  else lines[i] = name;
  return lines.join('\n');
}
