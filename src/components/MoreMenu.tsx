import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../store/i18n';
import { formatReminder, fromLocalInput, reminderPresets, toLocalInput } from '../editor/reminders';

interface MoreMenuProps {
  fontSize: number;
  reminderAt: number | null;
  /** Title-bar buttons that didn't fit a narrow note, shown as a row of icons. */
  extraButtons?: ReactNode;
  onRemind: (at: number | null) => void;
  onSmaller: () => void;
  onLarger: () => void;
  /** Called with the menu whenever its size changes (the note grows to fit it). */
  onLayout?: (menu: HTMLElement) => void;
}

function BellIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

/** The ⋯ menu: Remind me, text size. */
export function MoreMenu({ fontSize, reminderAt, extraButtons, onRemind, onSmaller, onLarger, onLayout }: MoreMenuProps) {
  const { t } = useI18n();
  const mod = /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl+';
  const now = new Date();
  const [page, setPage] = useState<'main' | 'remind'>('main');
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState(() => toLocalInput(reminderAt ?? Math.floor(now.getTime() / 1000) + 3600));
  const pickedAt = fromLocalInput(picked);
  const words = { today: t('remind.today'), tomorrow: t('remind.tomorrowShort') };
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Line the menu up with the window's right edge, however many buttons are beside ⋯.
    const place = () => {
      const parent = el.offsetParent as HTMLElement | null;
      if (parent) el.style.right = `${parent.getBoundingClientRect().right - (window.innerWidth - 6)}px`;
      onLayout?.(el);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    window.addEventListener('resize', place);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [onLayout]);
  return (
    <div
      ref={ref}
      className="more-menu"
      role="menu"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {page === 'remind' ? (
        <>
          <button type="button" className="more-menu-back" onClick={() => setPage('main')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            {t('remind.title')}
          </button>
          {reminderAt && (
            <div className="more-menu-reminder">
              <BellIcon />
              <span className="more-menu-title">{formatReminder(reminderAt, now, words)}</span>
              <button type="button" className="more-menu-link" onClick={() => onRemind(null)}>
                {t('remind.remove')}
              </button>
            </div>
          )}
          {reminderPresets(now).map(({ key, at }) => (
            <button key={key} type="button" role="menuitem" className="more-menu-item" onClick={() => onRemind(at)}>
              <BellIcon />
              <span className="more-menu-title">{t(`remind.${key}`)}</span>
              <span className="more-menu-ext">{formatReminder(at, now, words).replace(`${words.today} `, '').replace(`${words.tomorrow} `, '')}</span>
            </button>
          ))}
          {picking ? (
            <div className="more-menu-pick">
              <input
                type="datetime-local"
                className="more-menu-datetime"
                value={picked}
                min={toLocalInput(Math.floor(now.getTime() / 1000))}
                onChange={(e) => setPicked(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && pickedAt) onRemind(pickedAt);
                }}
                autoFocus
              />
              <button
                type="button"
                className="more-menu-set"
                disabled={!pickedAt || pickedAt * 1000 <= Date.now()}
                onClick={() => pickedAt && onRemind(pickedAt)}
              >
                {t('remind.set')}
              </button>
            </div>
          ) : (
            <button type="button" role="menuitem" className="more-menu-item" onClick={() => setPicking(true)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="17" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <span className="more-menu-title">{t('remind.pick')}</span>
            </button>
          )}
        </>
      ) : (
        <>
          {extraButtons && (
            <>
              <div className="more-menu-icons">{extraButtons}</div>
              <div className="more-menu-divider" />
            </>
          )}
          <button type="button" role="menuitem" className="more-menu-item" onClick={() => setPage('remind')}>
            <BellIcon />
            <span className="more-menu-title">{t('remind.title')}</span>
            <span className="more-menu-ext">
              {reminderAt ? formatReminder(reminderAt, now, words) : '›'}
            </span>
          </button>
          <div className="more-menu-divider" />
          <div className="more-menu-row">
            <span className="more-menu-row-label">{t('more.textSize')}</span>
            <div className="more-menu-stepper">
              <button type="button" className="more-menu-step" onClick={onSmaller} title={`${t('note.smallerText')} (${mod}−)`} aria-label={t('note.smallerText')}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 12h14" />
                </svg>
              </button>
              <span className="more-menu-size-value" aria-live="polite">{fontSize}</span>
              <button type="button" className="more-menu-step" onClick={onLarger} title={`${t('note.largerText')} (${mod}+)`} aria-label={t('note.largerText')}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
