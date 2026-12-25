const API_BASE = '/api/v1/olympiad';

let accessToken = null;
let onRetryCallback = null;

export const setAccessToken = (token) => { accessToken = token; };
export const getAccessToken = () => accessToken;
export const setRetryObserver = (fn) => { onRetryCallback = fn; };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function tryRefresh() {
  const res = await fetch(`${API_BASE}/auth/refresh`, { method: 'POST', credentials: 'include' });
  if (!res.ok) { accessToken = null; return false; }
  const data = await res.json();
  accessToken = data.accessToken;
  return true;
}

export async function apiRequest(pathUrl, { method = 'GET', body, headers = {}, retries = 4, raw = false } = {}) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const reqHeaders = { ...headers };
    if (accessToken) reqHeaders.Authorization = `Bearer ${accessToken}`;
    if (body && !(body instanceof FormData)) reqHeaders['Content-Type'] = 'application/json';

    const res = await fetch(`${API_BASE}${pathUrl}`, {
      method,
      credentials: 'include',
      headers: reqHeaders,
      body: body && !(body instanceof FormData) ? JSON.stringify(body) : body,
    });

    if (res.status === 401 && pathUrl !== '/auth/login' && pathUrl !== '/auth/refresh') {
      const ok = await tryRefresh();
      if (ok) continue;
    }

    if ((res.status === 429 || res.status === 503) && attempt < retries) {
      const waitSec = Math.min(Number(res.headers.get('Retry-After')) || attempt * 3, 15);
      onRetryCallback?.({ active: true, attempt, maxAttempts: retries, waitSec });
      await sleep(waitSec * 1000);
      continue;
    }

    onRetryCallback?.({ active: false });

    if (raw) {
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      return res;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.message || data.error || `HTTP_${res.status}`);
      err.status = res.status;
      err.payload = data;
      throw err;
    }
    return data;
  }
  onRetryCallback?.({ active: false });
  throw new Error('Server is temporarily busy. Please try again shortly.');
}