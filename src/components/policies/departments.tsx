'use client';
// "Applies to": the whole company or chosen departments, shared by productivity rules (rules-for-chosen-departments)
// and the block list (department-block-rules). Departments are the names employees have; the backend matches
// them ignoring case and surrounding spaces, and so does this.
import { useEffect, useId, useRef, useState } from 'react';
import { useData } from '@/lib/use-data';
import { Combo } from '@/components/form';

export const WHOLE = 'Whole company';
export const deptKey = (d: string | null) => (d ?? '').trim().toLowerCase();

/** Departments employees have, one per key (first spelling wins), sorted; null until loaded or when not allowed. */
export function useDepartments(enabled: boolean): string[] | null {
  const emps = useData<{ departments: string[] }[]>(enabled ? '/v1/employees' : null);
  return emps.data ? deptChoices(emps.data.flatMap((e) => e.departments).map((d) => d.trim()).filter(Boolean)) : null;
}

/** The departments to offer: those employees have, plus `own` (a rule's departments stay selectable when nobody has them now). */
export const deptChoices = (depts: string[], own: string[] = []) =>
  [...new Map([...depts, ...own].map((d) => [deptKey(d), d] as const)).values()].sort((a, b) => a.localeCompare(b));

export function AppliesTo({ name, some, onSome, picked, onPicked, choices, hint }: {
  name: string; some: boolean; onSome: (some: boolean) => void; picked: string[]; onPicked: (picked: string[]) => void;
  choices: string[]; hint: string;
}) {
  const [q, setQ] = useState('');
  const isPicked = (d: string) => picked.some((x) => deptKey(x) === deptKey(d));
  const toggle = (d: string, on: boolean) => onPicked(on ? [...picked, d] : picked.filter((x) => deptKey(x) !== deptKey(d)));
  const shown = choices.filter((d) => d.toLowerCase().includes(q.trim().toLowerCase()));
  const allShown = shown.length > 0 && shown.every(isPicked);
  const pickShown = () => onPicked([...picked, ...shown.filter((d) => !isPicked(d))]);
  const scope = (value: boolean, title: string, sub: string, disabled = false) => (
    <label className={`scope-card${disabled ? ' off' : ''}`}>
      <input type="radio" name={name} checked={some === value} disabled={disabled} onChange={() => onSome(value)} />
      <span><b>{title}</b><span className="small muted">{sub}</span></span>
    </label>
  );
  return (
    <fieldset className="field applies" aria-describedby={`${name}-h`}>
      <legend>Applies to</legend>
      <div className="scope-cards">
        {scope(false, WHOLE, 'Everyone in the company')}
        {scope(true, 'Chosen departments', choices.length ? 'Only the departments you pick' : 'No departments yet', !choices.length)}
      </div>
      {some && (
        <div className="dept-picker">
          <div className="dept-tools">
            {choices.length > 6 && (
              <input type="search" aria-label="Find a department" placeholder="Find a department" value={q} onChange={(e) => setQ(e.target.value)} />
            )}
            <span className="small muted" aria-live="polite">{picked.length} of {choices.length} chosen</span>
            <span className="dept-actions">
              <button type="button" className="linkbtn small" disabled={allShown} onClick={pickShown}>{q ? 'Select shown' : 'Select all'}</button>
              <button type="button" className="linkbtn small" disabled={!picked.length} onClick={() => onPicked([])}>Clear</button>
            </span>
          </div>
          <div className="dept-checks" role="group" aria-label="Departments">
            {shown.length ? shown.map((d) => (
              <label key={d} className="dept-check">
                <input type="checkbox" checked={isPicked(d)} onChange={(e) => toggle(d, e.target.checked)} />
                <span>{d}</span>
              </label>
            )) : <span className="small muted">No department matches “{q}”.</span>}
          </div>
          {picked.length > 0 && (
            <div className="dept-chosen" aria-label="Chosen departments">
              {picked.map((d) => (
                <span key={d} className="dept-chip">{d}
                  <button type="button" aria-label={`Remove ${d}`} onClick={() => toggle(d, false)}>×</button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      <span id={`${name}-h`} className="small muted">{choices.length ? hint : 'Departments appear here once employees have one.'}</span>
    </fieldset>
  );
}

/** An employee's departments (several-departments): chosen ones as chips, plus a box to pick or type another. */
export function DepartmentsField({ id, value, onChange, options }: {
  id: string; value: string[]; onChange: (v: string[]) => void; options: string[];
}) {
  const [draft, setDraft] = useState('');
  const [round, setRound] = useState(0); // a new combo after each add: its list closes and its search clears
  const has = (d: string) => value.some((x) => deptKey(x) === deptKey(d));
  const add = (d: string, refocus = true) => {
    if (!d.trim()) return;
    if (!has(d)) onChange([...value, d.trim()]);
    setDraft(''); setRound((r) => r + 1);
    if (refocus) requestAnimationFrame(() => document.getElementById(id)?.focus());
  };
  return (
    <div className="stack" style={{ gap: 6 }}
      // Enter adds what was typed, unless an option is highlighted (the combo then picks it); never submits the form.
      onKeyDownCapture={(e) => {
        if (e.key === 'Enter' && draft.trim() && !(e.target as HTMLElement).getAttribute('aria-activedescendant')) { e.preventDefault(); e.stopPropagation(); add(draft); }
      }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) add(draft, false); }}>
      <Combo key={round} id={id} label="Departments (optional)" maxLength={200} free placeholder="Pick or type, then press Enter"
        options={options.filter((d) => !has(d))} value={draft} onChange={(v) => (options.includes(v) ? add(v) : setDraft(v))} />
      {value.length > 0 && (
        <div className="dept-chosen" aria-label="Chosen departments" style={{ borderTop: 0, paddingTop: 0 }}>
          {value.map((d) => (
            <span key={d} className="dept-chip">{d}
              <button type="button" aria-label={`Remove ${d}`} onClick={() => onChange(value.filter((x) => x !== d))}>×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Same set of departments, ignoring case, order and surrounding spaces. */
export const sameDepts = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.some((y) => deptKey(x) === deptKey(y)));

/**
 * A rule's Applies to in a list (rule-departments-dropdown): "Whole company", or a pill with the number of departments
 * that opens a panel of their names. `empty` marks a name with no employees now; the pill then says how many have none.
 * The panel is fixed to the window, since the table scrolls sideways and would clip it; it closes on Esc, a click
 * outside, scrolling the page (not the panel) or resizing.
 */
export function AppliedDepartments({ departments, empty, emptyNote, person }: {
  departments: string[]; empty?: (d: string) => boolean; emptyNote?: string;
  /** An employee's departments (several-departments): "Design + 10 others", the panel lists them all. */
  person?: string;
}) {
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!at) return;
    const close = () => setAt(null);
    const scrolled = (e: Event) => { if (!panel.current?.contains(e.target as Node)) close(); }; // the list itself may scroll
    const outside = (e: PointerEvent) => {
      if (!panel.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); button.current?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', scrolled, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
      window.removeEventListener('scroll', scrolled, true);
      window.removeEventListener('resize', close);
    };
  }, [at]);

  if (!departments.length) return <span className="muted">{person ? 'None' : WHOLE}</span>;
  if (person && departments.length <= 2) return <>{departments.join(', ')}</>;
  const none = empty ? departments.filter(empty).length : 0;
  const count = `${departments.length} ${departments.length === 1 ? 'department' : 'departments'}`;
  const toggle = () => {
    if (at) return setAt(null);
    const r = button.current!.getBoundingClientRect();
    const width = 260;
    setAt({ top: r.bottom + 6, left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)) });
  };
  return (
    <>
      <button ref={button} type="button" className="depts-pill" aria-expanded={!!at} aria-controls={id} onClick={toggle}>
        {person ? `${departments[0]} + ${departments.length - 1} others` : count}
        {none > 0 && <span className="depts-warn">{none} with no employees</span>}
        <span aria-hidden="true" className="depts-caret">▾</span>
      </button>
      {at && (
        <div ref={panel} id={id} className="depts-panel" role="region" aria-label={person ? `${person}'s departments` : 'Departments this rule applies to'}
          style={{ top: at.top, left: at.left }}>
          <div className="depts-head">{person ? `${person} is in ${count}` : `Applies to ${count}`}</div>
          <ul>
            {[...departments].sort((a, b) => a.localeCompare(b)).map((d) => (
              <li key={d}>
                <span className="depts-name">{d}</span>
                {empty?.(d) && emptyNote && <span className="small muted">{emptyNote}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
