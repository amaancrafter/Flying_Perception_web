import { useEffect, useMemo, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { useStore, sectionProgress } from '../store.jsx';
import { go } from '../App.jsx';
import Plane from '../components/Plane.jsx';

export default function MapView() {
  const { ws } = useStore();
  const stages = ws.stages.map((id) => ws.sections[id]).filter(Boolean);
  const nodes = useMemo(() => stages.map((s, i) => ({ s, x: 180 + i * 250, y: 360 + Math.sin(i * 0.95) * 170 })), [stages]);
  const W = 180 + Math.max(1, stages.length) * 250 + 120, H = 760;
  const startIdx = Math.max(0, stages.findIndex((s) => s.status === 'active'));
  const [plane, setPlane] = useState(() => ({ x: (nodes[startIdx]?.x || 0) - 62, y: (nodes[startIdx]?.y || 0) + 20, a: 0 }));
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [hover, setHover] = useState(null);
  const svgRef = useRef(); const drag = useRef(null); const flying = useRef(false);

  useEffect(() => {
    const el = svgRef.current; if (!el) return;
    const fit = () => { const r = el.getBoundingClientRect(); const k = Math.max(Math.min(r.width / W, r.height / H, 1.1), Math.min(r.height / H, 1.1) * 0.85); const fitsW = W * k <= r.width; setView({ k, x: fitsW ? (r.width - W * k) / 2 : 30, y: (r.height - H * k) / 2 }); };
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, [W]);

  const onWheel = (e) => {
    e.preventDefault();
    const r = svgRef.current.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    setView((v) => { const k = Math.min(3, Math.max(0.3, v.k * (e.deltaY < 0 ? 1.12 : 0.89))); return { k, x: mx - (mx - v.x) * (k / v.k), y: my - (my - v.y) * (k / v.k) }; });
  };
  useEffect(() => { const el = svgRef.current; el.addEventListener('wheel', onWheel, { passive: false }); return () => el.removeEventListener('wheel', onWheel); }, []);

  const flyTo = (n) => {
    if (flying.current) return; flying.current = true;
    const from = { ...plane }, to = { x: n.x - 62, y: n.y + 20 };
    const a = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
    const lift = Math.min(160, Math.hypot(to.x - from.x, to.y - from.y) * 0.35);
    animate(0, 1, { duration: 1.1, ease: [0.45, 0, 0.2, 1], onUpdate: (t) => {
      const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t - Math.sin(Math.PI * t) * lift;
      const dy = (to.y - from.y) - Math.cos(Math.PI * t) * Math.PI * lift, dx = to.x - from.x || 0.001;
      setPlane({ x, y, a: Math.abs(dx) < 1 && Math.abs(to.y - from.y) < 1 ? a : Math.atan2(dy, dx) * 180 / Math.PI });
    }, onComplete: () => { flying.current = false; go(`/s/${n.s.id}`); } });
  };

  const route = nodes.map((n, i) => (i ? `S ${n.x - 125} ${n.y + (i % 2 ? -60 : 60)}, ${n.x} ${n.y}` : `M ${n.x} ${n.y}`)).join(' ');

  return (
    <div className="map-wrap">
      <div className="map-help">Drag to pan · scroll to zoom · click a stage to fly there</div>
      <svg ref={svgRef} className="map-svg"
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, v: view }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (!drag.current) return; const d = drag.current; setView({ ...d.v, x: d.v.x + e.clientX - d.x, y: d.v.y + e.clientY - d.y }); }}
        onPointerUp={() => { drag.current = null; }}>
        <defs>
          <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(160,190,230,0.08)" /></pattern>
          <radialGradient id="glow"><stop offset="0" stopColor="#F4A261" stopOpacity="0.5" /><stop offset="1" stopColor="#F4A261" stopOpacity="0" /></radialGradient>
        </defs>
        <g transform={`translate(${view.x},${view.y}) scale(${view.k})`}>
          <rect x={-2000} y={-2000} width={W + 4000} height={H + 4000} fill="url(#grid)" />
          {[200, 420, 640].map((r, i) => <circle key={i} cx={W - 120} cy={120} r={r / 6} className="compass-ring" />)}
          <text x={W - 120} y={76} className="compass-n" textAnchor="middle">N</text>
          <path d={route} className="map-route" />
          {nodes.map((n, i) => {
            const p = sectionProgress(ws, n.s.id);
            const C = 2 * Math.PI * 30;
            return (
              <g key={n.s.id} className={`map-node st-${n.s.status}`} transform={`translate(${n.x},${n.y})`}
                onClick={(e) => { e.stopPropagation(); flyTo(n); }} onPointerDown={(e) => e.stopPropagation()}
                onMouseEnter={() => setHover(n.s.id)} onMouseLeave={() => setHover(null)} tabIndex={0} role="button" aria-label={n.s.title}
                onKeyDown={(e) => e.key === 'Enter' && flyTo(n)}>
                {hover === n.s.id && <circle r="70" fill="url(#glow)" />}
                <circle r="30" className="mn-bg" />
                {p.pct > 0 && <circle r="30" className="mn-ring" strokeDasharray={`${C * (p.pct || 0) / 100} ${C}`} transform="rotate(-90)" />}
                <text y="7" textAnchor="middle" className="mn-num">{i + 1}</text>
                <text y="62" textAnchor="middle" className="mn-title">{n.s.title}</text>
                <text y="84" textAnchor="middle" className="mn-sub">{p.pct !== null ? `${p.done}/${p.total} tasks` : n.s.target || ''}</text>
                {(n.s.children || []).map((cid, j, arr) => {
                  const ang = (-90 + (j - (arr.length - 1) / 2) * 34) * Math.PI / 180;
                  const c = ws.sections[cid]; if (!c) return null;
                  return (
                    <g key={cid} transform={`translate(${Math.cos(ang) * 58},${Math.sin(ang) * 58})`} className="sat" onClick={(e) => { e.stopPropagation(); go(`/s/${cid}`); }}>
                      <circle r="8" /><title>{c.title}</title>
                    </g>
                  );
                })}
              </g>
            );
          })}
          <g transform={`translate(${plane.x},${plane.y}) rotate(${plane.a})`} className="plane"><Plane size={40} /></g>
        </g>
      </svg>
      <div className="map-legend"><span className="lg todo" />Not started<span className="lg active" />In progress<span className="lg done" />Done<span className="lg sat" />Sub-section</div>
    </div>
  );
}
