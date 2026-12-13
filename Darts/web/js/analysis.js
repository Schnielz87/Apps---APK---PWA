// Wurfanalyse: Streuung, Tendenz (Bias), Treffer-Quoten, Entwicklung über die Zeit und Trainingstipps.
// Koordinaten in mm, Scheibenmitte = 0/0, x nach rechts, y nach unten (wie board.js).
import { aimPoint } from './board.js';

const PRECISE = new Set(['board', 'camera']);
const hyp = Math.hypot;

/** Kalenderwoche (Montag) als Schlüssel. */
function weekKey(t) {
  const d = new Date(t);
  const day = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d.getTime();
}

export function analyze(throws) {
  const n = throws.length;
  const precise = throws.filter((r) => PRECISE.has(r.src)).length;
  // Abweichung vom Ziel (nur Würfe mit Ziel; ungenaue Danebenwürfe aus „Felder“ zählen nicht, die Lage ist dort unbekannt)
  const off = [];
  for (const r of throws) {
    if (r.as == null || r.x == null) continue;
    if (r.s === 0 && !PRECISE.has(r.src)) continue;
    const a = aimPoint({ seg: r.as, mult: r.am });
    off.push({ dx: r.x - a.x, dy: r.y - a.y, t: r.t, p: PRECISE.has(r.src) });
  }
  let bx = 0, by = 0;
  off.forEach((o) => { bx += o.dx; by += o.dy; });
  if (off.length) { bx /= off.length; by /= off.length; }
  const rms = off.length ? Math.sqrt(off.reduce((a, o) => a + o.dx * o.dx + o.dy * o.dy, 0) / off.length) : 0;
  const sd = off.length ? Math.sqrt(off.reduce((a, o) => a + (o.dx - bx) ** 2 + (o.dy - by) ** 2, 0) / off.length) : 0;

  // Treffer-Quoten nach Zielart
  const tri = { att: 0, hit: 0 }, dbl = { att: 0, hit: 0 }, sgl = { att: 0, hit: 0 };
  const perDouble = {};
  const t20 = { T20: 0, S20: 0, eins: 0, fuenf: 0, sonst: 0, n: 0 };
  for (const r of throws) {
    if (r.as == null) continue;
    const hit = r.s === r.as && r.m === r.am;
    if (r.am === 3) { tri.att++; if (hit) tri.hit++; }
    else if (r.am === 2) {
      dbl.att++; if (hit) dbl.hit++;
      const k = r.as === 25 ? 'Bull' : 'D' + r.as;
      perDouble[k] = perDouble[k] || { att: 0, hit: 0 };
      perDouble[k].att++; if (hit) perDouble[k].hit++;
    } else { sgl.att++; if (r.s === r.as) sgl.hit++; }
    if (r.as === 20 && r.am === 3) {
      t20.n++;
      if (r.s === 20) { if (r.m === 3) t20.T20++; else t20.S20++; }
      else if (r.s === 1) t20.eins++;
      else if (r.s === 5) t20.fuenf++;
      else t20.sonst++;
    }
  }
  // Verlauf je Woche (mind. 12 Würfe mit Ziel)
  const weeks = new Map();
  for (const o of off) { const k = weekKey(o.t); const w = weeks.get(k) || { s: 0, n: 0 }; w.s += o.dx * o.dx + o.dy * o.dy; w.n++; weeks.set(k, w); }
  const trend = [...weeks.entries()].filter(([, w]) => w.n >= 12).sort((a, b) => a[0] - b[0]).map(([k, w]) => ({ t: k, v: Math.sqrt(w.s / w.n), n: w.n }));
  const doubles = Object.entries(perDouble).filter(([, v]) => v.att >= 4).map(([k, v]) => ({ k, att: v.att, rate: v.hit / v.att })).sort((a, b) => a.rate - b.rate);
  return { n, precise, off, bias: { x: bx, y: by }, rms, sd, tri, dbl, sgl, t20, trend, doubles };
}

const pct = (a) => (a.att ? Math.round((a.hit / a.att) * 100) : null);

/** Trainingstipps aus der Analyse (aktueller Zeitraum a, Vergleichszeitraum prev). */
export function tips(a, prev) {
  const out = [];
  if (a.n < 30) {
    out.push({ icon: '📈', text: `Erst ${a.n} Darts erfasst – ab etwa 30 Darts wird die Analyse aussagekräftig. Am genauesten mit der Eingabe „Scheibe“ oder „Kamera“.` });
    return out;
  }
  const bx = a.bias.x, by = a.bias.y;
  if (Math.abs(bx) >= 5) out.push({ icon: bx < 0 ? '⬅️' : '➡️', text: `Deine Darts landen im Schnitt ${Math.round(Math.abs(bx))} mm ${bx < 0 ? 'links' : 'rechts'} vom Ziel. Prüfe Stand und Ausrichtung: Fußspitze, Schulter und Ellbogen in einer Linie zur Scheibe, Arm beim Abwurf nicht seitlich wegdrehen.`, game: 'scoring' });
  if (Math.abs(by) >= 5) out.push({ icon: by < 0 ? '⬆️' : '⬇️', text: `Deine Darts landen im Schnitt ${Math.round(Math.abs(by))} mm ${by < 0 ? 'zu hoch' : 'zu tief'}. ${by < 0 ? 'Den Dart etwas früher loslassen bzw. weniger Kraft.' : 'Den Dart etwas später loslassen, Arm sauber durchstrecken (Follow-Through).'}`, game: 'scoring' });
  if (a.t20.n >= 15) {
    const l = a.t20.fuenf, r = a.t20.eins;
    if (l > r * 1.6 && l >= 4) out.push({ icon: '5️⃣', text: `Beim Zielen auf T20 rutschst du deutlich öfter in die 5 (links) als in die 1 – ${l}× gegenüber ${r}×. Wurfarm leicht nach rechts korrigieren oder Stand minimal nach links versetzen.`, game: 'scoring' });
    else if (r > l * 1.6 && r >= 4) out.push({ icon: '1️⃣', text: `Beim Zielen auf T20 landest du öfter in der 1 (rechts) als in der 5 – ${r}× gegenüber ${l}×. Wurfarm leicht nach links korrigieren.`, game: 'scoring' });
    const tr = pct(a.tri);
    if (tr != null && tr < 10) out.push({ icon: '🔥', text: `Triple-Quote ${tr} % – das Scoring hat das größte Potenzial. Trainiere „Scoring 99“ auf T20 (oder T19, wenn die 20 zu voll ist).`, game: 'scoring' });
  }
  const dq = pct(a.dbl);
  if (dq != null && a.dbl.att >= 15 && dq < 15) out.push({ icon: '🎯', text: `Doppelquote ${dq} % – beim Checken gehen die meisten Legs verloren. „Bob's 27“ zweimal pro Woche bringt messbar mehr Doppel.`, game: 'bobs27' });
  const weak = a.doubles.filter((d) => d.rate < 0.2).slice(0, 3);
  if (weak.length) out.push({ icon: '🧩', text: `Schwächste Doppel: ${weak.map((d) => `${d.k} (${Math.round(d.rate * 100)} %)`).join(', ')}. Gezielt im „Doppel-Training“ üben oder beim Checken auf Lieblingsdoppel stellen (D16, D20, D8).`, game: 'doubles' });
  if (a.sd > 38) out.push({ icon: '🌀', text: `Deine Würfe streuen noch stark (±${Math.round(a.sd)} mm um den eigenen Mittelpunkt). Ein gleichbleibender Wurfablauf hilft: gleicher Griff, gleicher Stand, gleicher Rhythmus. „Around the Clock“ zum Einwerfen.`, game: 'atc' });
  if (prev && prev.off.length >= 30 && a.off.length >= 30) {
    const d = ((prev.rms - a.rms) / prev.rms) * 100;
    if (d >= 5) out.push({ icon: '🏅', text: `Stark! Du triffst ${Math.round(d)} % näher am Ziel als im Zeitraum davor (Ø ${Math.round(a.rms)} statt ${Math.round(prev.rms)} mm Abweichung).` });
    else if (d <= -5) out.push({ icon: '⚠️', text: `Etwas ungenauer als zuvor (Ø ${Math.round(a.rms)} statt ${Math.round(prev.rms)} mm Abweichung). Kurze, regelmäßige Einheiten helfen mehr als lange.`, game: 'atc' });
  }
  if (!out.length) out.push({ icon: '✅', text: 'Keine klare Schwäche erkennbar – sehr ausgeglichen! Weiter so und Doppel regelmäßig trainieren.' });
  return out;
}

/** Board mit allen Trefferpunkten (SVG-Text). */
export function scatterSvg(boardSvgFn, throws, max = 600) {
  const pts = throws.filter((r) => r.x != null).slice(-max);
  const dots = pts.map((r) => `<circle cx="${r.x.toFixed(1)}" cy="${r.y.toFixed(1)}" r="${PRECISE.has(r.src) ? 3.4 : 2.6}" class="sdot ${PRECISE.has(r.src) ? 'p' : 'a'}"/>`).join('');
  return boardSvgFn({ numbers: true }).replace('<g class="marks"></g>', `<g class="marks">${dots}</g>`);
}

/** Gruppierung relativ zum Ziel: Fadenkreuz, alle Abweichungen, Mittelpunkt und Streukreis. */
export function groupingSvg(a) {
  const R = 60; // Darstellung ±60 mm
  const k = 100 / R;
  const dots = a.off.slice(-400).map((o) => `<circle cx="${(o.dx * k).toFixed(1)}" cy="${(o.dy * k).toFixed(1)}" r="1.8" class="gdot ${o.p ? 'p' : 'a'}"/>`).join('');
  const bx = a.bias.x * k, by = a.bias.y * k, sr = Math.min(110, a.sd * k);
  return `<svg viewBox="-128 -116 256 232" class="group">
    <circle r="100" class="gring"/><circle r="66.7" class="gring"/><circle r="33.3" class="gring"/>
    <line x1="-105" x2="105" y1="0" y2="0" class="gaxis"/><line y1="-105" y2="105" x1="0" x2="0" class="gaxis"/>
    <text x="0" y="-102" class="glab">oben</text><text x="0" y="108" class="glab">unten</text><text x="-108" y="3" class="glab" text-anchor="end">links</text><text x="108" y="3" class="glab" text-anchor="start">rechts</text>
    <text x="35" y="-3" class="glab">20 mm</text><text x="68" y="-3" class="glab">40</text>
    ${dots}
    <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${sr.toFixed(1)}" class="gsd"/>
    <circle cx="0" cy="0" r="3.2" class="gaim"/>
    <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="4" class="gmean"/>
  </svg>`;
}
