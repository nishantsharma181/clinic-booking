// Chhota QR generator (byte mode, error correction L, version 1-5). Koi extra package nahi.
const SIZES = [[19, 7], [34, 10], [55, 15], [80, 20], [108, 26]]; // [data bytes, ecc bytes]
const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 255; i += 1) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

// Reed-Solomon error correction bytes
function ecc(data, n) {
  let gen = [1];
  for (let i = 0; i < n; i += 1) {
    const next = Array(gen.length + 1).fill(0);
    gen.forEach((g, j) => { next[j] ^= g; next[j + 1] ^= mul(g, EXP[i]); });
    gen = next;
  }
  const rem = Array(n).fill(0);
  for (const byte of data) {
    const factor = byte ^ rem.shift();
    rem.push(0);
    for (let j = 0; j < n; j += 1) rem[j] ^= mul(gen[j + 1], factor);
  }
  return rem;
}

export function qrMatrix(text) {
  const bytes = [...new TextEncoder().encode(text)];
  const version = SIZES.findIndex(([d]) => bytes.length <= d - 2) + 1;
  if (!version) throw new Error('Text too long for QR.');
  const [capacity, eccCount] = SIZES[version - 1];
  let bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map(b => b.toString(2).padStart(8, '0')).join('');
  bits += '0000'.slice(0, Math.min(4, capacity * 8 - bits.length));
  bits += '0'.repeat((8 - (bits.length % 8)) % 8);
  const data = bits.match(/.{8}/g).map(b => parseInt(b, 2));
  for (let i = 0; data.length < capacity; i += 1) data.push(i % 2 ? 0x11 : 0xec);
  const stream = [...data, ...ecc(data, eccCount)].map(b => b.toString(2).padStart(8, '0')).join('');

  const size = 17 + version * 4;
  const m = Array.from({ length: size }, () => Array(size).fill(null));
  const set = (r, c, v) => { if (r >= 0 && c >= 0 && r < size && c < size) m[r][c] = v ? 1 : 0; };
  for (const [top, left] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
    for (let r = -1; r <= 7; r += 1) for (let c = -1; c <= 7; c += 1) {
      const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
      set(top + r, left + c, ring !== 2 && ring <= 3);
    }
  }
  if (version > 1) {
    const at = size - 7;
    for (let r = -2; r <= 2; r += 1) for (let c = -2; c <= 2; c += 1) set(at + r, at + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  }
  for (let i = 8; i < size - 8; i += 1) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }

  // format info: ECC L, mask 0
  const format = '111011111000100';
  const a = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  const b = [...Array(7).keys()].map(i => [size - 1 - i, 8]).concat([...Array(8).keys()].map(i => [8, size - 8 + i]));
  for (let i = 0; i < 15; i += 1) { set(...a[i], format[i] === '1'); set(...b[i], format[i] === '1'); }
  set(size - 8, 8, true);

  let n = 0, up = true;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right -= 1;
    for (let i = 0; i < size; i += 1) {
      const r = up ? size - 1 - i : i;
      for (const c of [right, right - 1]) {
        if (m[r][c] !== null) continue;
        const bit = n < stream.length ? Number(stream[n]) : 0;
        n += 1;
        m[r][c] = bit ^ ((r + c) % 2 === 0 ? 1 : 0);
      }
    }
    up = !up;
  }
  return m;
}
export const verifyUrl = a => `${window.location.origin}/#verify/${a._id}`;
