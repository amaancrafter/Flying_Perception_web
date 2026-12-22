import { useMemo, useState } from 'react';
import { useStore } from '../store.jsx';
import { Sidebar } from './SectionPage.jsx';
import { PaperCard } from '../blocks/PapersBlock.jsx';

export default function PapersLibrary() {
  const { ws } = useStore();
  const [q, setQ] = useState(''); const [tag, setTag] = useState('');
  const all = useMemo(() => {
    const m = new Map();
    for (const s of Object.values(ws.sections)) for (const b of s.blocks || []) if (b.type === 'papers') for (const p of b.data.items || []) {
      const k = (p.key || p.title || '').toLowerCase();
      if (!m.has(k)) m.set(k, { ...p, where: [] });
      m.get(k).where.push({ id: s.id, t: s.title, b: b.id });
    }
    return [...m.values()].sort((a, b) => (a.authors || a.title).localeCompare(b.authors || b.title));
  }, [ws]);
  const tags = useMemo(() => { const c = {}; all.forEach((p) => (p.tags || []).forEach((t) => { c[t] = (c[t] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]); }, [all]);
  const shown = all.filter((p) => (!tag || (p.tags || []).includes(tag)) && (!q || `${p.title} ${p.authors} ${p.year} ${p.venue} ${p.summary} ${p.finding}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="page">
      <Sidebar />
      <div className="content">
        <p className="eyebrow">Library</p>
        <h1 className="h1">All papers <small>{all.length}</small></h1>
        <p className="muted">Every paper from every section's papers list. Edit a paper inside the section that lists it.</p>
        <input className="search-in wide" placeholder="Search title, author, summary, finding…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="tags filter">{tags.map(([t, n]) => <button key={t} className={tag === t ? 'on' : ''} onClick={() => setTag(tag === t ? '' : t)}>{t} <small>{n}</small></button>)}</div>
        {shown.map((p) => (
          <div key={p.id + p.where[0].id}>
            <PaperCard p={p} />
            <p className="used-in">Listed in: {p.where.map((w, i) => <a key={i} href={`#/s/${w.id}?b=${w.b}`}>{w.t}</a>)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
