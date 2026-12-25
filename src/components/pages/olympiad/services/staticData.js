const DATA_BASE = '/olympiad-data';
const memCache = new Map();

async function fetchStaticJson(relPath, { bypassCache = false, timeoutMs = 10000 } = {}) {
  const url = `${DATA_BASE}/${relPath}`;
  if (!bypassCache && memCache.has(url)) return memCache.get(url);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: bypassCache ? 'no-cache' : 'force-cache',
    });
    if (!res.ok) throw new Error(`HTTP_${res.status}`);
    const data = await res.json();
    memCache.set(url, data);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const getManifest = () => fetchStaticJson('manifest.json', { bypassCache: true });
export const getYearOverview = (year, opts) => fetchStaticJson(`y${year}/overview.json`, opts);
export const getWinners = (year, version) => fetchStaticJson(`y${year}/winners-v${version}.json`);

export function getLeaderboardPage({ year, roundNumber, dataVersion, scope, code, page = 1 }) {
  const prefix =
    scope === 'national' ? `national-p${page}.json`
    : scope === 'center' ? `center-${encodeURIComponent(code)}-p${page}.json`
    : `region-${encodeURIComponent(code)}-p${page}.json`;
  return fetchStaticJson(`y${year}/r${roundNumber}/v${dataVersion}/${prefix}`);
}