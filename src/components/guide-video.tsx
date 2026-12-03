'use client';
// How-to videos for the signed-in role (guide-videos): one player, a button per video.
// Nothing shows when the role has none or the list fails to load.
import { useEffect, useRef, useState } from 'react';
import { useData } from '@/lib/use-data';

type Guide = { key: string; title: string; url: string };

export function GuideVideo() {
  const list = useData<Guide[]>('/v1/guides').data ?? [];
  const [pick, setPick] = useState<string | null>(null);
  const box = useRef<HTMLDetailsElement>(null);
  // Linked as /overview#guides from the setup checklist: open and show the card once it has loaded.
  useEffect(() => {
    if (box.current && location.hash === '#guides') { box.current.open = true; box.current.scrollIntoView({ block: 'start' }); }
  }, [list.length]);
  if (!list.length) return null;
  const g = list.find((x) => x.key === pick) ?? list[0];
  return (
    <details className="card" id="guides" ref={box}>
      <summary style={{ cursor: 'pointer' }}><b>How-to videos</b> <span className="small muted">· {list.length} short videos on using and installing WorkBeat</span></summary>
      <div className="stack" style={{ marginTop: 12 }}>
        {list.length > 1 && (
          <div className="row" role="group" aria-label="Choose a video" style={{ flexWrap: 'wrap' }}>
            {list.map((x) => (
              <button key={x.key} type="button" className={`btn sm ${x.key === g.key ? 'pri' : ''}`} aria-pressed={x.key === g.key} onClick={() => setPick(x.key)}>
                {x.title}
              </button>
            ))}
          </div>
        )}
        <video key={g.url} src={g.url} controls preload="metadata" aria-label={g.title}
          style={{ width: '100%', maxWidth: 960, display: 'block', borderRadius: 8, background: '#000' }} />
      </div>
    </details>
  );
}
