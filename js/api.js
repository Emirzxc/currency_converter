// ===== API layer: only talks to the network, knows nothing about the UI =====
// Free Currency Exchange Rates API (fawazahmed0): 200+ currencies, one file per date, no key needed.
const CDN = d => `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/usd.json`;
const FALLBACK = d => `https://${d}.currency-api.pages.dev/v1/currencies/usd.json`; // used if the CDN fails
const CACHE_KEY = 'convertly_rates_v2';
const CACHE_TTL = 60 * 60 * 1000; // reuse cached rates for 1 hour
const dayCache = new Map();        // date -> rates object (memory cache for the chart)

// Download one day of rates (base USD). date = 'latest' or 'YYYY-MM-DD'
async function fetchDay(date) {
  if (dayCache.has(date)) return dayCache.get(date);
  let json;
  for (const url of [CDN(date), FALLBACK(date)]) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      json = await res.json();
      if (json && json.usd) break;
    } catch (e) { json = null; }
  }
  if (!json || !json.usd) throw new Error('No data for ' + date);
  const rates = {};
  for (const k in json.usd) rates[k.toUpperCase()] = json.usd[k];
  const out = { rates, date: json.date };
  dayCache.set(date, out);
  return out;
}

// Current rates (with 1-hour cache in localStorage)
async function fetchRates(force = false) {
  if (!force) {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY));
      if (c && Date.now() - c.savedAt < CACHE_TTL) return c.data;
    } catch (e) { /* ignore broken cache */ }
  }
  const data = await fetchDay('latest');
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data })); } catch (e) {}
  return data;
}

// Cross-rate through USD: amount / rate(from) * rate(to)
function convert(amount, from, to, rates) {
  if (!rates[from] || !rates[to]) throw new Error('Rate not available for ' + from + ' or ' + to);
  return amount / rates[from] * rates[to];
}

// ---- History for the chart ----
const RANGES = { '1W': { days: 7, step: 1 }, '1M': { days: 30, step: 2 }, '1Y': { days: 365, step: 15 }, '5Y': { days: 1825, step: 60 } };
const iso = d => d.toISOString().slice(0, 10);

async function fetchHistory(from, to, range) {
  const { days, step } = RANGES[range];
  const dates = [];
  for (let i = days; i > 0; i -= step) dates.push(iso(new Date(Date.now() - i * 864e5)));
  dates.push('latest'); // the newest point always comes from "latest"
  // Missing days are skipped (allSettled), so one bad file does not break the chart
  const results = await Promise.allSettled(dates.map(fetchDay));
  const points = [];
  results.forEach(r => {
    if (r.status !== 'fulfilled') return;
    const { rates, date } = r.value;
    if (rates[from] && rates[to]) points.push({ date, rate: convert(1, from, to, rates) });
  });
  return points;
}
if (typeof module !== 'undefined') module.exports = { convert };
