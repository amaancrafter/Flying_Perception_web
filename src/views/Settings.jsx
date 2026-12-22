import { useRef, useState } from 'react';
import { useStore } from '../store.jsx';
import { GitHubStore } from '../github.js';
import { IconX } from '../components/Icons.jsx';

export default function Settings({ onClose }) {
  const { settings, setSettings, ws, update, replaceWorkspace, status } = useStore();
  const [f, setF] = useState(settings);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const connect = async () => {
    setBusy(true); setMsg('');
    try {
      await new GitHubStore(f).check();
      setSettings({ ...f, mode: 'github' });
      setMsg('Connected. Loading your data…');
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };
  const useLocal = () => { setSettings({ ...f, mode: 'local' }); setMsg('Using this browser only.'); };
  const disconnect = () => { setSettings({ ...f, token: '', mode: 'github' }); setF({ ...f, token: '' }); setMsg('Token removed from this browser.'); };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(ws, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `flight-plan-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  };
  const importJSON = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data.sections || !data.stages) throw new Error('This file is not a Flight Plan workspace.');
      if (!confirm('Replace everything in the workspace with this file?')) return;
      replaceWorkspace(data); setMsg('Imported. Saving…');
    } catch (err) { setMsg(err.message); }
    e.target.value = '';
  };

  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-label="Settings">
        <div className="modal-head"><h2>Settings</h2><button className="icon-btn" onClick={onClose} aria-label="Close"><IconX /></button></div>

        <h3>Private data repo</h3>
        <p className="muted">Your notes are saved as <code>{f.path}</code> in this repo. The token stays in this browser only.</p>
        <div className="grid2">
          <label>Owner<input value={f.owner} onChange={set('owner')} /></label>
          <label>Repo<input value={f.repo} onChange={set('repo')} /></label>
          <label>Branch<input value={f.branch} onChange={set('branch')} /></label>
          <label>File<input value={f.path} onChange={set('path')} /></label>
        </div>
        <label>Fine-grained token<input type="password" value={f.token} onChange={set('token')} placeholder="github_pat_…" autoComplete="off" /></label>
        <details className="help"><summary>How to make the token</summary>
          <ol>
            <li>GitHub → Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> → Generate new token.</li>
            <li>Repository access: <b>Only select repositories</b> → pick <code>{f.repo || 'your data repo'}</code> only.</li>
            <li>Permissions → Repository → <b>Contents: Read and write</b>. Nothing else.</li>
            <li>Set an expiry, generate, and paste it here.</li>
          </ol>
        </details>
        <div className="row">
          <button className="btn primary" disabled={busy || !f.token} onClick={connect}>{busy ? 'Checking…' : 'Connect and test'}</button>
          <button className="btn" onClick={useLocal}>Use this browser only</button>
          {settings.token && <button className="btn ghost" onClick={disconnect}>Remove token</button>}
        </div>
        {msg && <p className="note">{msg}</p>}
        <p className="muted small">Status: {status.msg || status.state}</p>

        <h3>Workspace</h3>
        <div className="grid2">
          <label>Title<input value={ws.title || ''} onChange={(e) => update((w) => { w.title = e.target.value; })} /></label>
          <label>Subtitle<input value={ws.subtitle || ''} onChange={(e) => update((w) => { w.subtitle = e.target.value; })} /></label>
        </div>
        <div className="row">
          <button className="btn" onClick={() => fileRef.current.click()}>Import JSON file</button>
          <button className="btn" onClick={exportJSON}>Download backup</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importJSON} />
        </div>
      </div>
    </div>
  );
}
