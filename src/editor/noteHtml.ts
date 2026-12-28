// A note as HTML, for copying it into other programs.

const IMAGE_RE = /!\[([^\]]*)\]\(([^)\s]+)\)/g;

/** Image paths a piece of note text uses. */
export function imagePaths(md: string): string[] {
  return [...new Set([...md.matchAll(IMAGE_RE)].map((m) => m[2]).filter((p) => p.startsWith('images/')))];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const HL: Record<string, string> = {
  yellow: '#fff59d',
  pink: '#f8bbd9',
  green: '#c8e6c9',
  blue: '#bbdefb',
  purple: '#e1bee7',
};

function inlineHtml(s: string, imgSrc: (path: string) => string): string {
  const parts: string[] = [];
  let last = 0;
  // pictures first, so their paths are never touched by the text formatting below
  for (const m of s.matchAll(IMAGE_RE)) {
    parts.push(formatText(s.slice(last, m.index)));
    parts.push(`<img src="${esc(imgSrc(m[2]))}" alt="${esc(m[1] || 'Image')}">`);
    last = (m.index ?? 0) + m[0].length;
  }
  parts.push(formatText(s.slice(last)));
  return parts.join('');
}

function formatText(raw: string): string {
  let s = esc(raw);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/==(?:\{(\w+)\})?([^=\s](?:[^=]*?[^=\s])?)==/g, (_m, c, t) => `<mark style="background:${HL[c] ?? HL.yellow}">${t}</mark>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/~~([^~]+)~~/g, '<s>$1</s>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s;
}

/** The note's body as HTML (headings, lists, checkboxes, quotes, highlights, pictures). */
export function noteBodyHtml(md: string, imgSrc: (path: string) => string): string {
  const out: string[] = [];
  let list: 'ul' | null = null;
  const close = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (const line of md.split('\n')) {
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    const task = /^\s*[-*+]\s*\[([ xX])\]\s?(.*)$/.exec(line);
    const li = /^\s*[-*+]\s+(.*)$/.exec(line);
    const q = /^>\s?(.*)$/.exec(line);
    if (task || li) {
      if (!list) out.push((list = 'ul') && '<ul>');
      out.push(
        task
          ? `<li class="task">${task[1].trim() ? '☑' : '☐'} ${task[1].trim() ? `<s>${inlineHtml(task[2], imgSrc)}</s>` : inlineHtml(task[2], imgSrc)}</li>`
          : `<li>${inlineHtml(li![1], imgSrc)}</li>`,
      );
      continue;
    }
    close();
    if (h) out.push(`<h${h[1].length}>${inlineHtml(h[2], imgSrc)}</h${h[1].length}>`);
    else if (q) out.push(`<blockquote>${inlineHtml(q[1], imgSrc)}</blockquote>`);
    else if (line.trim() === '') out.push('<br>');
    else out.push(`<p>${inlineHtml(line, imgSrc)}</p>`);
  }
  close();
  return out.join('\n');
}
