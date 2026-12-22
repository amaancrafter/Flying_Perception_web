import { useRef, useState } from 'react';
import { useStore, uid } from '../store.jsx';
import { IconPlus, IconTrash } from '../components/Icons.jsx';
import GhImage from './GhImage.jsx';

export default function ImageBlock({ block, setData }) {
  const { uploadImage } = useStore();
  const ref = useRef(); const [busy, setBusy] = useState(false); const [big, setBig] = useState(null);
  const items = block.data.items || [];
  const add = async (e) => {
    const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
    setBusy(true);
    try { for (const f of files) { const src = await uploadImage(f); setData((d) => { d.items.push({ id: uid('im'), src, caption: f.name.replace(/\.[^.]+$/, '') }); }); } }
    catch (err) { alert(err.message); }
    setBusy(false);
  };
  return (
    <div className="images">
      <div className="img-grid">
        {items.map((it) => (
          <figure key={it.id}>
            <button className="img-btn" onClick={() => setBig(it)}><GhImage src={it.src} alt={it.caption} /></button>
            <figcaption><input value={it.caption || ''} placeholder="Caption" onChange={(e) => setData((d) => { const x = d.items.find((k) => k.id === it.id); x.caption = e.target.value; })} />
              <button className="icon-btn danger sm" title="Remove" onClick={() => setData((d) => { d.items = d.items.filter((k) => k.id !== it.id); })}><IconTrash size={15} /></button></figcaption>
          </figure>
        ))}
        <button className="img-add" onClick={() => ref.current.click()} disabled={busy}><IconPlus />{busy ? 'Uploading…' : 'Add images'}</button>
      </div>
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={add} />
      {big && <div className="modal-bg" onClick={() => setBig(null)}><div className="lightbox"><GhImage src={big.src} alt={big.caption} /><p>{big.caption}</p></div></div>}
    </div>
  );
}
