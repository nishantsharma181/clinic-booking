import { useEffect, useState } from 'react';
import { api } from './api.js';

// Badi photo ko chhota karke bhejte hain (database aur internet dono bachte hain)
function shrink(file) {
  return new Promise((ok, bad) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1100 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      ok(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => bad(new Error('This file is not a photo.'));
    img.src = URL.createObjectURL(file);
  });
}

export function RxUpload({ user }) {
  const [items, setItems] = useState([]);
  const [note, setNote] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => api('/rx/mine').then(setItems).catch(() => {});
  useEffect(() => { if (user) load(); }, [user]);
  async function send(e) {
    e.preventDefault();
    const form = e.target;
    const file = form.elements.photo.files[0];
    if (!file) return;
    setBusy(true);
    try {
      const data = await api('/rx', { method: 'POST', body: { image: await shrink(file), note: text } });
      setNote({ type: 'success', text: data.message });
      setText('');
      form.reset();
      load();
    } catch (err) { setNote({ type: 'error', text: err.message }); }
    setBusy(false);
  }
  return (
    <div className="card stack gap med" id="rx">
      <h3>Upload prescription</h3>
      <p>For medicines that need a prescription. The pharmacy checks it and replies.</p>
      {user ? (
        <form className="stack" onSubmit={send}>
          <input type="file" name="photo" accept="image/*" aria-label="Prescription photo" required />
          <input aria-label="Note" placeholder="Note (optional)" maxLength={200} value={text} onChange={e => setText(e.target.value)} />
          <button className="btn" disabled={busy}>{busy ? 'Sending...' : 'Send prescription'}</button>
        </form>
      ) : <a className="btn" href="#login">Login to upload</a>}
      {note && <p className={`note ${note.type}`} role="status">{note.text}</p>}
      {items.map(r => (
        <p key={r._id}><span className={`badge ${r.status === 'approved' ? 'confirmed' : r.status === 'rejected' ? 'cancelled' : 'pending'}`}>{r.status}</span> {r.createdAt.slice(0, 10)} {r.reply && `· ${r.reply}`}</p>
      ))}
    </div>
  );
}
