import { KeyboardEvent, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { LANGUAGES, LANGUAGE_LEVELS } from '../lib/languages';

interface Picked {
  name: string;
  level: string;
}

/** "Telugu (Fluent), English" -> [{ name: 'Telugu', level: 'Fluent' }, { name: 'English', level: '' }] */
function parse(value: string): Picked[] {
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^(.*?)\s*\(([^)]*)\)$/);
      return m ? { name: m[1].trim(), level: m[2].trim() } : { name: part, level: '' };
    });
}

function serialize(list: Picked[]): string {
  return list.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join(', ');
}

/** Lower case, without accents, so "espanol" finds "Español". */
function norm(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
}

const NATIVE = new Map(LANGUAGES.map(([en, native]) => [en, native]));

interface LanguagePickerProps {
  id: string;
  /** Stored as text, e.g. "Telugu (Fluent), English (Native)". */
  value: string;
  onChange: (value: string) => void;
}

/**
 * Searchable language list. Typing filters by the English name or the
 * language's own name (Telugu or తెలుగు). Each picked language gets a level.
 */
export function LanguagePicker({ id, value, onChange }: LanguagePickerProps) {
  const picked = useMemo(() => parse(value), [value]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const options = useMemo(() => {
    const taken = new Set(picked.map((p) => p.name.toLocaleLowerCase()));
    const q = norm(query.trim());
    const matches = LANGUAGES.filter(([en]) => !taken.has(en.toLocaleLowerCase())).filter(
      ([en, native]) => !q || norm(en).includes(q) || (native ? norm(native).includes(q) : false),
    );
    if (!q) return matches;
    // Names that start with what was typed come first.
    const starts = ([en, native]: readonly [string, string?]) =>
      norm(en).startsWith(q) || (native ? norm(native).startsWith(q) : false);
    return [...matches.filter(starts), ...matches.filter((m) => !starts(m))];
  }, [picked, query]);

  const update = (list: Picked[]) => onChange(serialize(list));

  const choose = (name: string) => {
    update([...picked, { name, level: '' }]);
    setQuery('');
    setActive(0);
  };

  const moveActive = (next: number) => {
    setActive(next);
    listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      else if (options.length) moveActive(Math.min(active + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (options.length) moveActive(Math.max(active - 1, 0));
    } else if (e.key === 'Enter') {
      if (open && options[active]) {
        e.preventDefault();
        choose(options[active][0]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Backspace' && !query && picked.length) {
      update(picked.slice(0, -1));
    }
  };

  const showList = open;

  return (
    <div className="lang-picker">
      {picked.length > 0 && (
        <ul className="lang-chips" aria-label="Languages you picked">
          {picked.map((p, i) => {
            const native = NATIVE.get(p.name);
            return (
              <li key={p.name} className="lang-chip">
                <span className="lang-chip-name">
                  {p.name}
                  {native && <span className="lang-native"> · {native}</span>}
                </span>
                <span className="lang-level-wrap">
                  <select
                    className="lang-level"
                    aria-label={`Level for ${p.name}`}
                    value={p.level}
                    onChange={(e) =>
                      update(picked.map((x, j) => (j === i ? { ...x, level: e.target.value } : x)))
                    }
                  >
                    <option value="">Level</option>
                    {LANGUAGE_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                    {p.level && !(LANGUAGE_LEVELS as readonly string[]).includes(p.level) && (
                      <option value={p.level}>{p.level}</option>
                    )}
                  </select>
                  <ChevronDown className="icon-sm lang-level-icon" aria-hidden="true" />
                </span>
                <button
                  type="button"
                  className="lang-chip-remove"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => update(picked.filter((_, j) => j !== i))}
                >
                  <X className="icon-sm" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="lang-combo">
        <input
          id={id}
          className="input lang-input"
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && options[active] ? `${listId}-${active}` : undefined}
          placeholder={picked.length ? 'Add another language' : 'Search languages, e.g. Hindi or हिन्दी'}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
        />
        <ChevronDown className="icon-sm lang-combo-icon" aria-hidden="true" />
        {showList && (
          <ul className="lang-options" id={listId} role="listbox" ref={listRef}>
            {options.length === 0 ? (
              <li className="lang-option-empty">No language matches "{query}"</li>
            ) : (
              options.map(([en, native], i) => (
                <li
                  key={en}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={`lang-option${i === active ? ' active' : ''}`}
                  // Keep focus in the input so the list doesn't close before the click lands.
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(en)}
                >
                  <span>{en}</span>
                  {native && <span className="lang-native">{native}</span>}
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
