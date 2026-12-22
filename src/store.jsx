import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { GitHubStore } from './github.js';
import { defaultWorkspace } from './defaultWorkspace.js';

const Ctx = createContext(null);
const SETTINGS_KEY = 'fp.settings.v1';
const CACHE_KEY = 'fp.workspace.cache.v1';

export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;

const defaultSettings = {
  mode: 'github', owner: 'amaancrafter', repo: 'Flying_Perception_database', branch: 'main', path: 'workspace.json', token: ''
};

function readJSON(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function writeJSON(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; }
}

export function StoreProvider({ children }) {
  const [settings, setSettingsState] = useState(() => ({ ...defaultSettings, ...readJSON(SETTINGS_KEY, {}) }));
  const [ws, setWs] = useState(() => readJSON(CACHE_KEY, null) || defaultWorkspace());
  const [status, setStatus] = useState({ state: 'idle', msg: '' });
  const [remoteEmpty, setRemoteEmpty] = useState(false);
  const shaRef = useRef(null);
  const wsRef = useRef(ws);
  const timer = useRef(null);
  const dirty = useRef(false);
  const imgCache = useRef(new Map());

  const store = useMemo(() => (settings.mode === 'github' && settings.token
    ? new GitHubStore(settings) : null), [settings]);

  const setSettings = useCallback((s) => {
    const next = { ...settings, ...s };
    writeJSON(SETTINGS_KEY, next);
    setSettingsState(next);
  }, [settings]);

  const load = useCallback(async () => {
    setRemoteEmpty(false);
    if (!store) {
      setStatus({ state: settings.mode === 'local' ? 'local' : 'offline', msg: settings.mode === 'local' ? 'Saved in this browser' : 'Not connected' });
      return;
    }
    setStatus({ state: 'loading', msg: 'Loading from GitHub…' });
    try {
      const { data, sha } = await store.loadJSON();
      shaRef.current = sha;
      if (!data) { setRemoteEmpty(true); setStatus({ state: 'empty', msg: 'Data repo is empty' }); return; }
      wsRef.current = data; setWs(data); writeJSON(CACHE_KEY, data); dirty.current = false;
      setStatus({ state: 'saved', msg: 'Synced with GitHub' });
    } catch (e) {
      setStatus({ state: 'error', msg: e.message });
    }
  }, [store, settings.mode]);

  useEffect(() => { load(); }, [load]);

  const saveNow = useCallback(async (opts = {}) => {
    clearTimeout(timer.current);
    const data = wsRef.current;
    writeJSON(CACHE_KEY, data);
    if (!store) { dirty.current = false; setStatus({ state: settings.mode === 'local' ? 'local' : 'offline', msg: settings.mode === 'local' ? 'Saved in this browser' : 'Not connected: changes kept in this browser only' }); return; }
    setStatus({ state: 'saving', msg: 'Saving…' });
    try {
      if (opts.force) shaRef.current = await store.getSha(store.path);
      shaRef.current = await store.saveJSON(data, shaRef.current, opts.message || 'Update workspace');
      dirty.current = false; setRemoteEmpty(false);
      setStatus({ state: 'saved', msg: 'Saved to GitHub' });
    } catch (e) {
      if (e.conflict) setStatus({ state: 'conflict', msg: 'The file changed on GitHub since you loaded it' });
      else setStatus({ state: 'error', msg: e.message });
    }
  }, [store, settings.mode]);

  const update = useCallback((fn) => {
    const next = structuredClone(wsRef.current);
    fn(next);
    next.updatedAt = new Date().toISOString();
    wsRef.current = next; setWs(next);
    writeJSON(CACHE_KEY, next);
    dirty.current = true;
    setStatus({ state: 'dirty', msg: 'Unsaved changes' });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => saveNow(), 4000);
  }, [saveNow]);

  const replaceWorkspace = useCallback((data) => {
    wsRef.current = data; setWs(data); writeJSON(CACHE_KEY, data); dirty.current = true;
    saveNow({ message: 'Import workspace' });
  }, [saveNow]);

  useEffect(() => {
    const h = (e) => { if (dirty.current) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, []);

  const uploadImage = useCallback(async (file) => {
    const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    if (!store) return dataUrl;
    const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const p = `images/${uid('img')}.${ext}`;
    await store.uploadFile(p, dataUrl.split(',')[1], `Add image ${file.name}`);
    imgCache.current.set(p, dataUrl);
    return `gh:${p}`;
  }, [store]);

  const resolveImage = useCallback(async (src) => {
    if (!src || !src.startsWith('gh:')) return src;
    const p = src.slice(3);
    if (imgCache.current.has(p)) return imgCache.current.get(p);
    if (!store) return '';
    const blob = await store.fetchBlob(p);
    const url = URL.createObjectURL(blob);
    imgCache.current.set(p, url);
    return url;
  }, [store]);

  const value = { ws, update, status, settings, setSettings, saveNow, load, store, remoteEmpty, replaceWorkspace, uploadImage, resolveImage };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

// ---------- helpers ----------
export function sectionProgress(ws, id) {
  let total = 0, done = 0;
  const walk = (sid) => {
    const s = ws.sections[sid]; if (!s) return;
    for (const b of s.blocks || []) if (b.type === 'todo') for (const c of b.data.cards || []) { total++; if (c.col === 'done') done++; }
    for (const c of s.children || []) walk(c);
  };
  walk(id);
  return { total, done, pct: total ? Math.round((done / total) * 100) : null };
}

export function newBlock(type) {
  const base = { id: uid('blk'), type, title: '', collapsed: false };
  const titles = { notes: 'Notes', board: 'Board', todo: 'To-do', papers: 'Papers', image: 'Images' };
  base.title = titles[type];
  if (type === 'notes') base.data = { doc: null };
  if (type === 'board') base.data = { nodes: [], edges: [] };
  if (type === 'todo') base.data = { cards: [] };
  if (type === 'papers') base.data = { items: [] };
  if (type === 'image') base.data = { items: [] };
  return base;
}

export function newSection(title, parent = null) {
  return { id: uid('sec'), title, parent, children: [], status: 'todo', target: '', overview: '', blocks: [newBlock('notes'), newBlock('todo')] };
}
