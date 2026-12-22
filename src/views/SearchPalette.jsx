import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import { go } from '../App.jsx';
import { IconSearch } from '../components/Icons.jsx';

function docText(node) {
  if (!node) return '';
  if (node.text) return node.text;
  return (node.content || []).map(docText).join(' ');
}

export function buildIndex(ws) {
  const out = [];
  for (const s of Object.values(ws.sections)) {
    out.push({ kind: 'Section', title: s.title, text: s.overview || '', sec: s.id });
    for (const b of s.blocks || []) {
      if (b.type === 'notes') out.push({ kind: 'Notes', title: `${s.title} · ${b.title}`, text: docText(b.data.doc), sec: s.id, blk: b.id });
      if (b.type === 'todo') for (const c of b.data.cards || []) out.push({ kind: c.col === 'done' ? 'Done' : 'To-do', title: c.text, text: c.notes || '', sec: s.id, blk: b.id, sub: s.title });
      if (b.type === 'papers') for (const p of b.data.items || []) out.push({ kind: 'Paper', title: p.title, text: `${p.authors} ${p.year} ${p.venue} ${p.summary} ${p.finding} ${(p.tags || []).join(' ')}`, sec: s.id, blk: b.id, sub: s.title });
      if (b.type === 'board') for (const n of b.data.nodes || []) if (n.data?.text) out.push({ kind: 'Board', title: n.data.text.slice(0, 80), text: n.data.text, sec: s.id, blk: b.id, sub: s.title });
    }
  }
  return out;
}

export default function SearchPalette({ onClose }) {
  const { ws } = useStore();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inp = useRef();
  useEffect(() => { inp.current?.focus(); }, []);
  const index = useMemo(() => buildIndex(ws), [ws]);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase(); if (!t) return [];
    const words = t.split(/\s+/);
    return index.map((r) => {
      const hay = `${r.title} ${r.text}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) return null;
      const score = (r.title.toLowerCase().includes(t) ? 10 : 0) + (r.kind === 'Section' ? 3 : 0);
      const i = hay.indexOf(words[0]);
      const snippet = r.text ? r.text.slice(Math.max(0, r.text.toLowerCase().indexOf(words[0]) - 40), Math.max(0, r.text.toLowerCase().indexOf(words[0])) + 110) : '';
      return { ...r, score, snippet: i >= 0 ? snippet : '' };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 40);
  }, [q, index]);

  const open = (r) => { onClose(); go(`/s/${encodeURIComponent(r.sec)}${r.blk ? `?b=${r.blk}` : ''}`); };
  const key = (e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    if (e.key === 'Enter' && results[sel]) open(results[sel]);
  };
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-label="Search">
        <div className="palette-in"><IconSearch /><input ref={inp} value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={key} placeholder="Search notes, papers, to-dos, boards…" /></div>
        <ul>
          {results.map((r, i) => (
            <li key={i} className={i === sel ? 'on' : ''} onMouseEnter={() => setSel(i)} onClick={() => open(r)}>
              <span className={`tag pk-${r.kind.toLowerCase().replace(/[^a-z]/g, '')}`}>{r.kind}</span>
              <div><b>{r.title}</b>{r.sub && <small> · {r.sub}</small>}{r.snippet && <p>…{r.snippet}…</p>}</div>
            </li>
          ))}
          {q && !results.length && <li className="empty">No matches</li>}
        </ul>
      </div>
    </div>
  );
}
