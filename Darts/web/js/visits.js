// Aufnahmen-Statistik je Spieler: wie oft welche Punktzahl (pro Aufnahme) geworfen wurde, je Monat.
// Gespeichert nur auf dem Gerät: localStorage „da.visits.<Spieler>“ = { "2026-12": { "180": 2, "60": 14 }, … , _last: { "180": Zeit } }
const key = (pid) => 'da.visits.' + pid;
const month = (t = Date.now()) => new Date(t).toISOString().slice(0, 7);

function read(pid) { try { return JSON.parse(localStorage.getItem(key(pid)) || '{}'); } catch (e) { return {}; } }
function write(pid, d) { try { localStorage.setItem(key(pid), JSON.stringify(d)); } catch (e) { /* voll */ } }

/** Eine Aufnahme zählen (nur gültige 0–180, ohne Überworfen). */
export function countVisit(pid, score, t = Date.now()) {
  if (!pid || score == null || score < 0 || score > 180) return;
  const d = read(pid);
  const m = month(t);
  d[m] = d[m] || {};
  d[m][score] = (d[m][score] || 0) + 1;
  d._last = d._last || {};
  d._last[score] = t;
  write(pid, d);
}

/** Einmalig: 180er aus dem bisherigen Spielverlauf übernehmen (andere Werte sind dort nicht genau gespeichert). */
export function backfill180(pid, history) {
  const d = read(pid);
  if (d._bf) return;
  for (const g of history) {
    const r = g.players.find((p) => p.id === pid);
    if (!r || !r.c180) continue;
    const m = month(g.date);
    d[m] = d[m] || {};
    d[m][180] = (d[m][180] || 0) + r.c180;
    d._last = d._last || {};
    d._last[180] = Math.max(d._last[180] || 0, g.date);
  }
  d._bf = 1;
  write(pid, d);
}

/** Auswertung: Zähler gesamt, aktueller Monat, Vormonat, höchste Aufnahme. */
export function visitStats(pid) {
  const d = read(pid);
  const total = {}, cur = {}, prev = {};
  const now = month();
  const pd = new Date(); pd.setDate(1); pd.setMonth(pd.getMonth() - 1);
  const pm = month(pd.getTime());
  for (const [m, v] of Object.entries(d)) {
    if (m.startsWith('_')) continue;
    for (const [s, n] of Object.entries(v)) {
      total[s] = (total[s] || 0) + n;
      if (m === now) cur[s] = (cur[s] || 0) + n;
      if (m === pm) prev[s] = (prev[s] || 0) + n;
    }
  }
  const scores = Object.keys(total).map(Number).sort((a, b) => b - a);
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const share = (o, min) => { const n = sum(o); return n ? Object.entries(o).filter(([s]) => +s >= min).reduce((a, [, v]) => a + v, 0) / n : null; };
  const bands = [[180, 180, '180'], [140, 179, '140–179'], [100, 139, '100–139'], [60, 99, '60–99'], [0, 59, 'unter 60']].map(([lo, hi, label]) => ({
    label, n: Object.entries(total).filter(([s]) => +s >= lo && +s <= hi).reduce((a, [, v]) => a + v, 0),
  }));
  return {
    total, count: sum(total), scores, best: scores[0] ?? null, last: d._last || {},
    top: Object.entries(total).sort((a, b) => b[1] - a[1] || b[0] - a[0]).slice(0, 6).map(([s, n]) => ({ s: +s, n })),
    bands, curN: sum(cur), prevN: sum(prev), cur100: share(cur, 100), prev100: share(prev, 100), cur60: share(cur, 60), prev60: share(prev, 60),
  };
}

/** Rückgängig: eine gezählte Aufnahme wieder abziehen. */
export function uncountVisit(pid, score, t) {
  const d = read(pid);
  const m = month(t);
  if (d[m] && d[m][score]) { d[m][score]--; if (!d[m][score]) delete d[m][score]; write(pid, d); }
}
