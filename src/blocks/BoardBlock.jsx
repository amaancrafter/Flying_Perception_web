import { useCallback, useEffect, useRef, useState } from 'react';
import { ReactFlow, Background, Controls, MiniMap, Handle, Position, NodeResizer, applyNodeChanges, applyEdgeChanges, addEdge, MarkerType, ConnectionMode, useReactFlow, ReactFlowProvider } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { uid } from '../store.jsx';
import { IconSticky, IconBox, IconText, IconImage } from '../components/Icons.jsx';
import GhImage from './GhImage.jsx';
import { useStore } from '../store.jsx';

const COLORS = ['#FFE28A', '#FFC9A8', '#C7E8C1', '#BFDDF7', '#E3CCF5', '#F3F1EA'];
const sides = (
  <>
    <Handle type="source" position={Position.Top} id="t" /><Handle type="source" position={Position.Right} id="r" />
    <Handle type="source" position={Position.Bottom} id="b" /><Handle type="source" position={Position.Left} id="l" />
  </>
);

function EditableText({ id, data, className }) {
  const { updateNodeData } = useReactFlow();
  return <textarea className={`nodrag ${className}`} autoFocus={!data.text} value={data.text || ''} placeholder="Type…" onChange={(e) => updateNodeData(id, { text: e.target.value })} />;
}
function Sticky({ id, data, selected }) {
  return (
    <div className="n-sticky" style={{ background: data.color || COLORS[0] }}>
      <NodeResizer isVisible={selected} minWidth={120} minHeight={90} />
      {sides}<EditableText id={id} data={data} />
    </div>
  );
}
function Box({ id, data, selected }) {
  return (
    <div className="n-box" style={{ borderColor: data.color && data.color !== COLORS[5] ? data.color : '#14213D' }}>
      <NodeResizer isVisible={selected} minWidth={120} minHeight={50} />
      {sides}<EditableText id={id} data={data} />
    </div>
  );
}
function Label({ id, data, selected }) {
  return (<div className="n-label"><NodeResizer isVisible={selected} minWidth={80} minHeight={30} />{sides}<EditableText id={id} data={data} /></div>);
}
function Pic({ data, selected }) {
  return (<div className="n-pic"><NodeResizer isVisible={selected} minWidth={80} minHeight={60} keepAspectRatio />{sides}<GhImage src={data.src} alt={data.alt || ''} draggable={false} /></div>);
}
const nodeTypes = { sticky: Sticky, box: Box, label: Label, pic: Pic };
const edgeDefaults = { type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed, color: '#14213D' }, style: { stroke: '#14213D', strokeWidth: 1.6 } };

function Board({ block, setData }) {
  const { uploadImage } = useStore();
  const [nodes, setNodes] = useState(block.data.nodes || []);
  const [edges, setEdges] = useState(() => (block.data.edges || []).map((e) => ({ ...edgeDefaults, ...e })));
  const [full, setFull] = useState(false);
  const rf = useReactFlow(); const wrap = useRef(); const fileRef = useRef();
  const sd = useRef(setData); sd.current = setData;
  const t = useRef(); const first = useRef(true);
  const lastSaved = useRef(JSON.stringify([(block.data.nodes || []).map(({ id, type, position, data, width, height, style }) => ({ id, type, position, data, ...(width ? { width } : {}), ...(height ? { height } : {}), ...(style ? { style } : {}) })), (block.data.edges || []).map(({ id, source, target, sourceHandle, targetHandle, label }) => ({ id, source, target, sourceHandle, targetHandle, ...(label ? { label } : {}) }))]));

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    clearTimeout(t.current);
    t.current = setTimeout(() => {
      const n2 = nodes.map(({ id, type, position, data, width, height, style }) => ({ id, type, position, data, ...(width ? { width } : {}), ...(height ? { height } : {}), ...(style ? { style } : {}) }));
      const e2 = edges.map(({ id, source, target, sourceHandle, targetHandle, label }) => ({ id, source, target, sourceHandle, targetHandle, ...(label ? { label } : {}) }));
      const key = JSON.stringify([n2, e2]);
      if (key === lastSaved.current) return;
      lastSaved.current = key;
      sd.current((d) => { d.nodes = n2; d.edges = e2; });
    }, 500);
  }, [nodes, edges]);
  useEffect(() => () => clearTimeout(t.current), []);

  const onNodesChange = useCallback((ch) => setNodes((n) => applyNodeChanges(ch, n)), []);
  const onEdgesChange = useCallback((ch) => setEdges((e) => applyEdgeChanges(ch, e)), []);
  const onConnect = useCallback((c) => setEdges((e) => addEdge({ ...c, id: uid('e') }, e)), []);

  const centre = () => { const r = wrap.current.getBoundingClientRect(); return rf.screenToFlowPosition({ x: r.left + r.width / 2 - 80 + Math.random() * 60, y: r.top + r.height / 2 - 50 + Math.random() * 60 }); };
  const add = (type, extra = {}) => {
    const size = { sticky: [180, 140], box: [200, 70], label: [180, 40], pic: [240, 180] }[type];
    setNodes((n) => [...n.map((x) => ({ ...x, selected: false })), { id: uid('n'), type, position: centre(), data: { text: '', color: type === 'sticky' ? COLORS[0] : undefined, ...extra }, width: size[0], height: size[1], selected: true }]);
  };
  const addPic = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { add('pic', { src: await uploadImage(f), alt: f.name }); } catch (err) { alert(err.message); } };
  const sel = nodes.filter((n) => n.selected);
  const recolor = (c) => setNodes((n) => n.map((x) => (x.selected ? { ...x, data: { ...x.data, color: c } } : x)));
  const removeSel = () => { const ids = new Set(sel.map((s) => s.id)); setNodes((n) => n.filter((x) => !ids.has(x.id))); setEdges((e) => e.filter((x) => !ids.has(x.source) && !ids.has(x.target) && !x.selected)); };

  return (
    <div className={`board ${full ? 'full' : ''}`} ref={wrap}>
      <div className="board-bar">
        <button onClick={() => add('sticky')}><IconSticky />Sticky</button>
        <button onClick={() => add('box')}><IconBox />Box</button>
        <button onClick={() => add('label')}><IconText />Text</button>
        <button onClick={() => fileRef.current.click()}><IconImage />Image</button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={addPic} />
        {sel.length > 0 && <span className="swatches">{COLORS.map((c) => <button key={c} className="sw" style={{ background: c }} aria-label={`Colour ${c}`} onClick={() => recolor(c)} />)}<button onClick={removeSel}>Delete</button></span>}
        <span className="grow" />
        <span className="hint">Drag from a dot to draw an arrow · Delete key removes</span>
        <button onClick={() => setFull(!full)}>{full ? 'Exit full screen' : 'Full screen'}</button>
      </div>
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect}
        defaultEdgeOptions={edgeDefaults} connectionMode={ConnectionMode.Loose} fitView={nodes.length > 0} fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
        deleteKeyCode={['Backspace', 'Delete']} proOptions={{ hideAttribution: true }} minZoom={0.2}>
        <Background gap={22} size={1.2} color="#cfd5df" />
        <Controls showInteractive={false} />
        {nodes.length > 6 && <MiniMap pannable zoomable nodeColor={(n) => n.data?.color || '#14213D'} />}
      </ReactFlow>
      {!nodes.length && <div className="board-empty">Empty board. Add a sticky note, a box or some text above.</div>}
    </div>
  );
}
export default function BoardBlock(props) { return <ReactFlowProvider><Board {...props} /></ReactFlowProvider>; }
