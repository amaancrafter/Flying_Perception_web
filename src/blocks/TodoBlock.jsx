import { useState } from 'react';
import { uid } from '../store.jsx';
import { IconPlus, IconTrash } from '../components/Icons.jsx';

const COLS = [{ id: 'todo', t: 'To do' }, { id: 'doing', t: 'Doing' }, { id: 'done', t: 'Done' }];

function Card({ c, setData, dragging, setDragging }) {
  const [open, setOpen] = useState(false);
  const edit = (fn) => setData((d) => { const x = d.cards.find((k) => k.id === c.id); if (x) fn(x); });
  return (
    <div className={`tcard ${c.col === 'done' ? 'is-done' : ''} ${dragging === c.id ? 'drag' : ''}`} draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', c.id); setDragging(c.id); }} onDragEnd={() => setDragging(null)}>
      <div className="tc-row">
        <input type="checkbox" checked={c.col === 'done'} aria-label="Done" onChange={(e) => edit((x) => { x.col = e.target.checked ? 'done' : 'todo'; })} />
        <textarea rows={1} autoFocus={!c.text} value={c.text} onChange={(e) => edit((x) => { x.text = e.target.value; })} placeholder="Task" />
      </div>
      <div className="tc-meta">
        <input type="text" value={c.due || ''} placeholder="due" onChange={(e) => edit((x) => { x.due = e.target.value; })} aria-label="Due" />
        {c.who !== undefined || open ? <input type="text" value={c.who || ''} placeholder="who" onChange={(e) => edit((x) => { x.who = e.target.value; })} aria-label="Who" /> : null}
        <button className="link small" onClick={() => setOpen(!open)}>{open ? 'less' : c.notes ? 'notes •' : 'notes'}</button>
        <button className="icon-btn danger sm" title="Delete task" onClick={() => setData((d) => { d.cards = d.cards.filter((k) => k.id !== c.id); })}><IconTrash size={15} /></button>
      </div>
      {open && <textarea className="tc-notes" rows={3} value={c.notes || ''} placeholder="Details, links, decisions…" onChange={(e) => edit((x) => { x.notes = e.target.value; })} />}
    </div>
  );
}

export default function TodoBlock({ block, setData }) {
  const [dragging, setDragging] = useState(null);
  const [over, setOver] = useState(null);
  const cards = block.data.cards || [];
  const add = (col) => setData((d) => { d.cards.push({ id: uid('t'), text: '', col }); });
  const drop = (col, e) => {
    e.preventDefault(); setOver(null);
    const id = e.dataTransfer.getData('text/plain');
    setData((d) => { const i = d.cards.findIndex((k) => k.id === id); if (i < 0) return; const [c] = d.cards.splice(i, 1); c.col = col; d.cards.push(c); });
  };
  const done = cards.filter((c) => c.col === 'done').length;
  return (
    <div className="todo">
      <p className="muted small">{done}/{cards.length} done · drag cards between columns</p>
      <div className="kanban">
        {COLS.map((col) => (
          <div key={col.id} className={`kcol k-${col.id} ${over === col.id ? 'over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(col.id); }} onDragLeave={() => setOver(null)} onDrop={(e) => drop(col.id, e)}>
            <div className="kcol-head"><b>{col.t}</b><span>{cards.filter((c) => c.col === col.id).length}</span></div>
            {cards.filter((c) => c.col === col.id).map((c) => <Card key={c.id} c={c} setData={setData} dragging={dragging} setDragging={setDragging} />)}
            <button className="btn ghost sm addcard" onClick={() => add(col.id)}><IconPlus size={15} />Add task</button>
          </div>
        ))}
      </div>
    </div>
  );
}
