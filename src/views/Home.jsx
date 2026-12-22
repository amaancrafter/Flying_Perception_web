import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore, sectionProgress, newSection } from '../store.jsx';
import { go } from '../App.jsx';
import Plane from '../components/Plane.jsx';
import { IconPlus } from '../components/Icons.jsx';

const GAP = 360, TOP = 260;

export default function Home() {
  const { ws, update } = useStore();
  const wrap = useRef(); const pathRef = useRef();
  const [w, setW] = useState(1200);
  const [prog, setProg] = useState(0);
  const [pose, setPose] = useState({ x: 0, y: 0, a: 90 });
  const stages = ws.stages.map((id) => ws.sections[id]).filter(Boolean);
  const H = TOP + stages.length * GAP + 160;

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(wrap.current); return () => ro.disconnect();
  }, []);

  const pts = useMemo(() => stages.map((_, i) => ({ x: w * (i % 2 ? 0.66 : 0.34), y: TOP + i * GAP })), [stages.length, w]);
  const d = useMemo(() => {
    if (!pts.length) return '';
    let s = `M ${w / 2} 40 C ${w / 2} 140, ${pts[0].x} ${pts[0].y - 140}, ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      s += ` C ${a.x} ${a.y + GAP * 0.55}, ${b.x} ${b.y - GAP * 0.55}, ${b.x} ${b.y}`;
    }
    const last = pts[pts.length - 1];
    s += ` C ${last.x} ${last.y + 120}, ${w / 2} ${last.y + 60}, ${w / 2} ${last.y + 140}`;
    return s;
  }, [pts, w]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = wrap.current, p = pathRef.current; if (!el || !p) return;
        const r = el.getBoundingClientRect();
        const t = Math.min(1, Math.max(0, (window.innerHeight * 0.55 - r.top) / r.height));
        const L = p.getTotalLength();
        const pt = p.getPointAtLength(t * L), pt2 = p.getPointAtLength(Math.min(L, t * L + 2));
        setProg(t);
        setPose({ x: pt.x, y: pt.y, a: Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI });
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [d]);

  const L = pathRef.current?.getTotalLength() || 1;
  const reached = (i) => pose.y >= pts[i].y - 4;
  const totals = stages.reduce((acc, s) => { const p = sectionProgress(ws, s.id); acc.t += p.total; acc.d += p.done; return acc; }, { t: 0, d: 0 });
  const doneStages = stages.filter((s) => s.status === 'done').length;
  const active = stages.find((s) => s.status === 'active');

  const addStage = () => {
    const t = prompt('Name of the new stage'); if (!t) return;
    update((x) => { const s = newSection(t); s.blocks = []; x.sections[s.id] = s; x.stages.push(s.id); });
  };

  return (
    <div className="home">
      <section className="hero">
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>PhD flight plan · Vertex Lab</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>{ws.subtitle || 'Perception of flying in VR'}</motion.h1>
        <motion.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          {ws.goal || 'A common methodology to evaluate flying in VR: a flying system, a questionnaire, and its evaluation.'}
        </motion.p>
        <div className="hero-stats">
          <div><b>{doneStages}/{stages.length}</b><span>stages landed</span></div>
          <div><b>{totals.d}/{totals.t}</b><span>tasks done</span></div>
          <div><b>{active ? active.title : '–'}</b><span>current leg</span></div>
        </div>
        <p className="scroll-hint">Scroll to fly the route ↓</p>
      </section>

      <div className="flight" ref={wrap} style={{ height: H }}>
        <svg className="flight-svg" width={w} height={H} aria-hidden="true">
          <defs>
            <linearGradient id="trail" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F4A261" /><stop offset="1" stopColor="#E76F51" /></linearGradient>
          </defs>
          <path d={d} className="route" />
          <path ref={pathRef} d={d} className="route-flown" style={{ strokeDasharray: L, strokeDashoffset: L * (1 - prog) }} />
          {pts.map((p, i) => (
            <g key={i} transform={`translate(${p.x},${p.y})`} className={`wp ${reached(i) ? 'lit' : ''} st-${stages[i].status}`}>
              <circle r="22" className="wp-halo" /><circle r="11" className="wp-core" />
              <text y="5" textAnchor="middle">{i + 1}</text>
            </g>
          ))}
          <g transform={`translate(${pose.x},${pose.y}) rotate(${pose.a})`} className="plane"><Plane size={46} /></g>
        </svg>
        {stages.map((s, i) => {
          const p = sectionProgress(ws, s.id);
          const left = i % 2 === 0;
          return (
            <motion.article key={s.id} className={`stage-card ${left ? 'right-of' : 'left-of'} st-${s.status}`}
              style={{ top: pts[i]?.y - 70, ...(left ? { left: pts[i]?.x + 52 } : { right: w - pts[i]?.x + 52 }) }}
              initial={{ opacity: 0, x: left ? 30 : -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: false, amount: 0.4 }} transition={{ duration: 0.45 }}
              onClick={() => go(`/s/${s.id}`)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && go(`/s/${s.id}`)}>
              <p className="eyebrow">Stage {i + 1}{s.target ? ` · ${s.target}` : ''} · {({ todo: 'Not started', active: 'In progress', done: 'Done' })[s.status]}</p>
              <h2>{s.title}</h2>
              {s.overview && <p className="ov">{s.overview.length > 160 ? s.overview.slice(0, 160) + '…' : s.overview}</p>}
              <div className="card-foot">
                {p.pct !== null ? <><div className="bar"><i style={{ width: `${p.pct}%` }} /></div><span>{p.done}/{p.total} tasks</span></> : <span>No tasks yet</span>}
                {s.children?.length > 0 && <span className="chips">{s.children.length} sub-sections</span>}
              </div>
            </motion.article>
          );
        })}
        <button className="btn ghost add-stage" style={{ top: H - 90 }} onClick={addStage}><IconPlus />Add a stage</button>
      </div>
    </div>
  );
}
