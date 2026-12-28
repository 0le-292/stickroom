import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { noteListTitle, renameNote } from '../editor/title';
import { formatReminder, shortDate, shortReminder } from '../editor/reminders';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Note, NOTE_TEMPLATES, applyTemplatePlaceholders } from '../types';
import { ListLoader } from './Loader';
import { Presence } from './Presence';
import { useTheme, toggleTheme } from '../store/theme';
import { useI18n } from '../store/i18n';

export function NotesList() {
  // null until the first load, so "No notes yet" never flashes up while loading.
  const [loaded, setLoaded] = useState<Note[] | null>(null);
  const notes = useMemo(() => loaded ?? [], [loaded]);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const [showNewMenu, setShowNewMenu] = useState(false);
  const theme = useTheme();
  const { t } = useI18n();

  const toastTimer = useRef(0);
  const showToast = useCallback((text: string, undo?: () => void) => {
    setToast({ text, undo });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), undo ? 8000 : 3500);
  }, []);

  // Set opaque background so no gaps show at window edges (theme-aware)
  useEffect(() => {
    const bg = theme === 'dark' ? '#0e0e0f' : '#e4e4e4';
    document.documentElement.style.background = bg;
    document.body.style.background = bg;
  }, [theme]);

  const loadNotes = useCallback(async () => {
    try {
      const allNotes = await invoke<Note[]>('get_all_notes');
      setLoaded(allNotes);
    } catch (error) {
      console.error('[Stickroom] Failed to load notes:', error);
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // Refresh when window gets focus
  useEffect(() => {
    const refresh = () => loadNotes();
    const onVisible = () => {
      if (!document.hidden) loadNotes();
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [loadNotes]);

  // The app tells the list when notes were saved, so it stays current without polling.
  // Minimized, it waits until it is looked at again.
  useEffect(() => {
    const unlisten = listen('notes-changed', () => {
      if (!document.hidden) loadNotes();
    });
    return () => {
      unlisten.then((un) => un()).catch(() => {});
    };
  }, [loadNotes]);

  // Filter by search, then sort: last changed first
  const filteredNotes = useMemo(() => {
    let result = notes;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((note) => {
        const clean = note.content
          .replace(/==\{\w+\}/g, '')
          .replace(/==/g, '')
          .toLowerCase();
        return clean.includes(q);
      });
    }

    result = [...result].sort((a, b) => b.updated_at - a.updated_at);

    return result;
  }, [notes, search]);

  const handleCreate = async (content?: string) => {
    setShowNewMenu(false);
    try {
      await invoke('create_note', { content: content ?? null });
      // Minimize the list after creating a note — don't close it, so it stays one click away
      const win = getCurrentWindow();
      await win.minimize();
    } catch (error) {
      console.error('[Stickroom] Failed to create note:', error);
    }
  };

  // Close the new-note menu on any outside click
  useEffect(() => {
    if (!showNewMenu) return;
    const close = () => setShowNewMenu(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('click', close);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [showNewMenu]);

  const handleOpenNote = async (id: string) => {
    try {
      await invoke('open_note', { id });
    } catch (error) {
      console.error('[Stickroom] Failed to open note:', error);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await invoke('delete_note', { id });
      loadNotes();
      showToast(t('notesList.deleted'), () => {
        invoke('restore_note', { id })
          .then(loadNotes)
          .catch((err) => console.error('[Stickroom] Undo failed:', err));
      });
    } catch (error) {
      console.error('[Stickroom] Failed to delete note:', error);
    }
  };

  // Rename: the pencil turns the title into a text box; Enter saves, Esc cancels.
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  // Closing the box also takes the focus away; only the first of the two counts, or Esc
  // would still save.
  const renameOpen = useRef(false);
  const startRename = (id: string, content: string) => {
    renameOpen.current = true;
    setRenamingId(id);
    setRenameText(noteListTitle(content));
  };
  const finishRename = async (save: boolean) => {
    if (!renameOpen.current) return;
    renameOpen.current = false;
    const id = renamingId;
    setRenamingId(null);
    if (!save || !id) return;
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    const content = renameNote(note.content, renameText);
    if (content === note.content) return;
    try {
      await invoke('set_note_content', { id, content });
      loadNotes();
    } catch (error) {
      console.error('[Stickroom] Failed to rename note:', error);
    }
  };

  const handleMinimize = async () => {
    try {
      const win = getCurrentWindow();
      await win.minimize();
    } catch (error) {
      console.error('[Stickroom] Failed to minimize:', error);
    }
  };

  const handleClose = async () => {
    try {
      const win = getCurrentWindow();
      await win.close();
    } catch (error) {
      console.error('[Stickroom] Failed to close:', error);
    }
  };

  const handleDrag = async (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if ((e.target as HTMLElement).closest('input')) return;
    try {
      const win = getCurrentWindow();
      await win.startDragging();
    } catch (err) {
      console.warn('Drag failed:', err);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (mins < 1) return t('notesList.justNow');
    if (mins < 60) return t('notesList.minutesAgo', { count: mins });
    if (hours < 24) return t('notesList.hoursAgo', { count: hours });
    if (days < 7) return t('notesList.daysAgo', { count: days });
    return shortDate(date, now);
  };

  const getPreview = (content: string) => {
    const firstLine = content
      .replace(/!\[[^\]]*\]\([^)\s]+\)/g, t('notesList.image'))
      .split('\n')
      .find(line => line.trim() !== '');
    if (!firstLine) return t('notesList.emptyNote');
    const clean = firstLine
      .replace(/==\{\w+\}/g, '')
      .replace(/==/g, '')
      .replace(/[#*_~`]/g, '')
      .trim();
    return clean || t('notesList.emptyNote');
  };

  return (
    <div className="notes-list-window">
      <div className="notes-list-header" onMouseDown={handleDrag}>
        <span className="notes-list-title">{t('notesList.title')}</span>
        <div className="notes-list-actions">
          <button
            className="notes-list-theme-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? t('notesList.switchToLight') : t('notesList.switchToDark')}
          >
            {theme === 'dark' ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4.5" />
                <line x1="12" y1="2" x2="12" y2="4" />
                <line x1="12" y1="20" x2="12" y2="22" />
                <line x1="2" y1="12" x2="4" y2="12" />
                <line x1="20" y1="12" x2="22" y2="12" />
                <line x1="4.9" y1="4.9" x2="6.3" y2="6.3" />
                <line x1="17.7" y1="17.7" x2="19.1" y2="19.1" />
                <line x1="4.9" y1="19.1" x2="6.3" y2="17.7" />
                <line x1="17.7" y1="6.3" x2="19.1" y2="4.9" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
          <div className="new-note-wrap">
            <button
              className="notes-list-add-btn"
              onClick={(e) => {
                e.stopPropagation();
                setShowNewMenu((v) => !v);
              }}
              title={t('notesList.newNoteTitle')}
            >
              +
            </button>
            <Presence show={showNewMenu}>
                <div
                  className="new-note-menu"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button className="new-note-item" onClick={() => handleCreate()}>
                    <span className="new-note-item-icon">+</span> {t('notesList.blankNote')}
                  </button>
                  <div className="new-note-divider">{t('notesList.templates')}</div>
                  {NOTE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.nameKey}
                      className="new-note-item"
                      onClick={() => handleCreate(applyTemplatePlaceholders(tpl.content))}
                    >
                      <span className="new-note-item-icon">▤</span> {t(tpl.nameKey)}
                    </button>
                  ))}
                </div>
            </Presence>
          </div>
          <button
            className="notes-list-minimize-btn"
            onClick={handleMinimize}
            title={t('notesList.minimize')}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
          <button
            className="notes-list-close-btn"
            onClick={handleClose}
            title={t('notesList.close')}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      <div className="notes-list-search-bar">
        <svg className="notes-list-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>
        <input
          className="notes-list-search-input"
          type="text"
          placeholder={t('notesList.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setSearch('');
          }}
          aria-label={t('notesList.searchPlaceholder')}
          spellCheck={false}
        />
        {search && (
          <button
            className="notes-list-search-clear"
            onClick={() => setSearch('')}
            title={t('notesList.clearSearch')}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      <div className="notes-list-content">
        {!loaded ? (
          <ListLoader />
        ) : filteredNotes.length === 0 ? (
          <div className="notes-list-empty">
            {notes.length === 0 ? (
              <>
                <svg className="notes-list-empty-icon" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7z" />
                  <path d="M13 20v-5a2 2 0 0 1 2-2h5" />
                  <path d="M8 9h8M8 12.5h3" />
                </svg>
                <span className="notes-list-empty-title">{t('notesList.noNotes')}</span>
                <button type="button" className="notes-list-empty-btn" onClick={() => handleCreate()}>
                  {t('notesList.newNote')}
                </button>
              </>
            ) : (
              <>
                <svg className="notes-list-empty-icon" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="M20 20l-4.2-4.2" />
                </svg>
                <span className="notes-list-empty-title">{t('notesList.noMatchesFor', { query: search.trim() })}</span>
                <button type="button" className="notes-list-empty-btn" onClick={() => setSearch('')}>
                  {t('notesList.clearSearch')}
                </button>
              </>
            )}
          </div>
        ) : (
            filteredNotes.map((note) => (
              <div
                key={note.id}
                className="notes-list-item"
                style={{
                  '--item-glow': `linear-gradient(90deg, ${note.color}, transparent)`,
                  '--item-color': note.color,
                } as React.CSSProperties}
                onClick={() => handleOpenNote(note.id)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleOpenNote(note.id);
                  }
                }}
              >
                <div className="notes-list-item-body">
                  {renamingId === note.id ? (
                    <input
                      className="notes-list-rename-input"
                      value={renameText}
                      autoFocus
                      onFocus={(e) => e.currentTarget.select()}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setRenameText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') finishRename(true);
                        else if (e.key === 'Escape') finishRename(false);
                      }}
                      onBlur={() => finishRename(true)}
                      placeholder={t('notesList.renamePlaceholder')}
                      aria-label={t('notesList.rename')}
                      spellCheck={false}
                    />
                  ) : (
                    <div className="notes-list-item-preview">
                      {getPreview(note.content)}
                    </div>
                  )}
                  <div className="notes-list-item-date">
                    {note.reminder_at ? (
                      <span
                        className="notes-list-reminder"
                        title={t('remind.badge', { when: formatReminder(note.reminder_at, new Date(), { today: t('remind.today'), tomorrow: t('remind.tomorrowShort') }) })}
                      >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" fill="none" stroke="currentColor" strokeWidth="2.4" />
                        </svg>
                        {shortReminder(note.reminder_at, new Date())}
                      </span>
                    ) : null}
                    {formatDate(note.updated_at)}
                  </div>
                </div>
                <button
                  className="notes-list-item-delete notes-list-item-rename"
                  onClick={(e) => {
                    e.stopPropagation();
                    startRename(note.id, note.content);
                  }}
                  title={t('notesList.rename')}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
                  </svg>
                </button>
                <button
                  className="notes-list-item-delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteNote(note.id);
                  }}
                  title={t('notesList.delete')}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))
        )}
      </div>
      <Presence show={!!toast} ms={180}>
        <div className="notes-list-toast" role="status">
          <span>{toast?.text}</span>
          {toast?.undo && (
            <button
              type="button"
              className="notes-list-toast-undo"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
            >
              {t('notesList.undo')}
            </button>
          )}
        </div>
      </Presence>
    </div>
  );
}
