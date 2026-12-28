import { describe, it, expect } from 'vitest';
import { noteListTitle, renameNote } from './title';

describe('rename from the notes list', () => {
  it('shows the first line without marks', () => {
    expect(noteListTitle('![](images/a.png)\n## **Trip** ==plan==\nmore')).toBe('Trip plan');
    expect(noteListTitle('- [ ] milk')).toBe('milk');
  });
  it('replaces the title and keeps headings', () => {
    expect(renameNote('# Old\nbody', 'New name')).toBe('# New name\nbody');
    expect(renameNote('Old\nbody', ' New ')).toBe('New\nbody');
    expect(renameNote('\n- [ ] milk', 'Shopping')).toBe('\n# Shopping\n- [ ] milk');
    expect(renameNote('![](images/a.png)', 'Photo')).toBe('# Photo\n![](images/a.png)');
    expect(renameNote('', 'Hi')).toBe('# Hi');
    expect(renameNote('# Keep', '   ')).toBe('# Keep');
  });
});
