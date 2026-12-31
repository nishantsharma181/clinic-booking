import { useState } from 'react';

// public/photos/gallery1.jpg ... gallery6.jpg
const captions = ['Our building', 'Reception', 'Consultation room', 'Waiting area', 'Pharmacy counter', 'Our team'];

export function Photos({ limit = captions.length }) {
  const [missing, setMissing] = useState({});
  const [big, setBig] = useState(0);
  return (
    <>
      <div className="gallery">
        {captions.slice(0, limit).map((text, i) => (
          <button type="button" className="shot" key={text} disabled={missing[i]} onClick={() => setBig(i + 1)}>
            {missing[i] ? <small>gallery{i + 1}.jpg</small> : <img src={`/photos/gallery${i + 1}.jpg`} alt={text} loading="lazy" onError={() => setMissing(m => ({ ...m, [i]: true }))} />}
            <span>{text}</span>
          </button>
        ))}
      </div>
      {big > 0 && (
        <div className="popup lightbox" role="dialog" aria-label={captions[big - 1]} onClick={() => setBig(0)}>
          <figure><img src={`/photos/gallery${big}.jpg`} alt={captions[big - 1]} /><figcaption>{captions[big - 1]}</figcaption><button type="button" className="btn">Close</button></figure>
        </div>
      )}
    </>
  );
}

export default function Gallery() {
  return (
    <section className="wrap">
      <h2>Photo Gallery</h2>
      <Photos />
    </section>
  );
}
