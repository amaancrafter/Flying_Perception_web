import { useState } from 'react';
import { uid } from '../store.jsx';
import { IconPlus, IconTrash, IconLink } from '../components/Icons.jsx';

const FIELDS = [['title', 'Title'], ['authors', 'Authors'], ['year', 'Year'], ['venue', 'Venue'], ['url', 'Link (DOI or URL)'], ['key', 'Citation key']];

export function PaperForm({ p, onSave, onCancel }) {
  const [f, setF] = useState({ tags: [], ...p, tagsText: (p.tags || []).join(', ') });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="pform">
      <div className="grid2">{FIELDS.map(([k, l]) => <label key={k} className={k === 'title' ? 'span2' : ''}>{l}<input value={f[k] || ''} onChange={set(k)} /></label>)}</div>
      <label>Summary<textarea rows={4} value={f.summary || ''} onChange={set('summary')} /></label>
      <label>Key finding or number we use<textarea rows={2} value={f.finding || ''} onChange={set('finding')} /></label>
      <label>How we use it<textarea rows={2} value={f.use || ''} onChange={set('use')} /></label>
      <label>Tags (comma separated)<input value={f.tagsText} onChange={set('tagsText')} /></label>
      <div className="row"><button className="btn primary" onClick={() => { const { tagsText, ...rest } = f; onSave({ ...rest, tags: tagsText.split(',').map((s) => s.trim()).filter(Boolean) }); }}>Save paper</button><button className="btn" onClick={onCancel}>Cancel</button></div>
    </div>
  );
}

export function PaperCard({ p, onEdit, onDelete, where }) {
  const [open, setOpen] = useState(false);
  const href = p.url ? (p.url.startsWith('10.') ? `https://doi.org/${p.url}` : p.url) : null;
  return (
    <article className="paper">
      <div className="paper-top" onClick={() => setOpen(!open)}>
        <div>
          <h4>{p.title}</h4>
          <p className="muted small">{[p.authors, p.year, p.venue].filter(Boolean).join(' · ')}{where ? ` · in ${where}` : ''}</p>
          {p.finding && <p className="finding">{p.finding}</p>}
          {(p.tags || []).length > 0 && <div className="tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>}
        </div>
        <span className="chev">{open ? '−' : '+'}</span>
      </div>
      {open && (
        <div className="paper-body">
          {p.summary && <p>{p.summary}</p>}
          {p.use && <p><b>How we use it:</b> {p.use}</p>}
          {p.key && <p className="muted small">Key: <code>{p.key}</code></p>}
          <div className="row">
            {href && <a className="btn sm" href={href} target="_blank" rel="noreferrer"><IconLink size={15} />Open paper</a>}
            {onEdit && <button className="btn sm" onClick={onEdit}>Edit</button>}
            {onDelete && <button className="btn sm ghost danger" onClick={onDelete}><IconTrash size={15} />Remove</button>}
          </div>
        </div>
      )}
    </article>
  );
}

export default function PapersBlock({ block, setData }) {
  const [editing, setEditing] = useState(null);
  const [q, setQ] = useState('');
  const items = block.data.items || [];
  const shown = items.filter((p) => !q || `${p.title} ${p.authors} ${p.year} ${p.summary} ${(p.tags || []).join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  const save = (p) => { setData((d) => { const i = d.items.findIndex((k) => k.id === p.id); if (i >= 0) d.items[i] = p; else d.items.push(p); }); setEditing(null); };
  return (
    <div className="papers">
      <div className="row">
        <input className="search-in" placeholder={`Filter ${items.length} papers…`} value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn sm" onClick={() => setEditing({ id: uid('p') })}><IconPlus size={15} />Add paper</button>
      </div>
      {editing && !items.find((k) => k.id === editing.id) && <PaperForm p={editing} onSave={save} onCancel={() => setEditing(null)} />}
      {shown.map((p) => editing?.id === p.id
        ? <PaperForm key={p.id} p={p} onSave={save} onCancel={() => setEditing(null)} />
        : <PaperCard key={p.id} p={p} onEdit={() => setEditing(p)} onDelete={() => confirm(`Remove “${p.title}” from this list?`) && setData((d) => { d.items = d.items.filter((k) => k.id !== p.id); })} />)}
      {!items.length && !editing && <p className="muted small">No papers yet.</p>}
    </div>
  );
}
