// Wurf-Protokoll je Spieler (IndexedDB): Trefferpunkt (mm), getroffenes Feld, Ziel laut Spielsituation, Eingabeart.
// Grundlage der Wurfanalyse (Streuung, Tendenz, Entwicklung, Trainingstipps). Bleibt nur auf dem Gerät.
import { logWarn } from './log.js';

const DB = 'darts-arena-throws', STORE = 'throws';
let dbp = null;
function db() {
  if (!dbp) {
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => {
        const s = r.result.createObjectStore(STORE, { autoIncrement: true });
        s.createIndex('p', 'p');
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  return dbp;
}

let queue = [], timer = null;
/** Wurf merken (gesammelt geschrieben, damit das Spiel flüssig bleibt). */
export function logThrow(rec) {
  queue.push(rec);
  clearTimeout(timer);
  timer = setTimeout(flush, 800);
}
export async function flush() {
  if (!queue.length) return;
  const batch = queue; queue = [];
  try {
    const d = await db();
    await new Promise((res, rej) => { const t = d.transaction(STORE, 'readwrite'); const s = t.objectStore(STORE); batch.forEach((r) => s.add(r)); t.oncomplete = res; t.onerror = () => rej(t.error); });
  } catch (e) { logWarn('Wurfanalyse', `Speichern fehlgeschlagen: ${e.message || e}`); }
}

/** Alle Würfe eines Spielers seit `since` (ms). */
export async function throwsOf(pid, since = 0) {
  await flush();
  try {
    const d = await db();
    return await new Promise((res, rej) => {
      const out = [];
      const req = d.transaction(STORE).objectStore(STORE).index('p').openCursor(IDBKeyRange.only(pid));
      req.onsuccess = () => { const c = req.result; if (!c) return res(out); if (c.value.t >= since) out.push(c.value); c.continue(); };
      req.onerror = () => rej(req.error);
    });
  } catch (e) { return []; }
}

export async function clearThrows(pid) {
  const d = await db();
  await new Promise((res) => {
    const t = d.transaction(STORE, 'readwrite');
    const req = t.objectStore(STORE).index('p').openCursor(IDBKeyRange.only(pid));
    req.onsuccess = () => { const c = req.result; if (c) { c.delete(); c.continue(); } };
    t.oncomplete = res; t.onerror = res;
  });
}
