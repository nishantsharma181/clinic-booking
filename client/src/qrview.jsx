import { qrMatrix, verifyUrl } from './qr.js';

export function QrCode({ a, size = 200 }) {
  const m = qrMatrix(verifyUrl(a));
  const n = m.length + 8; // charo taraf safed jagah zaroori hai
  return (
    <svg className="qr" width={size} height={size} viewBox={`0 0 ${n} ${n}`} role="img" aria-label="Booking QR code" shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#fff" />
      <path fill="#000" d={m.flatMap((row, r) => row.map((on, c) => (on ? `M${c + 4} ${r + 4}h1v1h-1z` : ''))).join('')} />
    </svg>
  );
}
