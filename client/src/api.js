// Deploy par VITE_API_URL me backend ka URL do; local me Vite proxy kaam karta hai
const BASE = import.meta.env.VITE_API_URL || '';

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  }).catch(() => { throw new Error('Could not reach the server.'); });

  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    localStorage.clear();
    window.location.hash = 'login';
    window.location.reload();
  }
  if (!res.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}
