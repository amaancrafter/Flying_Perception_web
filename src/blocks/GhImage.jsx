import { useEffect, useState } from 'react';
import { useStore } from '../store.jsx';
export default function GhImage({ src, alt = '', ...rest }) {
  const { resolveImage } = useStore();
  const [url, setUrl] = useState(src && !src.startsWith('gh:') ? src : '');
  const [err, setErr] = useState('');
  useEffect(() => { let live = true; resolveImage(src).then((u) => live && setUrl(u)).catch((e) => live && setErr(e.message)); return () => { live = false; }; }, [src, resolveImage]);
  if (err) return <div className="img-err">Image could not load: {err}</div>;
  if (!url) return <div className="img-wait">Loading image…</div>;
  return <img src={url} alt={alt} {...rest} />;
}
