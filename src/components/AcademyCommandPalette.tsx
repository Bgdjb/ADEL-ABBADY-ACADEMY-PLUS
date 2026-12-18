/**
 * ⌨️ البحث السريع (Ctrl/⌘ + K) — الطالب يكتب أي حاجة ويوصل للصفحة في ثانية.
 * بيشتغل بالكيبورد بالكامل: أسهم + Enter + Esc، وبيحترم أرقام العربية والإنجليزي.
 */
import { useEffect, useMemo, useRef, useState } from 'react';

export type CommandItem = { id: string; label: string; emoji?: string; hint?: string };

type Props = {
  open: boolean;
  items: CommandItem[];
  onPick: (id: string) => void;
  onClose: () => void;
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function AcademyCommandPalette({ open, items, onPick, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  const results = useMemo(() => {
    const term = normalize(query);
    if (!term) return items.slice(0, 9);
    const scored = items
      .map((item) => {
        const label = normalize(item.label);
        const id = normalize(item.id);
        let score = 0;
        if (label.startsWith(term)) score = 100;
        else if (label.includes(term)) score = 70;
        else if (id.includes(term)) score = 50;
        else if (item.hint && normalize(item.hint).includes(term)) score = 30;
        return { item, score };
      })
      .filter((row) => row.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 9)
      .map((row) => row.item);
    return scored;
  }, [items, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    const node = listRef.current?.children[active] as HTMLElement | undefined;
    node?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  function move(step: number) {
    setActive((current) => {
      if (!results.length) return 0;
      const next = (current + step + results.length) % results.length;
      return next;
    });
  }

  return (
    <div className="cmd-backdrop" role="presentation" onClick={onClose}>
      <div
        className="cmd-palette"
        role="dialog"
        aria-modal="true"
        aria-label="البحث السريع في الأكاديمية"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cmd-input-row">
          <span aria-hidden="true">🔎</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') { event.preventDefault(); move(1); }
              else if (event.key === 'ArrowUp') { event.preventDefault(); move(-1); }
              else if (event.key === 'Enter') {
                event.preventDefault();
                const picked = results[active];
                if (picked) onPick(picked.id);
              } else if (event.key === 'Escape') { event.preventDefault(); onClose(); }
            }}
            placeholder="اكتب اسم صفحة… مثال: امتحان، كلمات، شهادات"
            aria-label="اكتب للبحث"
            autoComplete="off"
          />
          <kbd>Esc</kbd>
        </div>
        {results.length === 0 ? (
          <p className="cmd-empty">مفيش صفحة بالاسم ده — جرّب كلمة تانية.</p>
        ) : (
          <ul className="cmd-list" ref={listRef} role="listbox">
            {results.map((item, index) => (
              <li key={item.id} role="option" aria-selected={index === active}>
                <button
                  type="button"
                  onClick={() => onPick(item.id)}
                  onMouseEnter={() => setActive(index)}
                  className={index === active ? 'active' : ''}
                >
                  <span className="cmd-emoji" aria-hidden="true">{item.emoji || '•'}</span>
                  <span className="cmd-copy"><b>{item.label}</b>{item.hint && <small>{item.hint}</small>}</span>
                  <span className="cmd-go" aria-hidden="true">↵</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <footer className="cmd-foot">
          <span>↑ ↓ للتنقل</span>
          <span>Enter للفتح</span>
          <span>Ctrl / ⌘ + K لفتح البحث في أي وقت</span>
        </footer>
      </div>
    </div>
  );
}
