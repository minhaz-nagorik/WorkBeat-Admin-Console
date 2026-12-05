'use client';
// "Applies to": the whole company or chosen departments, shared by productivity rules (rules-for-chosen-departments)
// and the block list (department-block-rules). Departments are the names employees have; the backend matches
// them ignoring case and surrounding spaces, and so does this.
import { useData } from '@/lib/use-data';

export const WHOLE = 'Whole company';
export const deptKey = (d: string | null) => (d ?? '').trim().toLowerCase();

/** Departments employees have, one per key (first spelling wins), sorted; null until loaded or when not allowed. */
export function useDepartments(enabled: boolean): string[] | null {
  const emps = useData<{ department: string | null }[]>(enabled ? '/v1/employees' : null);
  if (!emps.data) return null;
  return [...new Map(emps.data.filter((e) => e.department?.trim()).map((e) => [deptKey(e.department), e.department!.trim()] as const)).values()]
    .sort((a, b) => a.localeCompare(b));
}

/** The departments to offer: those employees have, plus `own` (a rule's departments stay selectable when nobody has them now). */
export const deptChoices = (depts: string[], own: string[] = []) =>
  [...new Map([...depts, ...own].map((d) => [deptKey(d), d] as const)).values()].sort((a, b) => a.localeCompare(b));

export function AppliesTo({ name, some, onSome, picked, onPicked, choices, hint }: {
  name: string; some: boolean; onSome: (some: boolean) => void; picked: string[]; onPicked: (picked: string[]) => void;
  choices: string[]; hint: string;
}) {
  const isPicked = (d: string) => picked.some((x) => deptKey(x) === deptKey(d));
  const toggle = (d: string, on: boolean) => onPicked(on ? [...picked, d] : picked.filter((x) => deptKey(x) !== deptKey(d)));
  return (
    <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }} aria-describedby={`${name}-h`}>
      <legend>Applies to</legend>
      <div className="stack" style={{ gap: 6 }}>
        <label className="radio-row"><input type="radio" name={name} checked={!some} onChange={() => onSome(false)} /> {WHOLE}</label>
        <label className="radio-row"><input type="radio" name={name} checked={some} disabled={!choices.length} onChange={() => onSome(true)} /> Chosen departments</label>
        {some && (
          <div className="row" role="group" aria-label="Departments" style={{ paddingLeft: 12, gap: 12 }}>
            {choices.map((d) => (
              <label key={d} className="row" style={{ gap: 6 }}>
                <input type="checkbox" checked={isPicked(d)} onChange={(e) => toggle(d, e.target.checked)} /> {d}
              </label>
            ))}
          </div>
        )}
      </div>
      <span id={`${name}-h`} className="small muted">{choices.length ? hint : 'Departments appear here once employees have one.'}</span>
    </fieldset>
  );
}

/** Same set of departments, ignoring case, order and surrounding spaces. */
export const sameDepts = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.some((y) => deptKey(x) === deptKey(y)));
