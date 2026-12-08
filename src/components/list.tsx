'use client';
import { useState } from 'react';

const SIZES = [10, 25, 50];

/** The pager (A8): "Showing a–b of n", rows per page, numbered pages. Used for client-side and server-side lists. */
export function Pager({ total, page, size, sizes = SIZES, onPage, onSize }: {
  total: number; page: number; size: number; sizes?: number[]; onPage: (p: number) => void; onSize: (s: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  const nums: (number | '…')[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  const a = total ? (page - 1) * size + 1 : 0, b = Math.min(page * size, total);
  return (
    <div className="pager">
      <span>{total ? `Showing ${a}–${b} of ${total}` : 'No results'}</span>
      <div className="pgs">
        <label className="row" style={{ gap: 6 }}>Rows
          <select value={size} onChange={(e) => onSize(+e.target.value)}>
            {sizes.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <button className="btn sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">‹</button>
        {nums.map((n, i) => n === '…' ? <span key={`e${i}`}>…</span> : (
          <button key={n} className={`btn sm ${n === page ? 'on' : ''}`} aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)}>{n}</button>
        ))}
        <button className="btn sm" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">›</button>
      </div>
    </div>
  );
}

/** Search over the visible columns and a pager (A8). Changing the search returns to page 1. */
export function useList<T>(rows: T[], text: (r: T) => string, sizes = SIZES) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(sizes[0]);
  const needle = q.trim().toLowerCase();
  const hits = needle ? rows.filter((r) => text(r).toLowerCase().includes(needle)) : rows;
  const pages = Math.max(1, Math.ceil(hits.length / size));
  const pg = Math.min(page, pages); // a poll or delete that shrinks the list keeps a valid page
  const shown = hits.slice((pg - 1) * size, pg * size);

  const search = (label: string) => (
    <input type="search" className="search" placeholder={label} aria-label={label} value={q}
      onChange={(e) => { setQ(e.target.value); setPage(1); }} />
  );
  const pager = <Pager total={hits.length} page={pg} size={size} sizes={sizes} onPage={setPage} onSize={(s) => { setSize(s); setPage(1); }} />;
  return { rows: shown, hits, total: hits.length, search, pager };
}
