import { useEffect, useRef, useState } from 'react';
import { useStore, sectionProgress, newBlock, newSection } from '../store.jsx';
import { go } from '../App.jsx';
import { BLOCK_ICONS, IconPlus, IconTrash, IconUp, IconDown } from '../components/Icons.jsx';
import NotesBlock from '../blocks/NotesBlock.jsx';
import BoardBlock from '../blocks/BoardBlock.jsx';
import TodoBlock from '../blocks/TodoBlock.jsx';
import PapersBlock from '../blocks/PapersBlock.jsx';
import ImageBlock from '../blocks/ImageBlock.jsx';

const BLOCKS = { notes: NotesBlock, board: BoardBlock, todo: TodoBlock, papers: PapersBlock, image: ImageBlock };
const LABELS = { notes: 'Notes page', board: 'Canvas board', todo: 'To-do board', papers: 'Papers list', image: 'Images' };

export function Sidebar({ current }) {
  const { ws } = useStore();
  const Item = ({ id, depth }) => {
    const s = ws.sections[id]; if (!s) return null;
    const p = sectionProgress(ws, id);
    return (
      <>
        <a href={`#/s/${id}`} className={`sb-item d${depth} ${current === id ? 'on' : ''} st-${s.status}`}>
          <span className="sb-dot" /><span className="sb-t">{s.title}</span>{p.pct !== null && <small>{p.pct}%</small>}
        </a>
        {(s.children || []).map((c) => <Item key={c} id={c} depth={depth + 1} />)}
      </>
    );
  };
  return (
    <aside className="sidebar">
      <p className="sb-head">Roadmap</p>
      {ws.stages.map((id, i) => <div key={id} className="sb-group"><span className="sb-num">{i + 1}</span><div><Item id={id} depth={0} /></div></div>)}
      <a className="sb-item papers" href="#/papers">All papers →</a>
    </aside>
  );
}

function AddMenu({ onAdd, label = 'Add' }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="addmenu">
      <button className="btn ghost" onClick={() => setOpen(!open)} aria-expanded={open}><IconPlus />{label}</button>
      {open && (
        <div className="addmenu-pop" onMouseLeave={() => setOpen(false)}>
          {Object.keys(LABELS).map((t) => { const I = BLOCK_ICONS[t]; return <button key={t} onClick={() => { onAdd(t); setOpen(false); }}><I />{LABELS[t]}</button>; })}
        </div>
      )}
    </div>
  );
}

function AutoText({ value, onChange, placeholder, className }) {
  const ref = useRef();
  useEffect(() => { const el = ref.current; if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } }, [value]);
  return <textarea ref={ref} className={className} rows={2} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export default function SectionPage({ id: raw }) {
  const [id, q] = raw.split('?');
  const focusBlk = new URLSearchParams(q || '').get('b');
  const { ws, update } = useStore();
  const s = ws.sections[id];

  useEffect(() => {
    if (!focusBlk) return;
    const t = setTimeout(() => { const el = document.getElementById(focusBlk); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); } }, 120);
    return () => clearTimeout(t);
  }, [focusBlk, id]);

  if (!s) return <div className="page"><Sidebar /><div className="content"><h1>Not found</h1><p><a href="#/">Back to the flight path</a></p></div></div>;

  const mut = (fn) => update((w) => fn(w.sections[id], w));
  const crumbs = []; let c = s; while (c) { crumbs.unshift(c); c = c.parent ? ws.sections[c.parent] : null; }
  const isStage = !s.parent;
  const stageIdx = ws.stages.indexOf(id);
  const prog = sectionProgress(ws, id);

  const addSub = () => { const t = prompt('Name of the new sub-section'); if (!t) return; update((w) => { const n = newSection(t, id); w.sections[n.id] = n; w.sections[id].children.push(n.id); }); };
  const del = () => {
    if (!confirm(`Delete “${s.title}” and everything inside it? This cannot be undone (except from GitHub history).`)) return;
    update((w) => {
      const rm = (sid) => { const x = w.sections[sid]; if (!x) return; (x.children || []).forEach(rm); delete w.sections[sid]; };
      if (s.parent) w.sections[s.parent].children = w.sections[s.parent].children.filter((k) => k !== id);
      else w.stages = w.stages.filter((k) => k !== id);
      rm(id);
    });
    go(s.parent ? `/s/${s.parent}` : '/');
  };
  const moveStage = (dir) => update((w) => { const i = w.stages.indexOf(id), j = i + dir; if (j < 0 || j >= w.stages.length) return; [w.stages[i], w.stages[j]] = [w.stages[j], w.stages[i]]; });
  const moveBlock = (bi, dir) => mut((x) => { const j = bi + dir; if (j < 0 || j >= x.blocks.length) return; [x.blocks[bi], x.blocks[j]] = [x.blocks[j], x.blocks[bi]]; });

  return (
    <div className="page">
      <Sidebar current={id} />
      <div className="content">
        <nav className="crumbs"><a href="#/">Flight path</a>{crumbs.map((k) => <span key={k.id}> / <a href={`#/s/${k.id}`}>{k.title}</a></span>)}</nav>
        <div className="sec-head">
          <p className="eyebrow">{isStage ? `Stage ${stageIdx + 1}` : 'Sub-section'}{prog.pct !== null ? ` · ${prog.done}/${prog.total} tasks done` : ''}</p>
          <input className="title-in" value={s.title} onChange={(e) => mut((x) => { x.title = e.target.value; })} aria-label="Section title" />
          <div className="meta-row">
            <label>Status
              <select value={s.status} onChange={(e) => mut((x) => { x.status = e.target.value; })}>
                <option value="todo">Not started</option><option value="active">In progress</option><option value="done">Done</option>
              </select>
            </label>
            <label>Target<input value={s.target || ''} placeholder="e.g. May 2027" onChange={(e) => mut((x) => { x.target = e.target.value; })} /></label>
            {isStage && <span className="btn-group"><button className="icon-btn" title="Move stage earlier" onClick={() => moveStage(-1)}><IconUp /></button><button className="icon-btn" title="Move stage later" onClick={() => moveStage(1)}><IconDown /></button></span>}
            <button className="icon-btn danger" title="Delete section" onClick={del}><IconTrash /></button>
          </div>
          {prog.pct !== null && <div className="bar big"><i style={{ width: `${prog.pct}%` }} /></div>}
        </div>

        <section className="overview">
          <h3>Overview</h3>
          <AutoText className="ov-in" value={s.overview || ''} placeholder="What is this part of the PhD about? Why does it matter, what is the output?" onChange={(v) => mut((x) => { x.overview = v; })} />
        </section>

        <section className="subs">
          <div className="subs-head"><h3>Sub-sections</h3><button className="btn ghost sm" onClick={addSub}><IconPlus />Add sub-section</button></div>
          {(s.children || []).length ? (
            <div className="sub-grid">
              {s.children.map((cid) => { const k = ws.sections[cid]; if (!k) return null; const p = sectionProgress(ws, cid); return (
                <a key={cid} href={`#/s/${cid}`} className={`sub-card st-${k.status}`}>
                  <b>{k.title}</b><p>{(k.overview || '').slice(0, 110)}{(k.overview || '').length > 110 ? '…' : ''}</p>
                  {p.pct !== null && <div className="bar"><i style={{ width: `${p.pct}%` }} /></div>}
                </a>); })}
            </div>
          ) : <p className="muted small">None yet.</p>}
        </section>

        {(s.blocks || []).map((b, bi) => {
          const B = BLOCKS[b.type]; const I = BLOCK_ICONS[b.type];
          return (
            <section key={b.id} id={b.id} className={`block blk-${b.type} ${b.collapsed ? 'collapsed' : ''}`}>
              <div className="blk-head">
                <I /><input value={b.title} onChange={(e) => mut((x) => { x.blocks[bi].title = e.target.value; })} aria-label="Block title" />
                <span className="blk-tools">
                  <button className="icon-btn" title={b.collapsed ? 'Expand' : 'Collapse'} onClick={() => mut((x) => { x.blocks[bi].collapsed = !b.collapsed; })}>{b.collapsed ? <IconDown /> : <IconUp />}</button>
                  <button className="icon-btn" title="Move up" onClick={() => moveBlock(bi, -1)}>↑</button>
                  <button className="icon-btn" title="Move down" onClick={() => moveBlock(bi, 1)}>↓</button>
                  <button className="icon-btn danger" title="Delete block" onClick={() => confirm(`Delete the “${b.title}” block?`) && mut((x) => { x.blocks.splice(bi, 1); })}><IconTrash /></button>
                </span>
              </div>
              {!b.collapsed && <B block={b} setData={(fn) => mut((x) => { fn(x.blocks[bi].data); })} />}
            </section>
          );
        })}
        <div className="add-row"><AddMenu label="Add a block" onAdd={(t) => mut((x) => { x.blocks.push(newBlock(t)); })} /></div>
      </div>
    </div>
  );
}
