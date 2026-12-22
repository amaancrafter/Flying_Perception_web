import { useEffect, useState } from 'react';
import { useStore } from './store.jsx';
import Home from './views/Home.jsx';
import MapView from './views/MapView.jsx';
import SectionPage from './views/SectionPage.jsx';
import PapersLibrary from './views/PapersLibrary.jsx';
import Settings from './views/Settings.jsx';
import SearchPalette from './views/SearchPalette.jsx';
import { IconPlane, IconMap, IconBook, IconSearch, IconGear } from './components/Icons.jsx';

function useRoute() {
  const get = () => (window.location.hash.replace(/^#/, '') || '/');
  const [r, setR] = useState(get);
  useEffect(() => { const h = () => { setR(get()); }; window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  return r;
}
export const go = (path) => { window.location.hash = path; };

function StatusPill() {
  const { status, saveNow } = useStore();
  const label = { idle: '…', loading: 'Loading', saved: 'Saved', saving: 'Saving', dirty: 'Unsaved', local: 'Local only', offline: 'Not connected', error: 'Error', conflict: 'Conflict', empty: 'Empty repo' }[status.state] || status.state;
  return (
    <button className={`pill pill-${status.state}`} title={status.msg} onClick={() => saveNow()}>
      <span className="dot" />{label}
    </button>
  );
}

function Banner({ openSettings }) {
  const { status, settings, remoteEmpty, load, saveNow } = useStore();
  if (status.state === 'offline' && settings.mode === 'github') return (
    <div className="banner">Not connected to your private data repo yet, so changes stay in this browser. <button className="link" onClick={openSettings}>Connect</button></div>
  );
  if (remoteEmpty) return (
    <div className="banner">Your data repo has no <code>{settings.path}</code> yet. <button className="link" onClick={openSettings}>Import your starter file</button> or <button className="link" onClick={() => saveNow({ message: 'Create workspace' })}>save this workspace there</button>.</div>
  );
  if (status.state === 'conflict') return (
    <div className="banner warn">{status.msg}. <button className="link" onClick={load}>Load the GitHub version</button> (lose local edits) or <button className="link" onClick={() => saveNow({ force: true })}>overwrite it with mine</button>.</div>
  );
  if (status.state === 'error') return (<div className="banner warn">{status.msg} <button className="link" onClick={openSettings}>Settings</button></div>);
  return null;
}

export default function App() {
  const route = useRoute();
  const { ws } = useStore();
  const [showSettings, setShowSettings] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    const h = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setShowSearch(true); } };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); setShowSearch(false); }, [route]);

  let page;
  if (route.startsWith('/s/')) page = <SectionPage id={decodeURIComponent(route.slice(3))} />;
  else if (route === '/map') page = <MapView />;
  else if (route === '/papers') page = <PapersLibrary />;
  else page = <Home />;
  const dark = route === '/' || route === '/map';

  return (
    <div className={dark ? 'app dark' : 'app light'}>
      <header className="topbar">
        <a className="brand" href="#/"><IconPlane size={20} /><span>{ws.title || 'Flight Plan'}</span><em>{ws.subtitle}</em></a>
        <nav>
          <a className={route === '/' ? 'on' : ''} href="#/"><IconPlane />Flight path</a>
          <a className={route === '/map' ? 'on' : ''} href="#/map"><IconMap />Map</a>
          <a className={route === '/papers' ? 'on' : ''} href="#/papers"><IconBook />Papers</a>
          <button onClick={() => setShowSearch(true)}><IconSearch />Search <kbd>⌘K</kbd></button>
        </nav>
        <div className="tb-right"><StatusPill /><button className="icon-btn" title="Settings" onClick={() => setShowSettings(true)}><IconGear /></button></div>
      </header>
      <Banner openSettings={() => setShowSettings(true)} />
      <main>{page}</main>
      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      {showSearch && <SearchPalette onClose={() => setShowSearch(false)} />}
    </div>
  );
}
