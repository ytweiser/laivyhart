// Builds the weekly netz zmanim sheet for shul and the data for laivyhart.com/hanetz/week.
//
// The netz is the Ramat Shlomo calculator's main netz (the earliest spot within 1 km of the neighborhood),
// worked out exactly the way the calculator page does it: the calculator's own spots and skylines, the same
// sun engine, and the same weather forecast (Open-Meteo at 31.8125, 35.2225, 810 m), read at the minute of
// sunrise. The forecast is fetched when this script runs. If any morning of the week is beyond the forecast,
// the script stops instead of falling back to standard air (pass --allow-standard to allow it).
//
// Usage: node build.mjs [--start YYYY-MM-DD] [--out DIR] [--allow-standard]
//   --start  the Sunday the sheet starts on (default: the coming Sunday, Israel time)
// Writes: DIR/zmanim_week_DD-DD.MM.YYYY.docx, hanetz/week/data/<start>.json, hanetz/week/current.json
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import { HDate, Sedra, HebrewCalendar, flags } from '@hebcal/core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const ALLOW_STD = args.includes('--allow-standard');
const TZ = 'Asia/Jerusalem';

/* ---- which lines, and how long before netz (minutes) ---- */
const CONFIG = JSON.parse(fs.readFileSync(path.join(HERE, 'config.json'), 'utf8'));

/* ---- the calculator's sun engine and schedule data, read from the live pages ---- */
const exploreHtml = fs.readFileSync(path.join(ROOT, 'hanetz/explore/index.html'), 'utf8');
const engineSrc = [...exploreHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('window.HanetzEngine'));
if (!engineSrc) throw new Error('Could not find the sun engine in hanetz/explore/index.html');
const sandbox = { window: {}, Math, Date, console };
vm.createContext(sandbox); vm.runInContext(engineSrc, sandbox);
const E = sandbox.window.HanetzEngine;
const calcHtml = fs.readFileSync(path.join(ROOT, 'hanetz/index.html'), 'utf8');
const NETZ = JSON.parse(calcHtml.match(/var NETZ = (\{.*?\});\n/)[1]);
const RS_START = Date.UTC(2026, 10, 19);

/* ---- the forecast, exactly as the calculator reads it ---- */
const FC_URL = 'https://api.open-meteo.com/v1/forecast?latitude=31.8125&longitude=35.2225&elevation=810&hourly=temperature_2m,surface_pressure&past_days=7&forecast_days=16&timeformat=unixtime&timezone=UTC';
let RS = null;
async function loadForecast() {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(FC_URL, { headers: { 'cache-control': 'no-cache' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json(); const h = j.hourly;
      if (!h || !h.time) throw new Error('bad shape');
      RS = { t: h.time, T: h.temperature_2m, P: h.surface_pressure, fetched: new Date().toISOString() };
      return;
    } catch (e) { if (i === 3) throw new Error('Could not get the weather forecast: ' + e.message); await new Promise(r => setTimeout(r, 5000 * (i + 1))); }
  }
}
function rsAirAt(ms) {
  const s = ms / 1000, t = RS.t;
  for (let k = 0; k < t.length - 1; k++) if (t[k] <= s && s <= t[k + 1]) {
    const a = RS.T[k], b = RS.T[k + 1], p = RS.P[k], q = RS.P[k + 1];
    if (a == null || b == null || p == null || q == null) return null;
    const f = (s - t[k]) / (t[k + 1] - t[k]);
    return [Math.round((a + f * (b - a)) * 10) / 10, Math.round((p + f * (q - p)) * 10) / 10];
  }
  return null;
}
const ymd = s => s.split('-').map(Number);
function rsIndex(s) {
  let [, mo, da] = ymd(s); if (mo === 2 && da === 29) da = 28;
  const yr = (mo > 11 || (mo === 11 && da >= 19)) ? 2026 : 2027;
  return Math.round((Date.UTC(yr, mo - 1, da) - RS_START) / 86400000);
}
function rsRise(set, s, P, T) {
  const n = rsIndex(s), d = ymd(s);
  const day = set.days[n], sp = set.spots[day[0]], h = day[1] / 1000;
  const o = { lat: sp[0], lon: sp[1], diskFraction: 1, horizon: 0, dipHeight: 0, pressure: P, tempC: T, refractionScale: 1, profile: null };
  const noon = Date.UTC(d[0], d[1] - 1, d[2], 12) - sp[1] / 15 * 3600000; let lo = noon - 8 * 3600000, hi = noon;
  for (let k = 0; k < 45; k++) { const m = (lo + hi) / 2; if (E.pointAltitude(m, o).app < h) lo = m; else hi = m; }
  return { ms: hi, g: sp[2], spot: [sp[0], sp[1]] };
}
function netzFor(s) {
  const r0 = rsRise(NETZ.main, s, 926, 12);
  const w = rsAirAt(r0.ms);
  if (!w) return { ...r0, air: null };
  const r = rsRise(NETZ.main, s, w[1] * Math.exp(-(r0.g - 810) / 8434), w[0]);
  return { ...r, air: w };
}

/* ---- dates, Hebrew dates, parsha ---- */
function addDays(s, n) { const [y, m, d] = ymd(s); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); }
function todayIL() { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
function comingSunday() { const t = todayIL(); const [y, m, d] = ymd(t); const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return addDays(t, ((7 - dow) % 7) || 7); }
const DAYS = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת קודש'];
function dayInfo(s) {
  const [y, m, d] = ymd(s), dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const hd = new HDate(new Date(y, m - 1, d));
  const evs = HebrewCalendar.getHolidaysOnDate(hd, true) || [];
  const chag = evs.some(e => e.getFlags() & flags.CHAG);
  const notes = [];
  evs.forEach(e => {
    const f = e.getFlags();
    if (f & flags.YOM_KIPPUR_KATAN) return;
    if (f & flags.ROSH_CHODESH) notes.push('ראש חודש');
    else if (/^חנוכה/.test(e.render('he-x-NoNikud'))) notes.push('חנוכה');
    else if (f & (flags.CHAG | flags.MINOR_HOLIDAY | flags.MAJOR_FAST | flags.MINOR_FAST | flags.CHOL_HAMOED | flags.SPECIAL_SHABBAT)) notes.push(e.render('he-x-NoNikud'));
  });
  let sub = String(d).padStart(2, '0') + '.' + String(m).padStart(2, '0') + '.' + y;
  if (dow === 6) { const sed = new Sedra(hd.getFullYear(), true).lookup(hd); if (sed && !sed.chag) sub += ' · ' + new Sedra(hd.getFullYear(), true).getString(hd, 'he-x-NoNikud'); }
  [...new Set(notes)].forEach(n => { sub += ' · ' + n; });
  return { dow, shabbos: dow === 6 || chag, title: DAYS[dow] + ' · ' + hd.renderGematriya(true), sub };
}
function hms(ms) {
  const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).forEach(x => { p[x.type] = x.value; });
  return String(+p.hour) + ':' + p.minute + ':' + p.second;
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---- build ---- */
const start = arg('--start', comingSunday());
if (new Date(start + 'T12:00:00Z').getUTCDay() !== 0) throw new Error(start + ' is not a Sunday');
const outDir = path.resolve(arg('--out', path.join(HERE, 'out')));
await loadForecast();
const days = [];
for (let i = 0; i < 8; i++) {
  const s = addDays(start, i), info = dayInfo(s), n = netzFor(s);
  if (!n.air && !ALLOW_STD) throw new Error('The forecast does not reach the morning of ' + s + '. Run this closer to the week, or pass --allow-standard.');
  const netzMs = Math.round(n.ms / 1000) * 1000;
  const lines = (info.shabbos ? CONFIG.shabbos : CONFIG.weekday);
  const rows = lines.map(([label, min]) => ({ label, min, ms: netzMs - Math.round(min * 60) * 1000, time: hms(netzMs - Math.round(min * 60) * 1000) }));
  rows.push({ label: CONFIG.netzLabel, min: 0, ms: netzMs, time: hms(netzMs) });
  days.push({ date: s, title: info.title, sub: info.sub, shabbos: info.shabbos, netzMs, spot: n.spot, air: n.air, rows });
}
const last = days[7].date, [, m0, d0] = ymd(start), [y1, m1, d1] = ymd(last);
const fileName = 'zmanim_week_' + String(d0).padStart(2, '0') + (m0 === m1 ? '' : '.' + String(m0).padStart(2, '0')) + '-' + String(d1).padStart(2, '0') + '.' + String(m1).padStart(2, '0') + '.' + y1 + '.docx';

const zip = await JSZip.loadAsync(fs.readFileSync(path.join(HERE, 'template.docx')));
let xml = await zip.file('word/document.xml').async('string');
days.forEach((d, i) => {
  const k = i + 1, put = (ph, v) => { xml = xml.split('{{' + ph + '}}').join(esc(v)); };
  put('T' + k, d.title); put('D' + k, d.sub);
  d.rows.forEach((r, j) => { put('L' + k + '_' + (j + 1), r.label); put('V' + k + '_' + (j + 1), r.time); });
});
const left = xml.match(/\{\{[A-Z]\d+(_\d+)?\}\}/g);
if (left) throw new Error('Template placeholders left over: ' + left.slice(0, 5).join(', '));
zip.file('word/document.xml', xml);
fs.mkdirSync(outDir, { recursive: true });
const docPath = path.join(outDir, fileName);
fs.writeFileSync(docPath, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
const filesDir = path.join(ROOT, 'hanetz/week/files'); fs.mkdirSync(filesDir, { recursive: true }); fs.copyFileSync(docPath, path.join(filesDir, fileName));

const data = { week: start, end: last, printedAt: new Date().toISOString(), forecastFetched: RS.fetched, source: 'Ramat Shlomo calculator, main netz (within 1 km of the neighborhood), with the forecast', file: fileName, days };
const dataDir = path.join(ROOT, 'hanetz/week/data');
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(path.join(dataDir, start + '.json'), JSON.stringify(data, null, 1) + '\n');
fs.writeFileSync(path.join(ROOT, 'hanetz/week/current.json'), JSON.stringify(data, null, 1) + '\n');
console.log('Sheet: ' + docPath);
days.forEach(d => console.log(d.date + '  ' + d.title + '  ' + d.sub + '  netz ' + hms(d.netzMs) + (d.air ? '  (' + d.air[0] + '°C, ' + d.air[1] + ' hPa)' : '  (standard air)')));
