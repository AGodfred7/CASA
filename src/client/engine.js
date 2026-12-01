/* =====================================================================
   CASA · dati, utilità e dataset dimostrativo (novembre 2026)
   Tutti gli importi sono in centesimi (interi). Dati fittizi.
   ===================================================================== */
const LS_KEY = 'casa-live-v3';
const DATA_V = 3;
const TZ = 'Europe/Rome';
function todayRome() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
let TODAY = todayRome();
function refreshToday() { TODAY = todayRome(); return TODAY; }
const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const MESI3 = ['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const GIORNI = ['lunedì','martedì','mercoledì','giovedì','venerdì','sabato','domenica'];
const GG3 = ['Lun','Mar','Mer','Gio','Ven','Sab','Dom'];
const pad = n => String(n).padStart(2, '0');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const pd = s => { const p = s.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); };
const fd = d => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
const addD = (s, n) => { const d = pd(s); d.setUTCDate(d.getUTCDate() + n); return fd(d); };
const addM = (s, n) => {
  const d = pd(s); const day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n);
  const dim = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, dim)); return fd(d);
};
const dow = s => (pd(s).getUTCDay() + 6) % 7;
const dIT = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
const monthOf = s => s.slice(0, 7);
const lastDay = m => fd(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)));
const monthLabel = m => cap(MESI[+m.slice(5, 7) - 1]) + ' ' + m.slice(0, 4);
const longDate = s => cap(GIORNI[dow(s)]) + ' ' + (+s.slice(8, 10)) + ' ' + MESI[+s.slice(5, 7) - 1];
const shortDate = s => GG3[dow(s)] + ' ' + (+s.slice(8, 10)) + ' ' + MESI3[+s.slice(5, 7) - 1];
const diffDays = (a, b) => Math.round((pd(a) - pd(b)) / 86400000);
const relDay = s => {
  const n = diffDays(s, TODAY);
  if (n === 0) return 'Oggi'; if (n === 1) return 'Domani'; if (n === -1) return 'Ieri';
  return n > 0 ? 'Tra ' + n + ' giorni' : (-n) + ' giorni fa';
};
const tmin = t => { const p = (t || '00:00').split(':'); return (+p[0]) * 60 + (+p[1]); };
const tstr = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
const eur = (c, o) => {
  o = o || {}; const neg = c < 0; const a = Math.abs(c);
  const s = String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const out = (o.nocents && a % 100 === 0) ? s : s + ',' + pad(a % 100);
  return (neg ? '−' : (o.plus && c > 0 ? '+' : '')) + out + ' €';
};
const parseC = v => {
  if (v == null) return NaN;
  let s = String(v).trim().replace(/\s/g, '').replace('€', '');
  if (!s) return NaN;
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s); if (!isFinite(n)) return NaN;
  return Math.round(n * 100);
};
const inputC = c => (c / 100).toFixed(2).replace('.', ',');
const uid = p => p + Math.random().toString(36).slice(2, 8);
const clone = o => JSON.parse(JSON.stringify(o));

/* ---- icone (viewBox 24, stroke) ---- */
const IC = {
  home: 'M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z',
  wallet: 'M4 7.5A2.5 2.5 0 0 1 6.5 5H18a1 1 0 0 1 1 1v2M4 7.5V17a2 2 0 0 0 2 2h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 1 4 7.5zM15.5 13.5h.01',
  calendar: 'M8 3v3M16 3v3M4.5 9h15M6 5h12a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 18 20H6a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 6 5z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2A6.5 6.5 0 0 1 21.5 20',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeoff: 'M4 4l16 16M10.6 6a9 9 0 0 1 1.4-.1c6 0 9.5 6.1 9.5 6.1a16 16 0 0 1-3 3.8M6.4 7.5C3.8 9.3 2.5 12 2.5 12S6 18.1 12 18.1a9 9 0 0 0 3.5-.7M9.9 9.9a3 3 0 0 0 4.2 4.2',
  chevR: 'M9 5l7 7-7 7', chevL: 'M15 5l-7 7 7 7', chevD: 'M5 9l7 7 7-7', chevU: 'M5 15l7-7 7 7',
  x: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cart: 'M3 4h2.5l2 11h10l2-8H6.5M9.5 20h.01M16.5 20h.01',
  car: 'M5 16v-5l1.7-4.5A1.5 1.5 0 0 1 8.1 5.5h7.8a1.5 1.5 0 0 1 1.4 1L19 11v5M3.5 11h17M5 16h14v2.5h-2V16M7 16v2.5H5M7.5 13.5h.01M16.5 13.5h.01',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  tag: 'M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7a1 1 0 0 1 .7.3l8 8a1 1 0 0 1 0 1.4l-7.7 7.7a1 1 0 0 1-1.4 0l-8-8a1 1 0 0 1-.3-.7zM8 8h.01',
  bank: 'M3.5 9.5 12 4l8.5 5.5zM5.5 10v7M9.5 10v7M14.5 10v7M18.5 10v7M3.5 20h17',
  cash: 'M3.5 7h17v10h-17zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6.5 10h.01M17.5 14h.01',
  piggy: 'M5 12a7 6 0 0 1 12.5-3.7l2-.8-.6 3A6 6 0 0 1 19 14.2V17h-3v-1.5H9V17H6v-3.2A6 6 0 0 1 5 12zM15 10.5h.01',
  card: 'M3.5 6.5h17v11h-17zM3.5 10.5h17M7 14.5h3',
  transfer: 'M7 4 3.5 7.5 7 11M3.5 7.5h14M17 13l3.5 3.5L17 20M20.5 16.5h-14',
  repeat: 'M17 3l3 3-3 3M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20M7 21l-3-3 3-3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  pin: 'M12 21s6.5-5.7 6.5-11A6.5 6.5 0 0 0 5.5 10C5.5 15.3 12 21 12 21zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  file: 'M6 3.5h9l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19V5A1.5 1.5 0 0 1 6 3.5zM15 3.5V8h4M8.5 12h7M8.5 15.5h7',
  upload: 'M12 16V4M7 9l5-5 5 5M4.5 15v3.5a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V15',
  download: 'M12 4v12M7 11l5 5 5-5M4.5 15v3.5a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V15',
  trash: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12a1 1 0 0 0 1 .9h7.4a1 1 0 0 0 1-.9l.8-12M10 11v5M14 11v5',
  edit: 'M5 19l.8-3.6L16.5 4.7a1.8 1.8 0 0 1 2.5 0l.3.3a1.8 1.8 0 0 1 0 2.5L8.6 18.2zM14.5 6.7l2.8 2.8',
  lock: 'M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM8 11V8a4 4 0 0 1 8 0v3',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  shield: 'M12 3.5 5 6v5.5c0 4.2 2.8 7.7 7 9 4.2-1.3 7-4.8 7-9V6zM9 12l2.2 2.2L15.5 10',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  sun: 'M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.8h.01',
  alert: 'M12 3.8 21 19.5H3zM12 10v4.5M12 17.2h.01',
  flag: 'M5 21V4M5 4.5h11l-1.8 3.5L16 11.5H5',
  chart: 'M4 20V4M4 20h16M8 16v-5M12.5 16V8M17 16v-3',
  pie: 'M12 3.5v8.5h8.5A8.5 8.5 0 1 1 12 3.5zM15 3.8A8.5 8.5 0 0 1 20.2 9H15z',
  filter: 'M4 6h16M7 12h10M10 18h4',
  mail: 'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM3.5 7.5 12 13l8.5-5.5',
  key: 'M14.5 9.5a4 4 0 1 1-4-4 4 4 0 0 1 4 4zM11.8 12.2 4.5 19.5M7.5 16.5l2 2',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  undo: 'M9 7 4 12l5 5M4.5 12H15a5 5 0 0 1 0 8h-3',
  refresh: 'M20 11a8 8 0 0 0-14.5-3.5M4 4v4h4M4 13a8 8 0 0 0 14.5 3.5M20 20v-4h-4',
  wifioff: 'M3 3l18 18M8.5 16a5 5 0 0 1 7 0M5 12.5a9.5 9.5 0 0 1 3-2M19 12.5a9.5 9.5 0 0 0-5-2.6M12 20h.01',
  phone: 'M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5zM11 17.5h2',
  share: 'M12 15V4M8 8l4-4 4 4M6 11h-.5a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1H18',
  copy: 'M9 9h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM16 9V6a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h3',
  trend: 'M4 16l5-5 4 4 7-8M15 7h5v5',
  minus: 'M5 12h14',
  clip: 'M19 11.5 11.5 19a4.5 4.5 0 0 1-6.4-6.4l8-8a3 3 0 0 1 4.2 4.2l-8 8a1.5 1.5 0 0 1-2.1-2.1L14 8.5',
  book: 'M5 5.5A1.5 1.5 0 0 1 6.5 4H19v14.5H6.5A1.5 1.5 0 0 0 5 20zM5 20a1.5 1.5 0 0 0 1.5 1.5H19M9 8h6',
  bolt: 'M13 3 5.5 13.5H11L10 21l7.5-10.5H12z',
  wifi: 'M3 9.5a14 14 0 0 1 18 0M6 13a9.5 9.5 0 0 1 12 0M9 16.5a5 5 0 0 1 6 0M12 20h.01',
  logout: 'M10 4.5H6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9',
  gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C12 5 10.5 3.5 9 3.5S6.5 5 8 7M12 7c0-2 1.5-3.5 3-3.5S17.5 5 16 7',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12h.01',
  mapfold: 'M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20zM9 4v13.5M15 6.5V20',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  snooze: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9 10h4l-4 5h4M5 3.5l2.5 2M19 3.5l-2.5 2'
};

/* ---- colori: slot 0-9, classi .t0 … .t9 in CSS; hex per i grafici ---- */
const GHEX = ['#2F7BE5', '#2E9E66', '#E07B1F', '#8E5BD0', '#1AA3A3', '#D6477F', '#D9483B', '#8A8A93', '#5B5BD6', '#C99A00'];
const SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SLOT_NAMES = ['Blu', 'Verde', 'Arancio', 'Viola', 'Turchese', 'Rosa', 'Rosso', 'Grigio', 'Indaco', 'Ambra'];

/* ---- dataset dimostrativo ---- */
function seed() {
  const mov = [];
  const M = (id, type, amt, date, cat, desc, who, extra) => mov.push(Object.assign({ id: id, type: type, amt: amt, date: date, cat: cat, acc: 'comune', desc: desc, who: who, note: '', vis: 'family', owner: null, receipt: '' }, extra || {}));
  // Novembre 2026 — entrate 2.800,00
  M('m_s1', 'in', 165000, '2026-11-02', 'stipendio', 'Stipendio Alex', 'alex');
  M('m_s2', 'in', 105000, '2026-11-03', 'stipendio', 'Stipendio Sam', 'sam');
  M('m_r1', 'in', 10000, '2026-11-12', 'rimborso', 'Rimborso assicurazione', 'sam');
  // Alimentari 380,00
  M('m_a1', 'out', 8430, '2026-11-03', 'alimentari', 'Esselunga', 'sam');
  M('m_a2', 'out', 3240, '2026-11-08', 'alimentari', 'Panificio e frutteria', 'alex');
  M('m_a3', 'out', 7685, '2026-11-11', 'alimentari', 'Coop', 'sam');
  M('m_a4', 'out', 9145, '2026-11-15', 'alimentari', 'Esselunga', 'alex');
  M('m_a5', 'out', 3850, '2026-11-18', 'alimentari', 'Macelleria', 'sam');
  M('m_a6', 'out', 5650, '2026-11-19', 'alimentari', 'Conad', 'alex');
  // Trasporti 220,00
  M('m_t1', 'out', 5800, '2026-11-02', 'trasporti', 'Carburante', 'alex');
  M('m_t2', 'out', 4500, '2026-11-09', 'trasporti', 'Abbonamento autobus', 'sam');
  M('m_t3', 'out', 6200, '2026-11-14', 'trasporti', 'Carburante', 'alex');
  M('m_t4', 'out', 2500, '2026-11-16', 'trasporti', 'Telepass', 'alex');
  M('m_t5', 'out', 3000, '2026-11-19', 'trasporti', 'Parcheggio', 'sam');
  // Casa 1.050,00
  M('m_c1', 'out', 18000, '2026-11-05', 'casa', 'Condominio', 'alex', { bill: 'q_cond' });
  M('m_c2', 'out', 24000, '2026-11-07', 'casa', 'Idraulico', 'alex');
  M('m_c3', 'out', 52000, '2026-11-12', 'casa', 'Mobile soggiorno', 'sam');
  M('m_c4', 'out', 11000, '2026-11-16', 'casa', 'Ferramenta', 'alex');
  // Altro 500,00
  M('m_o1', 'out', 6800, '2026-11-04', 'altro', 'Cena fuori', 'sam');
  M('m_o2', 'out', 8990, '2026-11-06', 'altro', 'Abbigliamento Leo', 'sam');
  M('m_o3', 'out', 7550, '2026-11-09', 'altro', 'Regalo di compleanno', 'alex');
  M('m_o4', 'out', 3460, '2026-11-10', 'altro', 'Farmacia', 'sam');
  M('m_o5', 'out', 4200, '2026-11-13', 'altro', 'Cinema', 'alex');
  M('m_o6', 'out', 12000, '2026-11-17', 'altro', 'Palestra', 'alex', { bill: 'q_gym' });
  M('m_o7', 'out', 7000, '2026-11-18', 'altro', 'Libreria', 'sam');
  // Movimenti personali (visibili solo al proprietario)
  M('m_p1', 'out', 8500, '2026-11-14', 'altro', 'Regalo a sorpresa', 'alex', { acc: 'p_alex', vis: 'me', owner: 'alex' });
  M('m_p2', 'out', 2990, '2026-11-16', 'svago', 'Libri', 'sam', { acc: 'p_sam', vis: 'me', owner: 'sam' });
  // Ottobre 2026 (storico: precedente al saldo iniziale, non incide sui saldi)
  M('o_s1', 'in', 165000, '2026-10-02', 'stipendio', 'Stipendio Alex', 'alex');
  M('o_s2', 'in', 105000, '2026-10-03', 'stipendio', 'Stipendio Sam', 'sam');
  M('o_r1', 'in', 10000, '2026-10-14', 'rimborso', 'Rimborso spese', 'sam');
  M('o_a1', 'out', 10500, '2026-10-06', 'alimentari', 'Esselunga', 'sam');
  M('o_a2', 'out', 9850, '2026-10-12', 'alimentari', 'Coop', 'alex');
  M('o_a3', 'out', 11200, '2026-10-20', 'alimentari', 'Esselunga', 'sam');
  M('o_a4', 'out', 9450, '2026-10-27', 'alimentari', 'Conad', 'alex');
  M('o_t1', 'out', 9500, '2026-10-04', 'trasporti', 'Carburante', 'alex');
  M('o_t2', 'out', 9500, '2026-10-18', 'trasporti', 'Carburante', 'alex');
  M('o_c1', 'out', 18000, '2026-10-05', 'casa', 'Condominio', 'alex', { bill: 'q_cond0' });
  M('o_c2', 'out', 21500, '2026-10-24', 'casa', 'Energia elettrica', 'sam', { bill: 'q_en0' });
  M('o_c3', 'out', 58500, '2026-10-29', 'casa', 'Mutuo', 'alex', { bill: 'q_mut0' });
  M('o_o1', 'out', 15000, '2026-10-08', 'altro', 'Cena di compleanno', 'sam');
  M('o_o2', 'out', 17000, '2026-10-15', 'altro', 'Abbigliamento', 'sam');
  M('o_o3', 'out', 12000, '2026-10-22', 'altro', 'Regalo', 'alex');

  const bills = [
    { id: 'b_mutuo', name: 'Mutuo', provider: 'Banca Demo', cat: 'casa', acc: 'comune', amt: 58500, variable: false, freq: 'monthly', assignee: 'alex', remind: 3, note: 'Rata mensile addebitata il 29.' },
    { id: 'b_energia', name: 'Energia elettrica', provider: 'Energia Demo', cat: 'casa', acc: 'comune', amt: 12000, variable: true, freq: 'bimonthly', assignee: 'sam', remind: 3, note: 'Importo variabile: stima sull\'ultima fattura.' },
    { id: 'b_internet', name: 'Internet fibra', provider: 'Fibra Demo', cat: 'casa', acc: 'comune', amt: 2900, variable: false, freq: 'monthly', assignee: 'sam', remind: 1, note: '' },
    { id: 'b_cond', name: 'Condominio', provider: 'Amministratore Demo', cat: 'casa', acc: 'comune', amt: 18000, variable: false, freq: 'monthly', assignee: 'alex', remind: 3, note: '' },
    { id: 'b_gym', name: 'Palestra', provider: 'Palestra Demo', cat: 'altro', acc: 'comune', amt: 12000, variable: false, freq: 'monthly', assignee: 'alex', remind: 1, note: '' },
    { id: 'b_auto', name: 'Assicurazione auto', provider: 'Assicurazioni Demo', cat: 'trasporti', acc: 'comune', amt: 38000, variable: false, freq: 'yearly', assignee: 'sam', remind: 7, note: 'Rinnovo annuale: confrontare i preventivi.' }
  ];
  const occ = [
    { id: 'q_en', bill: 'b_energia', due: '2026-11-22', amt: 12000, status: 'due' },
    { id: 'q_int', bill: 'b_internet', due: '2026-11-25', amt: 2900, status: 'due' },
    { id: 'q_mut', bill: 'b_mutuo', due: '2026-11-29', amt: 58500, status: 'due' },
    { id: 'q_cond', bill: 'b_cond', due: '2026-11-05', amt: 18000, status: 'paid', paidAmt: 18000, paidDate: '2026-11-05', acc: 'comune', mov: 'm_c1' },
    { id: 'q_gym', bill: 'b_gym', due: '2026-11-17', amt: 12000, status: 'paid', paidAmt: 12000, paidDate: '2026-11-17', acc: 'comune', mov: 'm_o6' },
    { id: 'q_cond1', bill: 'b_cond', due: '2026-12-05', amt: 18000, status: 'due' },
    { id: 'q_gym1', bill: 'b_gym', due: '2026-12-17', amt: 12000, status: 'due' },
    { id: 'q_auto', bill: 'b_auto', due: '2026-12-15', amt: 38000, status: 'due' },
    { id: 'q_cond0', bill: 'b_cond', due: '2026-10-05', amt: 18000, status: 'paid', paidAmt: 18000, paidDate: '2026-10-05', acc: 'comune', mov: 'o_c1' },
    { id: 'q_en0', bill: 'b_energia', due: '2026-10-24', amt: 21500, status: 'paid', paidAmt: 21500, paidDate: '2026-10-24', acc: 'comune', mov: 'o_c2' },
    { id: 'q_mut0', bill: 'b_mutuo', due: '2026-10-29', amt: 58500, status: 'paid', paidAmt: 58500, paidDate: '2026-10-29', acc: 'comune', mov: 'o_c3' }
  ];

  return {
    v: DATA_V,
    members: [
      { id: 'alex', name: 'Alex', role: 'admin', t: 0, child: false, email: 'alex@casa.demo' },
      { id: 'sam', name: 'Sam', role: 'member', t: 2, child: false, email: 'sam@casa.demo' },
      { id: 'leo', name: 'Leo', role: 'child', t: 1, child: true, email: '' }
    ],
    invites: [
      { id: 'inv1', email: 'nonna@casa.demo', role: 'member', exp: '2026-11-26', status: 'pending' }
    ],
    cats: [
      { id: 'alimentari', name: 'Alimentari', icon: 'cart', t: 1, kind: 'out' },
      { id: 'trasporti', name: 'Trasporti', icon: 'car', t: 0, kind: 'out' },
      { id: 'casa', name: 'Casa', icon: 'home', t: 2, kind: 'out' },
      { id: 'altro', name: 'Altro', icon: 'dots', t: 3, kind: 'out' },
      { id: 'salute', name: 'Salute', icon: 'heart', t: 6, kind: 'out' },
      { id: 'svago', name: 'Svago', icon: 'sparkle', t: 5, kind: 'out' },
      { id: 'scuola', name: 'Scuola', icon: 'book', t: 8, kind: 'out' },
      { id: 'stipendio', name: 'Stipendio', icon: 'wallet', t: 4, kind: 'in' },
      { id: 'rimborso', name: 'Altre entrate', icon: 'gift', t: 9, kind: 'in' }
    ],
    accounts: [
      { id: 'comune', name: 'Conto comune', type: 'bank', init: 300000, ref: '2026-11-01', liquid: true, vis: 'family' },
      { id: 'contanti', name: 'Contanti', type: 'cash', init: 20000, ref: '2026-11-01', liquid: true, vis: 'family' },
      { id: 'risparmio', name: 'Conto risparmio', type: 'savings', init: 100000, ref: '2026-11-01', liquid: false, vis: 'family' },
      { id: 'p_alex', name: 'Conto personale Alex', type: 'bank', init: 30000, ref: '2026-11-01', liquid: true, vis: 'me', owner: 'alex' },
      { id: 'p_sam', name: 'Carta di credito Sam', type: 'credit', init: 0, limit: 150000, ref: '2026-11-01', liquid: false, vis: 'me', owner: 'sam' }
    ],
    mov: mov, bills: bills, occ: occ,
    budgets: {
      '2026-10': { alimentari: { p: 50000, carry: false }, trasporti: { p: 25000, carry: false }, casa: { p: 120000, carry: false }, altro: { p: 60000, carry: false } },
      '2026-11': { alimentari: { p: 50000, carry: false }, trasporti: { p: 25000, carry: false }, casa: { p: 120000, carry: false }, altro: { p: 60000, carry: false } }
    },
    history: [
      { m: '2026-06', inc: 280000, out: 212000 }, { m: '2026-07', inc: 280000, out: 238000 },
      { m: '2026-08', inc: 280000, out: 241000 }, { m: '2026-09', inc: 280000, out: 205000 }
    ],
    goals: [
      { id: 'g1', name: 'Fondo emergenze', target: 300000, saved: 100000, acc: 'risparmio', date: '', contrib: [
        { id: 'c1', date: '2026-08-31', amt: 60000, note: 'Accantonamento iniziale' }, { id: 'c2', date: '2026-10-15', amt: 40000, note: '' }] },
      { id: 'g2', name: 'Vacanza estate 2027', target: 240000, saved: 20000, acc: 'comune', date: '2027-06-30', contrib: [
        { id: 'c3', date: '2026-11-15', amt: 20000, note: 'Fondo riservato sul conto comune' }] }
    ],
    events: [
      { id: 'e1', title: 'Visita medica', date: '2026-11-20', start: '15:30', end: '16:30', allDay: false, who: ['alex'], place: 'Studio medico Demo, Via Esempio 12', note: 'Portare la tessera sanitaria.', t: 6, rec: 'none', remind: ['60'], vis: 'family', owner: 'alex', ex: {} },
      { id: 'e2', title: 'Riunione scuola', date: '2026-11-24', start: '17:30', end: '18:30', allDay: false, who: ['alex', 'sam'], place: 'Scuola primaria Demo', note: 'Colloqui del primo quadrimestre.', t: 0, rec: 'none', remind: ['1440'], vis: 'family', owner: 'sam', ex: {} },
      { id: 'e3', title: 'Cena con amici', date: '2026-11-21', start: '20:00', end: '23:00', allDay: false, who: ['alex', 'sam'], place: 'Trattoria Demo', note: '', t: 2, rec: 'none', remind: ['60'], vis: 'family', owner: 'sam', ex: {} },
      { id: 'e4', title: 'Calcio di Leo', date: '2026-09-15', start: '17:00', end: '18:00', allDay: false, who: ['leo', 'sam'], place: 'Campo sportivo Demo', note: '', t: 1, rec: 'weekly', remind: ['30'], vis: 'family', owner: 'sam', ex: {} },
      { id: 'e5', title: 'Allenamento', date: '2026-11-02', start: '19:00', end: '20:00', allDay: false, who: ['alex'], place: '', note: '', t: 7, rec: 'weekly', remind: [], vis: 'me', owner: 'alex', ex: {} },
      { id: 'e6', title: 'Compleanno di Sam', date: '2026-11-28', start: '', end: '', allDay: true, who: ['alex', 'sam', 'leo'], place: '', note: '', t: 5, rec: 'yearly', remind: ['1440'], vis: 'family', owner: 'alex', ex: {} },
      { id: 'e7', title: 'Pranzo dai nonni', date: '2026-11-22', start: '12:30', end: '15:00', allDay: false, who: ['alex', 'sam', 'leo'], place: 'Casa dei nonni', note: '', t: 3, rec: 'none', remind: ['120'], vis: 'family', owner: 'alex', ex: {} }
    ],
    tasks: [
      { id: 't8', title: 'Pagare la mensa scolastica', note: 'Tramite portale della scuola.', who: 'alex', due: '2026-11-20', prio: 'alta', rec: 'none', remind: 'due', sub: [], done: false, by: null, at: null, vis: 'family', owner: 'sam', created: '2026-11-16' },
      { id: 't2', title: 'Prenotare la revisione dell\'auto', note: 'Scadenza revisione a dicembre.', who: 'alex', due: '2026-11-18', prio: 'media', rec: 'none', remind: 'due', sub: [], done: false, by: null, at: null, vis: 'family', owner: 'sam', created: '2026-11-08' },
      { id: 't1', title: 'Rinnovo assicurazione auto', note: 'Confrontare tre preventivi prima della scadenza.', who: 'sam', due: '2026-11-25', prio: 'alta', rec: 'none', remind: '1d', sub: [
        { id: 's1', t: 'Chiedere i preventivi', done: true }, { id: 's2', t: 'Confrontare le offerte', done: false }, { id: 's3', t: 'Firmare il rinnovo', done: false }], done: false, by: null, at: null, vis: 'family', owner: 'alex', created: '2026-11-10' },
      { id: 't3', title: 'Ritirare il pacco in posta', note: '', who: 'sam', due: '2026-11-21', prio: 'bassa', rec: 'none', remind: 'none', sub: [], done: false, by: null, at: null, vis: 'family', owner: 'sam', created: '2026-11-17' },
      { id: 't4', title: 'Comprare il regalo per la nonna', note: '', who: 'alex', due: '2026-11-27', prio: 'media', rec: 'none', remind: '1d', sub: [], done: false, by: null, at: null, vis: 'family', owner: 'alex', created: '2026-11-12' },
      { id: 't5', title: 'Sistemare i giochi in cameretta', note: '', who: 'leo', due: '2026-11-22', prio: 'bassa', rec: 'weekly', remind: 'none', sub: [], done: false, by: null, at: null, vis: 'family', owner: 'sam', created: '2026-11-01' },
      { id: 't6', title: 'Prenotare la cena di sabato', note: '', who: 'sam', due: '2026-11-19', prio: 'media', rec: 'none', remind: 'none', sub: [], done: true, by: 'sam', at: '2026-11-19T18:40', vis: 'family', owner: 'sam', created: '2026-11-15' },
      { id: 't7', title: 'Aggiornare il mio elenco contatti', note: 'Promemoria personale.', who: 'alex', due: '2026-11-20', prio: 'bassa', rec: 'none', remind: 'none', sub: [], done: false, by: null, at: null, vis: 'me', owner: 'alex', created: '2026-11-18' }
    ],
    lists: [
      { id: 'l1', name: 'Spesa', kind: 'spesa', vis: 'family', owner: 'alex', sections: ['Freschi', 'Dispensa', 'Casa'], items: [
        { id: 'i1', t: 'Latte', qty: '2', unit: 'L', sec: 'Freschi', done: false },
        { id: 'i2', t: 'Pane', qty: '', unit: '', sec: 'Freschi', done: false },
        { id: 'i3', t: 'Frutta', qty: '1', unit: 'kg', sec: 'Freschi', done: false },
        { id: 'i4', t: 'Riso', qty: '1', unit: 'kg', sec: 'Dispensa', done: false },
        { id: 'i5', t: 'Uova', qty: '6', unit: '', sec: 'Freschi', done: true, by: 'sam', at: '2026-11-19T17:20' }] },
      { id: 'l2', name: 'Casa', kind: 'casa', vis: 'family', owner: 'sam', sections: ['Da fare'], items: [
        { id: 'i6', t: 'Cambiare la lampadina del corridoio', qty: '', unit: '', sec: 'Da fare', done: false },
        { id: 'i7', t: 'Chiamare il tecnico della caldaia', qty: '', unit: '', sec: 'Da fare', done: false },
        { id: 'i8', t: 'Sistemare lo scaffale del garage', qty: '', unit: '', sec: 'Da fare', done: true, by: 'alex', at: '2026-11-14T10:05' }] },
      { id: 'l3', name: 'Weekend a Torino', kind: 'viaggio', vis: 'family', owner: 'alex', sections: ['Prima di partire', 'In valigia'], items: [
        { id: 'i9', t: 'Biglietti del treno', qty: '', unit: '', sec: 'Prima di partire', done: false },
        { id: 'i10', t: 'Prenotare l\'albergo', qty: '', unit: '', sec: 'Prima di partire', done: true, by: 'alex', at: '2026-11-12T21:00' },
        { id: 'i11', t: 'Caricabatterie', qty: '', unit: '', sec: 'In valigia', done: false },
        { id: 'i12', t: 'Documenti d\'identità', qty: '', unit: '', sec: 'In valigia', done: false }] }
    ],
    docs: [
      { id: 'd1', title: 'Polizza assicurazione auto', cat: 'assicurazioni', file: 'polizza-auto-2026.pdf', issue: '2025-12-15', exp: '2026-12-15', owner: 'alex', vis: 'family', remind: 30, sensitive: false, hist: [{ date: '2025-12-15', exp: '2026-12-15', note: 'Rinnovo annuale' }] },
      { id: 'd2', title: 'Libretto di circolazione', cat: 'auto', file: 'libretto.pdf', issue: '2023-03-02', exp: '', owner: 'alex', vis: 'family', remind: 0, sensitive: false, hist: [] },
      { id: 'd3', title: 'Garanzia caldaia', cat: 'casa', file: 'garanzia-caldaia.pdf', issue: '2024-01-20', exp: '2028-01-20', owner: 'sam', vis: 'family', remind: 60, sensitive: false, hist: [] },
      { id: 'd4', title: 'Tessera sanitaria di Leo', cat: 'salute', file: 'tessera-leo.jpg', issue: '2022-06-01', exp: '2029-06-01', owner: 'sam', vis: 'family', remind: 90, sensitive: true, hist: [] },
      { id: 'd5', title: 'Documento d\'identità di Sam', cat: 'salute', file: 'identita-sam.pdf', issue: '2019-02-11', exp: '2026-12-02', owner: 'sam', vis: 'me', remind: 30, sensitive: true, hist: [] }
    ],
    notifs: [
      { id: 'n1', to: ['alex', 'sam'], type: 'bill', title: 'Energia elettrica in scadenza', text: 'Scade domenica 22/11 · circa 120,00 €', at: '2026-11-20T07:30', read: false, link: { k: 'bill', id: 'q_en' } },
      { id: 'n2', to: ['alex', 'sam'], type: 'budget', title: 'Budget Casa all\'87,5%', text: 'Hai speso 1.050,00 € su 1.200,00 €.', at: '2026-11-16T18:10', read: false, link: { k: 'budget', id: 'casa' } },
      { id: 'n3', to: ['alex'], type: 'task', title: 'Sam ti ha assegnato un\'attività', text: 'Prenotare la revisione dell\'auto · scaduta il 18/11', at: '2026-11-08T09:15', read: false, link: { k: 'task', id: 't2' } },
      { id: 'n4', to: ['alex', 'sam'], type: 'doc', title: 'Documento in scadenza', text: 'Polizza assicurazione auto scade il 15/12/2026.', at: '2026-11-15T08:00', read: true, link: { k: 'doc', id: 'd1' } },
      { id: 'n5', to: ['alex', 'sam'], type: 'event', title: 'Promemoria: Visita medica', text: 'Oggi alle 15:30 · Studio medico Demo', at: '2026-11-20T14:30', read: true, link: { k: 'event', id: 'e1', date: '2026-11-20' } }
    ],
    trash: [
      { id: 'tr1', kind: 'task', title: 'Rinnovare la tessera della biblioteca', at: '2026-11-15', owner: 'sam', vis: 'family', payload: { id: 't_old', title: 'Rinnovare la tessera della biblioteca', note: '', who: 'sam', due: '2026-11-18', prio: 'bassa', rec: 'none', remind: 'none', sub: [], done: false, by: null, at: null, vis: 'family', owner: 'sam', created: '2026-11-01' } }
    ],
    sessions: [
      { id: 'ss1', name: 'Questo dispositivo', info: 'Browser · Europe/Rome', last: 'Attiva ora', current: true },
      { id: 'ss2', name: 'Telefono di Alex', info: 'App installata (PWA) · ultimo accesso ieri', last: '19/11/2026', current: false },
      { id: 'ss3', name: 'Portatile di casa', info: 'Browser · ultimo accesso 12/11', last: '12/11/2026', current: false }
    ],
    settings: {
      family: 'Famiglia Demo', currency: 'EUR', locale: 'it-IT', week: 'Lunedì', retention: 30,
      alerts: { a: 80, b: 100 },
      notif: { event: true, task: true, bill: true, budget: true, doc: true, lead: '1d', quietOn: true, quietFrom: '22:00', quietTo: '07:00', push: 'none' },
      cal: { google: 'off', apple: 'off' }
    },
    csvSample: [
      { date: '2026-11-15', desc: 'ESSELUNGA SPA', amt: 9145 },
      { date: '2026-11-14', desc: 'CARBURANTE ENI', amt: 6200 },
      { date: '2026-11-19', desc: 'FARMACIA COMUNALE', amt: 1890 },
      { date: '2026-11-19', desc: 'EDICOLA CENTRO', amt: 450 },
      { date: '2026-11-20', desc: 'CAFFETTERIA', amt: 320 }
    ]
  };
}

function emptyData() {
  const d = seed();
  d.mov = []; d.bills = []; d.occ = []; d.budgets = {}; d.goals = []; d.events = []; d.tasks = []; d.lists = [];
  d.docs = []; d.notifs = []; d.trash = []; d.invites = []; d.history = [];
  d.members = [];
  d.sessions = [];
  d.csvSample = [];
  d.accounts = [{ id: 'comune', name: 'Conto comune', type: 'bank', init: 0, ref: todayRome(), liquid: true, vis: 'family' }];
  d.settings = Object.assign({}, d.settings, { family: 'Famiglia' });
  return d;
}

/* =====================================================================
   CASA · nucleo: stato, selettori, mutazioni
   ===================================================================== */
const DEF = {"startRoute": "oggi", "theme": "sistema", "startAuth": null, "persist": true, "user": ""};

class DCLogic {
  constructor(props) {
    this.props = props || {};
    this.state = {};
  }
  setState(partial) {
    this.state = Object.assign({}, this.state, partial);
    if (typeof this._onUpdate === 'function') this._onUpdate();
  }
}

class Component extends DCLogic {
  constructor(props) {
    super(props);
    const src = this.props || props || {};
    const pv = k => (src[k] !== undefined && src[k] !== null && src[k] !== '') ? src[k] : DEF[k];
    this.pv = pv;
    this.persistOn = pv('persist') !== false && pv('persist') !== 'false';
    refreshToday();
    let d = src.initialData ? clone(src.initialData) : emptyData();
    if (!d || typeof d !== 'object') d = emptyData();
    this.D = d;
    this._version = src.version || 1;
    const sr = String(pv('startRoute') || 'oggi').split('/');
    const sub = { finanze: 'panoramica', calendario: 'mese', liste: 'attivita', famiglia: 'membri' };
    if (sr[1] && sub[sr[0]] !== undefined) sub[sr[0]] = sr[1];
    const memberIds = (d.members || []).map(m => m.id);
    const monthNow = monthOf(TODAY);
    this.S = {
      auth: pv('startAuth') || null, authF: { email: '', pass: '', name: '', fam: '', code: '', lang: 'it' }, authErr: '', authSent: false, authBusy: false,
      route: sr[0], sub: sub, month: monthNow, scope: 'famiglia', win: 'month',
      theme: pv('theme') || 'sistema', hide: false, user: pv('user') || '',
      fin: { q: '', tipo: 'all', cat: [], acc: [], who: [], from: '', to: '', sort: 'date-desc', open: false, billTab: 'prossime', rep: 'mese', repFrom: addM(TODAY, -2).slice(0, 7) + '-01', repTo: lastDay(monthNow), accSel: null },
      cal: { view: 'mese', date: TODAY, sel: TODAY, who: memberIds.length ? memberIds : [], kinds: ['famiglia', 'personale'], overlay: true },
      lst: { tv: 'mie', tw: '', tp: '', open: null, reorder: false, showDone: false, sec: '', conflict: null, add: '', addQty: '', selList: '' },
      fam: { doc: 'tutti', page: null },
      ov: null, form: null, searchQ: '', notifTab: 'unread', toasts: [],
      net: { offline: false, error: false, queue: [] }, force: 'normal', loading: true, upd: false, menuDemo: false,
      csv: { step: 1, map: { date: 'Data', desc: 'Descrizione', amt: 'Importo' }, cat: 'altro', acc: 'comune' },
      expandedGoal: null, installed: false
    };
    this.state = { t: 0 };
    this._n = 0; this.tm = [];
  }
  componentDidMount() {
    this.tm.push(setTimeout(() => { this.S.loading = false; this.rf(); }, 450));
  }
  componentWillUnmount() { this.tm.forEach(clearTimeout); }
  componentDidUpdate() {
    if (this._focus) {
      this._focus = false;
      try { const el = document.querySelector('.sheet .js-focus') || document.querySelector('.sheet'); if (el) el.focus(); } catch (e) { /* noop */ }
    }
    if (this._scroll) {
      this._scroll = false;
      try { const el = document.querySelector('.scroller'); if (el) el.scrollTop = 0; } catch (e) { /* noop */ }
    }
  }
  rf() { refreshToday(); this._n++; if (typeof this._beforeRf === 'function') this._beforeRf(); this.setState({ t: this._n }); }
  logout() {
    this.S.ov = null;
    this.S.form = null;
    this.S.auth = 'login';
    this.S.authErr = '';
    this.S.authSent = false;
    this.S.authBusy = false;
    this.S.authF = { email: '', pass: '', name: '', fam: '', code: '', lang: 'it' };
    this.D = emptyData();
    this._version = 1;
    if (typeof this._onLogout === 'function') this._onLogout();
    this._pushNext = true;
    this.rf();
  }
  finishAuth() {
    this.S.auth = null;
    this.S.authErr = '';
    this.S.authBusy = false;
    if (!this.S.route) this.S.route = 'oggi';
    if (typeof this._onLogin === 'function') this._onLogin(this.S.user);
    this._pushNext = true;
    this.toast('Benvenuto in Casa.');
  }
  applyLiveLogin(kind) {
    const S = this.S, F = S.authF, api = this._api;
    if (!api) { S.authErr = 'Server non disponibile.'; this.rf(); return; }
    if (S.authBusy) return;
    S.authBusy = true; S.authErr = ''; this.rf();
    const run = async () => {
      let res;
      if (kind === 'login') res = await api.login(F.email, F.pass);
      else if (kind === 'register') res = await api.register({ familyName: F.fam, name: F.name, email: F.email, password: F.pass });
      else {
        const token = (this._inviteInfo && this._inviteInfo.token) || this.S.inviteToken;
        if (!token || token === 'valido') {
          S.authBusy = false;
          S.authErr = 'Apri il link di invito che hai ricevuto per continuare.';
          this.rf();
          return;
        }
        res = await api.acceptInvite(token, { name: F.name, email: F.email || (this._inviteInfo && this._inviteInfo.email), password: F.pass });
      }
      if (!res || !res.ok) {
        S.authBusy = false;
        S.authErr = (res && res.data && res.data.error) || 'Operazione non riuscita.';
        this.rf();
        return;
      }
      const st = await api.getState();
      if (st.ok) {
        this.D = st.data.data;
        this._version = st.data.version;
        this.S.user = st.data.user;
        this.S.cal.who = (this.D.members || []).map(m => m.id);
        this.S.month = monthOf(TODAY);
      } else {
        this.S.user = res.data.user;
      }
      S.authBusy = false;
      this.finishAuth();
    };
    run().catch(() => {
      S.authBusy = false;
      S.authErr = 'Connessione non disponibile. Riprova.';
      this.rf();
    });
  }

  /* ---------- persistenza / mutazioni ---------- */
  save() {
    if (!this.persistOn || typeof this._onSave !== 'function') return;
    clearTimeout(this._saveT);
    this._saveT = setTimeout(() => {
      Promise.resolve(this._onSave(this.D, this._version)).catch(() => {});
    }, 350);
  }
  mutate(fn, msg, o) {
    const before = this.D; const d = clone(before);
    const r = fn(d);
    this.D = d; this.save();
    if (msg && !this._quiet) this.toast(msg, { undo: before, act: o && o.act });
    this.rf(); return r;
  }
  toast(text, o) {
    o = o || {}; const id = uid('t');
    this.S.toasts = this.S.toasts.concat([{ id: id, text: text, undo: o.undo || null, act: o.act || null }]).slice(-3);
    this.tm.push(setTimeout(() => this.dismissToast(id), o.ms || 6500));
    this.rf();
  }
  dismissToast(id) { this.S.toasts = this.S.toasts.filter(t => t.id !== id); this.rf(); }
  undoTo(before, id) { this.D = before; this.save(); this.S.toasts = this.S.toasts.filter(t => t.id !== id); this.toast('Azione annullata.'); }
  notify(d, n) {
    const now = new Date();
    const to = (n && n.to) || this.adults().map(m => m.id);
    d.notifs.unshift(Object.assign({ id: uid('n'), at: TODAY + 'T' + pad(now.getHours()) + ':' + pad(now.getMinutes()), read: false, to: to }, n));
  }
  resetDemo() {
    const members = this.D.members;
    const invites = this.D.invites;
    const settings = this.D.settings;
    const seeded = seed();
    seeded.members = members;
    seeded.invites = invites;
    seeded.settings = settings;
    this.D = seeded;
    this.save();
    this.S.net = { offline: false, error: false, queue: [] };
    this.S.force = 'normal';
    this.toast('Dati di esempio caricati su questa famiglia.');
  }

  /* ---------- selettori ---------- */
  mem(id) {
    const m = this.D.members.find(x => x.id === id);
    if (!m) return { id: id, name: 'Ex membro', t: 7, ini: '?', role: 'member', child: false };
    return Object.assign({ ini: m.name.split(' ').map(w => w.charAt(0)).join('').slice(0, 2).toUpperCase() }, m);
  }
  me() { return this.mem(this.S.user); }
  isAdmin() { return this.me().role === 'admin'; }
  cat(id) { return this.D.cats.find(c => c.id === id) || { id: id, name: id || 'Senza categoria', icon: 'tag', t: 7, kind: 'out' }; }
  acct(id) { return (this.D.accounts || []).find(a => a.id === id); }
  vis(o) { return o.vis !== 'me' || o.owner === this.S.user; }
  adults() { return this.D.members.filter(m => !m.child); }
  famAccts() { return (this.D.accounts || []).filter(a => a.vis !== 'me' && !a.archived); }
  myAccts() { return (this.D.accounts || []).filter(a => a.vis === 'me' && a.owner === this.S.user && !a.archived); }
  scopeAccts() { return this.S.scope === 'personale' ? this.myAccts() : this.famAccts(); }
  accBal(a) {
    if (!a) return 0;
    let b = a.init || 0;
    (this.D.mov || []).forEach(m => {
      if (m.date < a.ref || m.date > TODAY) return;
      if (m.type === 'tr') { if (m.acc === a.id) b -= m.amt; if (m.to === a.id) b += m.amt; }
      else if (m.acc === a.id) b += m.type === 'in' ? m.amt : -m.amt;
    });
    return b;
  }
  scopeMov() {
    const u = this.S.user;
    return this.D.mov.filter(m => this.S.scope === 'personale' ? (m.vis === 'me' && m.owner === u) : m.vis !== 'me');
  }
  flows(movs, month) {
    const r = { inc: 0, out: 0, byCat: {} };
    movs.forEach(m => {
      if (m.type === 'tr' || m.date.slice(0, 7) !== month || m.date > TODAY) return;
      if (m.type === 'in') r.inc += m.amt; else { r.out += m.amt; r.byCat[m.cat] = (r.byCat[m.cat] || 0) + m.amt; }
    });
    r.res = r.inc - r.out; return r;
  }
  winEnd() { return this.S.win === 'month' ? lastDay(monthOf(TODAY)) : addD(TODAY, 30); }
  fin() {
    const sc = this.S.scope === 'personale';
    const accs = this.scopeAccts();
    const movs = this.scopeMov();
    const total = accs.reduce((s, a) => s + this.accBal(a), 0);
    const liquid = accs.filter(a => a.liquid).reduce((s, a) => s + this.accBal(a), 0);
    const end = this.winEnd();
    const pendList = sc ? [] : this.D.occ.filter(o => o.status === 'due' && o.due <= end);
    const pend = pendList.reduce((s, o) => s + o.amt, 0);
    const reserved = sc ? 0 : this.D.goals.reduce((s, g) => { const a = this.acct(g.acc); return s + (a && a.liquid && a.vis !== 'me' ? g.saved : 0); }, 0);
    const cur = this.flows(movs, this.S.month);
    const prev = this.flows(movs, addM(this.S.month + '-01', -1).slice(0, 7));
    return { total: total, liquid: liquid, pend: pend, pendList: pendList, reserved: reserved, avail: liquid - pend - reserved, end: end, cur: cur, prev: prev, accs: accs };
  }
  bud(month, cat) {
    const b = (this.D.budgets[month] || {})[cat]; if (!b) return null;
    const spent = this.flows(this.D.mov.filter(m => m.vis !== 'me'), month).byCat[cat] || 0;
    let carry = 0;
    if (b.carry) {
      const pm = addM(month + '-01', -1).slice(0, 7); const pb = (this.D.budgets[pm] || {})[cat];
      if (pb) carry = Math.max(0, pb.p - (this.flows(this.D.mov.filter(m => m.vis !== 'me'), pm).byCat[cat] || 0));
    }
    const tot = b.p + carry; const pct = tot > 0 ? (spent / tot) * 100 : null;
    const al = this.D.settings.alerts;
    const tone = pct === null ? '' : pct >= al.b ? 'err' : pct >= al.a ? 'warn' : '';
    return { p: b.p, carry: carry, tot: tot, spent: spent, left: tot - spent, pct: pct, tone: tone, cb: b.carry };
  }
  billOf(o) { return this.D.bills.find(b => b.id === o.bill) || { name: 'Bolletta', provider: '', cat: 'altro', freq: 'once', amt: o.amt, assignee: 'alex' }; }
  occBadge(o) {
    if (o.status === 'paid') return { label: 'Pagata', tone: 'ok' };
    const n = diffDays(o.due, TODAY);
    if (n < 0) return { label: 'Scaduta da ' + (-n) + (n === -1 ? ' giorno' : ' giorni'), tone: 'err' };
    if (n === 0) return { label: 'Scade oggi', tone: 'warn' };
    if (n <= 3) return { label: n === 1 ? 'Scade domani' : 'Scade tra ' + n + ' giorni', tone: 'warn' };
    return { label: 'Scade il ' + dIT(o.due).slice(0, 5), tone: '' };
  }

  /* ---------- eventi: espansione ricorrenze ---------- */
  evOcc(e, from, to) {
    const out = [];
    const mk = date => {
      const ex = (e.ex || {})[date]; if (ex && ex.del) return;
      const o = Object.assign({}, e, ex && ex.o ? ex.o : {}); o.date = date; o.base = e.id; o.key = e.id + '@' + date; out.push(o);
    };
    if (e.rec === 'none') { if (e.date >= from && e.date <= to) mk(e.date); return out; }
    let d = from > e.date ? from : e.date; const end = e.until && e.until < to ? e.until : to;
    for (; d <= end; d = addD(d, 1)) {
      const diff = diffDays(d, e.date); let ok = false;
      if (e.rec === 'daily') ok = true;
      else if (e.rec === 'weekly') ok = diff % 7 === 0;
      else if (e.rec === 'monthly') ok = d.slice(8) === e.date.slice(8);
      else if (e.rec === 'yearly') ok = d.slice(5) === e.date.slice(5);
      if (ok) mk(d);
    }
    return out;
  }
  eventsIn(from, to, filtered) {
    const c = this.S.cal; let res = [];
    this.D.events.forEach(e => {
      if (!this.vis(e)) return;
      if (filtered) {
        if (e.vis === 'me' && c.kinds.indexOf('personale') < 0) return;
        if (e.vis !== 'me' && c.kinds.indexOf('famiglia') < 0) return;
        if (e.who.length && !e.who.some(w => c.who.indexOf(w) >= 0)) return;
      }
      res = res.concat(this.evOcc(e, from, to));
    });
    res.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.allDay ? -1 : b.allDay ? 1 : tmin(a.start) - tmin(b.start)));
    return res;
  }
  conflictsFor(date, start, end, who, skipId) {
    if (!start || !end) return [];
    const s = tmin(start), en = tmin(end);
    return this.eventsIn(date, date, false).filter(x => x.base !== skipId && !x.allDay && x.who.some(w => who.indexOf(w) >= 0) && tmin(x.start) < en && tmin(x.end) > s);
  }
  evTime(e) { return e.allDay ? 'Tutto il giorno' : e.start + '–' + e.end; }

  /* ---------- navigazione ---------- */
  go(route, sub) {
    this.S.route = route; if (sub !== undefined) this.S.sub[route] = sub;
    this.S.ov = null; this.S.form = null; this.S.lst.open = route === 'liste' ? this.S.lst.open : null;
    if (route === 'famiglia' && sub !== undefined) this.S.fam.page = null;
    this._scroll = true; this.rf();
  }
  setSub(route, sub) { this.S.sub[route] = sub; this._scroll = true; this.rf(); }
  canBack() { return !!((this.S.route === 'liste' && this.S.lst.open) || (this.S.route === 'famiglia' && this.S.sub.famiglia === 'impostazioni' && this.S.fam.page)); }
  back() {
    if (this.S.ov) { this.closeOv(); return; }
    if (this.S.route === 'liste' && this.S.lst.open) this.S.lst.open = null;
    else if (this.S.fam.page) this.S.fam.page = null;
    this._scroll = true; this.rf();
  }
  openOv(o) {
    if (o.k === 'series') { const oc = this.D.occ.filter(x => x.bill === o.id).sort((a, b) => a.due < b.due ? -1 : 1); const nx = oc.find(x => x.status === 'due') || oc[oc.length - 1]; if (!nx) return; o = { k: 'bill', id: nx.id }; }
    this.S.ov = o; this._focus = true; this.rf();
  }
  closeOv(force) {
    const f = this.S.form;
    if (!force && f && f.dirty && !f.confirm) { f.confirm = true; this.rf(); return; }
    this.S.ov = null; this.S.form = null; this.rf();
  }
  money(c, o) { return this.S.hide ? '•••• €' : eur(c, o); }
  linkTo(link) {
    if (!link) return;
    const k = link.k;
    this.S.ov = null;
    if (k === 'bill') { this.S.route = 'finanze'; this.S.sub.finanze = 'bollette'; this.openOv({ k: 'bill', id: link.id }); return; }
    if (k === 'budget') { this.S.route = 'finanze'; this.S.sub.finanze = 'budget'; this.rf(); return; }
    if (k === 'task') { this.S.route = 'liste'; this.S.sub.liste = 'attivita'; this.S.lst.open = null; this.openOv({ k: 'task', id: link.id }); return; }
    if (k === 'doc') { this.S.route = 'famiglia'; this.S.sub.famiglia = 'documenti'; this.openOv({ k: 'doc', id: link.id }); return; }
    if (k === 'event') { this.S.route = 'calendario'; this.openOv({ k: 'event', id: link.id, date: link.date }); return; }
    if (k === 'mov') { this.S.route = 'finanze'; this.S.sub.finanze = 'movimenti'; this.openOv({ k: 'mov', id: link.id }); return; }
    if (k === 'list') { this.S.route = 'liste'; this.S.sub.liste = 'liste'; this.S.lst.open = link.id; this.rf(); return; }
    if (k === 'invite') { this.S.route = 'famiglia'; this.S.sub.famiglia = 'membri'; this.rf(); return; }
    this.rf();
  }
}

/* =====================================================================
   CASA · costruttori di blocchi/righe + pagine Oggi e Finanze
   ===================================================================== */
const B = (kind, o) => {
  const b = Object.assign({ cls: 'c12' }, o); b['is' + cap(kind)] = true;
  b.hasHead = !!(b.title || b.action || b.hasCtl || b.headSeg); b.hasAction = !!b.action; b.hasHeadSeg = !!b.headSeg;
  return b;
};
const ROW = o => {
  const r = Object.assign({ lead: 'none', t: 7, icon: IC.dots, title: '', sub: '', trail: '', trailCls: '', badge: '', badgeTone: '', chev: false, act: null, acts: null, onClick: null, titleCls: '', cls: '', initials: '', d1: '', d2: '', checked: false }, o);
  r.isIcon = r.lead === 'icon'; r.isAvatar = r.lead === 'avatar'; r.isCheck = r.lead === 'check'; r.isDate = r.lead === 'date';
  r.hasSub = !!r.sub; r.hasTrail = !!r.trail; r.hasBadge = !!r.badge; r.hasAct = !!r.act; r.hasActs = !!(r.acts && r.acts.length);
  r.isSwitch = r.sw !== undefined; r.swCls = r.sw ? 'on' : ''; r.static = !r.onClick; r.hasClick = !!r.onClick; r.chkCls = r.checked ? 'on' : '';
  r.pressed = r.sw === undefined ? undefined : !!r.sw;
  if (!r.acts && r.act) r.acts = [r.act];
  r.hasActs = !!(r.acts && r.acts.length);
  if (r.acts) r.acts = r.acts.map(a => Object.assign({ tone: '', cls: '' }, a, { aria: a.aria || (a.label + ': ' + r.title), hasIcon: !!a.icon, hasLabel: !!a.label && !a.iconOnly }));
  return r;
};
const G = (title, rows, aside) => ({ title: title, hasTitle: !!title, aside: aside || '', hasAside: !!aside, rows: rows });
const dtIT = iso => iso ? dIT(iso.slice(0, 10)).slice(0, 5) + ' alle ' + iso.slice(11, 16) : '';
const FREQ = { once: 'Una tantum', monthly: 'Ogni mese', bimonthly: 'Ogni 2 mesi', quarterly: 'Ogni 3 mesi', yearly: 'Ogni anno' };
const FREQ_M = { monthly: 1, bimonthly: 2, quarterly: 3, yearly: 12 };
const ACC_TYPE = { bank: 'Conto bancario', cash: 'Contanti', savings: 'Risparmio', credit: 'Carta di credito' };
const ACC_ICON = { bank: 'bank', cash: 'cash', savings: 'piggy', credit: 'card' };
const PRIO = { alta: 'Alta', media: 'Media', bassa: 'Bassa' };

Object.assign(Component.prototype, {
  seg(items, cur, fn) { return items.map(i => ({ label: i[1], on: cur === i[0], cls: cur === i[0] ? 'on' : '', onClick: () => fn(i[0]) })); },
  chipOf(label, on, fn, extra) { return Object.assign({ label: label, on: !!on, cls: on ? 'on' : '', onClick: fn }, extra || {}); },
  shiftMonth(n) { this.S.month = addM(this.S.month + '-01', n).slice(0, 7); this.rf(); },
  emptyB(icon, title, text, label, fn, cls) { return B('empty', { cls: cls || 'c12', icon: icon, title: title, text: text, hasCta: !!label, ctaLabel: label, onCta: fn }); },
  scopeSeg() { return B('seg', { cls: 'c12', items: this.seg([['famiglia', 'Famiglia'], ['personale', 'Solo io']], this.S.scope, v => { this.S.scope = v; this.rf(); }), aria: 'Perimetro dei dati' }); },
  monthCtl() { return B('month', { cls: 'c12', label: monthLabel(this.S.month), onPrev: () => this.shiftMonth(-1), onNext: () => this.shiftMonth(1) }); },

  /* ---------- righe di dominio ---------- */
  movRow(m) {
    const c = this.cat(m.cat), a = this.acct(m.acc), w = this.mem(m.who), tr = m.type === 'tr', planned = m.date > TODAY, sign = m.type === 'in' ? 1 : -1;
    const to = tr ? this.acct(m.to) : null;
    return ROW({
      lead: 'icon', icon: tr ? IC.transfer : (IC[c.icon] || IC.tag), t: tr ? 7 : c.t,
      title: m.desc || (tr ? 'Trasferimento' : c.name),
      sub: tr ? this.accName(m.acc) + ' → ' + this.accName(m.to) : c.name + ' · ' + this.accName(m.acc) + ' · ' + w.name,
      trail: tr ? this.money(m.amt) : this.money(sign * m.amt, { plus: sign > 0 }), trailCls: tr ? 'mute' : (sign > 0 ? 'pos' : ''),
      badge: planned ? 'Previsto' : (m.vis === 'me' ? 'Solo io' : ''), badgeTone: planned ? 'warn' : 'priv',
      onClick: () => this.openOv({ k: 'mov', id: m.id })
    });
  },
  occRow(o, noAct) {
    const b = this.billOf(o), bd = this.occBadge(o);
    return ROW({
      lead: 'date', d1: String(+o.due.slice(8)), d2: MESI3[+o.due.slice(5, 7) - 1].toUpperCase(), title: b.name,
      sub: (b.variable ? 'Importo variabile · ' : '') + b.provider + ' · ' + this.mem(b.assignee).name,
      trail: (b.variable && o.status === 'due' ? '~' : '') + this.money(o.status === 'paid' ? o.paidAmt : o.amt),
      badge: bd.label, badgeTone: bd.tone, onClick: () => this.openOv({ k: 'bill', id: o.id }),
      act: (o.status === 'due' && !noAct) ? { label: 'Paga', onClick: () => this.openForm('paga', { occ: o.id }) } : null
    });
  },
  evRow(e, withDate) {
    const parts = [this.evTime(e)]; if (e.place) parts.push(e.place);
    const who = e.who.map(w => this.mem(w).name).join(', ');
    return ROW({
      lead: withDate ? 'date' : 'icon', d1: String(+e.date.slice(8)), d2: MESI3[+e.date.slice(5, 7) - 1].toUpperCase(), icon: IC.calendar, t: e.t,
      title: e.title, sub: parts.join(' · '), trail: who, trailCls: 'mute small', badge: e.vis === 'me' ? 'Solo io' : '', badgeTone: 'priv',
      onClick: () => this.openOv({ k: 'event', id: e.base, date: e.date })
    });
  },
  taskRow(t) {
    const od = !t.done && t.due && t.due < TODAY, w = this.mem(t.who);
    const subs = t.sub.length ? ' · ' + t.sub.filter(s => s.done).length + '/' + t.sub.length + ' passaggi' : '';
    return ROW({
      lead: 'check', checked: t.done, checkLabel: (t.done ? 'Riapri: ' : 'Completa: ') + t.title, onCheck: () => this.toggleTask(t.id),
      title: t.title, titleCls: t.done ? 'done' : '',
      sub: t.done ? 'Completata da ' + this.mem(t.by).name + ' · ' + dtIT(t.at) : (t.due ? relDay(t.due) + ' · ' : '') + w.name + subs,
      badge: od ? 'In ritardo' : (!t.done && t.prio === 'alta' ? 'Priorità alta' : (t.vis === 'me' ? 'Solo io' : '')), badgeTone: od ? 'err' : (t.vis === 'me' && !(t.prio === 'alta') ? 'priv' : 'warn'),
      onClick: () => this.openOv({ k: 'task', id: t.id })
    });
  },
  docStatus(d) {
    if (!d.exp) return { label: 'Senza scadenza', tone: '' };
    const n = diffDays(d.exp, TODAY);
    if (n < 0) return { label: 'Scaduto', tone: 'err' };
    if (d.remind && n <= d.remind) return { label: 'In scadenza · ' + n + ' giorni', tone: 'warn' };
    return { label: 'Valido', tone: 'ok' };
  },
  docRow(d) {
    const st = this.docStatus(d);
    return ROW({
      lead: 'icon', icon: IC.file, t: { casa: 2, auto: 0, salute: 6, assicurazioni: 3 }[d.cat] || 7, title: d.title,
      sub: cap(d.cat) + ' · ' + this.mem(d.owner).name + (d.exp ? ' · scade il ' + dIT(d.exp) : ''),
      badge: st.label, badgeTone: st.tone, trail: d.vis === 'me' ? 'Solo io' : '', trailCls: 'mute small', onClick: () => this.openOv({ k: 'doc', id: d.id })
    });
  },
  budTile(cat, bd, month) {
    const c = this.cat(cat);
    return {
      icon: IC[c.icon] || IC.tag, t: c.t, title: c.name, value: this.money(bd.spent), valueSub: 'di ' + this.money(bd.tot, { nocents: true }) + (bd.carry ? ' (incl. riporto)' : ''),
      hasBar: true, pct: Math.min(100, Math.max(2, bd.pct || 0)), barTone: bd.tone, tone: bd.tone,
      pctLabel: Math.round(bd.pct) + '%', hasPct: true,
      foot: bd.left >= 0 ? 'Residuo ' + this.money(bd.left) : 'Oltre il budget di ' + this.money(-bd.left),
      tag: bd.tone === 'err' ? (bd.left < 0 ? 'Superato' : 'Limite raggiunto') : bd.tone === 'warn' ? 'A rischio' : '', hasTag: !!bd.tone,
      onClick: () => this.openForm('budget', { cat: cat, month: month || this.S.month })
    };
  },

  /* ================= OGGI ================= */
  pgOggi() {
    const f = this.fin(), me = this.me(), D = this.D, bl = [];
    const h = Number(new Intl.DateTimeFormat('it-IT', { timeZone: TZ, hour: 'numeric', hour12: false }).format(new Date())); const greet = h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera';
    bl.push(B('quick', {
      cls: 'c12 only-sm', items: [
        { label: 'Spesa', icon: IC.minus, onClick: () => this.openForm('spesa') }, { label: 'Evento', icon: IC.calendar, onClick: () => this.openForm('evento') },
        { label: 'Attività', icon: IC.list, onClick: () => this.openForm('attivita') }, { label: 'Lista', icon: IC.cart, onClick: () => { this.go('liste', 'liste'); } }]
    }));
    bl.push(this.metricsBlock(f));
    // scadenze
    const odT = D.tasks.filter(t => !t.done && t.due && t.due < TODAY && this.vis(t)).sort((a, b) => a.due < b.due ? -1 : 1);
    const odO = D.occ.filter(o => o.status === 'due' && o.due < TODAY);
    const todayT = D.tasks.filter(t => !t.done && t.due === TODAY && this.vis(t) && t.who === this.S.user);
    const nextO = D.occ.filter(o => o.status === 'due' && o.due >= TODAY).sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 3);
    const grp = [];
    if (odT.length || odO.length) grp.push(G('In ritardo', odO.map(o => this.occRow(o)).concat(odT.map(t => this.taskRow(t))), String(odT.length + odO.length)));
    if (nextO.length) grp.push(G('Pagamenti in arrivo', nextO.map(o => this.occRow(o)), 'Fino al ' + dIT(f.end).slice(0, 5)));
    if (!odT.length && !odO.length) bl.push(B('banner', { cls: 'c12', tone: 'ok', icon: IC.check, title: 'Nessuna scadenza arretrata', text: 'Tutto in ordine: puoi concentrarti sulla giornata.' }));
    if (grp.length) bl.push(B('list', { cls: 'c6', title: 'Scadenze', action: { label: 'Bollette', onClick: () => this.go('finanze', 'bollette') }, groups: grp }));
    // agenda
    const evT = this.eventsIn(TODAY, TODAY, false);
    const evN = this.eventsIn(addD(TODAY, 1), addD(TODAY, 14), false).slice(0, 4);
    const ag = [G('Oggi · ' + shortDate(TODAY), evT.length ? evT.map(e => this.evRow(e)) : [ROW({ lead: 'icon', icon: IC.check, t: 1, title: 'Nessun appuntamento oggi', sub: 'Giornata libera' })])];
    if (evN.length) ag.push(G('Prossimi giorni', evN.map(e => this.evRow(e, true))));
    bl.push(B('list', { cls: 'c6', title: 'Agenda', action: { label: 'Calendario', onClick: () => this.go('calendario') }, groups: ag }));
    // attività
    const mine = D.tasks.filter(t => !t.done && t.who === this.S.user && this.vis(t) && !(t.due && t.due < TODAY)).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1).slice(0, 4);
    bl.push(B('list', {
      cls: 'c6', title: 'Attività assegnate a me', action: { label: 'Tutte', onClick: () => this.go('liste', 'attivita') },
      groups: [G('', mine.length ? mine.map(t => this.taskRow(t)) : [ROW({ lead: 'icon', icon: IC.check, t: 1, title: 'Nessuna attività aperta', sub: 'Hai completato tutto.' })])]
    }));
    // budget a rischio
    if (this.S.scope === 'famiglia') {
      const risk = Object.keys(D.budgets[this.S.month] || {}).map(k => ({ k: k, b: this.bud(this.S.month, k) })).filter(x => x.b && x.b.tone).sort((a, b) => b.b.pct - a.b.pct);
      if (risk.length) bl.push(B('tiles', { cls: 'c6', title: 'Budget a rischio', action: { label: 'Budget', onClick: () => this.go('finanze', 'budget') }, items: risk.map(x => this.budTile(x.k, x.b)) }));
      else bl.push(B('banner', { cls: 'c6', tone: 'ok', icon: IC.check, title: 'Budget sotto controllo', text: 'Nessuna categoria ha superato la soglia di avviso.' }));
    }
    return { eyebrow: longDate(TODAY), title: greet + ', ' + me.name, faces: true, actions: [{ label: 'Aggiungi spesa', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('spesa') }], blocks: bl };
  },
  metricsBlock(f) {
    const cur = f.cur;
    return B('metrics', {
      cls: 'c12', title: 'Finanze', hasCtl: true, ctlLabel: monthLabel(this.S.month), onPrev: () => this.shiftMonth(-1), onNext: () => this.shiftMonth(1),
      items: [
        { label: this.S.scope === 'personale' ? 'Saldo personale' : 'Saldo complessivo', value: this.money(f.total), sub: 'Su ' + f.accs.length + (f.accs.length === 1 ? ' conto' : ' conti'), cls: 'lead-metric' },
        { label: 'Risultato del mese', value: this.money(cur.res, { plus: true }), sub: 'Entrate ' + this.money(cur.inc, { nocents: true }) + ' · Uscite ' + this.money(cur.out, { nocents: true }), tone: cur.res >= 0 ? 'pos' : 'neg' },
        { label: 'Disponibilità stimata', value: this.money(f.avail), sub: 'Fino al ' + dIT(f.end).slice(0, 5) + ' · come si calcola', hasInfo: true, infoLabel: 'Come si calcola la disponibilità stimata', onInfo: () => this.openOv({ k: 'avail' }) }
      ]
    });
  },

  /* ================= FINANZE ================= */
  pgFinanze() {
    const s = this.S.sub.finanze;
    const subs = [['panoramica', 'Panoramica'], ['movimenti', 'Movimenti'], ['conti', 'Conti'], ['budget', 'Budget'], ['bollette', 'Bollette'], ['obiettivi', 'Obiettivi'], ['report', 'Report']];
    let p = { eyebrow: 'Finanze', title: subs.find(x => x[0] === s)[1], blocks: [] };
    if (this.S.force === 'empty') { p.blocks = [this.emptyB(IC.wallet, 'Ancora nessun dato', 'Aggiungi la prima spesa o importa un file CSV per iniziare.', 'Aggiungi spesa', () => this.openForm('spesa'))]; }
    else p = Object.assign(p, ({ panoramica: () => this.pgFinPan(), movimenti: () => this.pgFinMov(), conti: () => this.pgFinConti(), budget: () => this.pgFinBudget(), bollette: () => this.pgFinBollette(), obiettivi: () => this.pgFinObiettivi(), report: () => this.pgFinReport() })[s]());
    p.sub = this.seg(subs, s, v => this.setSub('finanze', v));
    if (p.title === 'Panoramica') p.title = 'Finanze';
    return p;
  },
  pgFinPan() {
    const f = this.fin(), D = this.D, bl = [], sc = this.S.scope === 'personale';
    bl.push(this.scopeSeg());
    bl.push(this.metricsBlock(f));
    // disponibilità
    const rows = [
      ROW({ title: 'Saldo liquido', sub: sc ? 'Conti personali utilizzabili' : 'Conto comune + contanti', trail: this.money(f.liquid), onClick: () => this.go('finanze', 'conti') }),
      ROW({ title: 'Pagamenti previsti', sub: f.pendList.length + ' scadenze fino al ' + dIT(f.end), trail: this.money(-f.pend), trailCls: 'neg', onClick: () => this.go('finanze', 'bollette') })
    ];
    rows.push(ROW({ title: 'Fondi riservati', sub: 'Obiettivi su conti liquidi', trail: this.money(-f.reserved), trailCls: 'neg', onClick: () => this.go('finanze', 'obiettivi') }));
    rows.push(ROW({ title: 'Disponibilità stimata', titleCls: 'strong', trail: this.money(f.avail), trailCls: 'strong', cls: 'total' }));
    const illiquid = sc ? [] : this.famAccts().filter(a => !a.liquid);
    const illiquidFoot = !illiquid.length
      ? 'Le bollette già pagate non vengono sottratte di nuovo.'
      : (illiquid.length === 1
        ? illiquid[0].name + ' (' + this.money(this.accBal(illiquid[0])) + ') è escluso dal saldo liquido. Le bollette già pagate non vengono sottratte di nuovo.'
        : illiquid.map(a => a.name + ' (' + this.money(this.accBal(a)) + ')').join(', ') + ' sono esclusi dal saldo liquido. Le bollette già pagate non vengono sottratte di nuovo.');
    bl.push(B('list', {
      cls: 'c6', title: 'Quanto possiamo spendere', headSeg: this.seg([['month', 'Fine mese'], ['30', '30 giorni']], this.S.win, v => { this.S.win = v; this.rf(); }),
      groups: [G('', rows)], foot: sc ? '' : illiquidFoot, hasFoot: !sc
    }));
    // conti
    bl.push(B('list', {
      cls: 'c6', title: 'Saldo dei conti', action: { label: 'Gestisci', onClick: () => this.go('finanze', 'conti') },
      groups: [G('', f.accs.map(a => this.accRow(a)))]
    }));
    // donut
    const cats = Object.keys(f.cur.byCat).map(k => ({ k: k, v: f.cur.byCat[k] })).sort((a, b) => b.v - a.v);
    if (cats.length) {
      const tot = f.cur.out; let acc = 0; const stops = [];
      cats.forEach(c => { const a = acc / tot * 360; acc += c.v; const b2 = acc / tot * 360; stops.push(GHEX[this.cat(c.k).t] + ' ' + a.toFixed(2) + 'deg ' + b2.toFixed(2) + 'deg'); });
      bl.push(B('donut', {
        cls: 'c6', title: 'Spese per categoria', gradient: 'conic-gradient(' + stops.join(',') + ')', centerV: this.money(tot, { nocents: true }), centerL: 'Uscite del mese',
        alt: 'Distribuzione delle uscite: ' + cats.map(c => this.cat(c.k).name + ' ' + eur(c.v)).join(', '),
        legend: cats.map(c => ({ label: this.cat(c.k).name, t: this.cat(c.k).t, value: this.money(c.v), pct: tot > 0 ? Math.round(c.v / tot * 100) + '%' : '' }))
      }));
    } else bl.push(this.emptyB(IC.pie, 'Nessuna spesa in ' + monthLabel(this.S.month).toLowerCase(), 'Le spese del mese appariranno qui, divise per categoria.', 'Aggiungi spesa', () => this.openForm('spesa'), 'c6'));
    bl.push(this.trendBlock('c6', 6));
    // confronto
    const prevM = addM(this.S.month + '-01', -1).slice(0, 7);
    const allCats = Array.from(new Set(Object.keys(f.cur.byCat).concat(Object.keys(f.prev.byCat))));
    const cmp = allCats.map(k => {
      const a = f.cur.byCat[k] || 0, p = f.prev.byCat[k] || 0, d = a - p, c = this.cat(k);
      return ROW({ lead: 'icon', icon: IC[c.icon] || IC.tag, t: c.t, title: c.name, sub: MESI3[+this.S.month.slice(5) - 1] + ' ' + this.money(a, { nocents: true }) + ' · ' + MESI3[+prevM.slice(5) - 1] + ' ' + this.money(p, { nocents: true }), trail: p === 0 ? (a > 0 ? 'Nuova' : '—') : this.money(d, { plus: true, nocents: true }), trailCls: d > 0 ? 'neg' : d < 0 ? 'pos' : 'mute' });
    });
    bl.push(B('list', { cls: 'c6', title: 'Rispetto a ' + monthLabel(prevM).toLowerCase(), groups: [G('', cmp.length ? cmp : [ROW({ title: 'Nessun dato da confrontare', sub: 'Servono movimenti in almeno un mese.' })])], foot: 'Uscite totali: ' + this.money(f.cur.out) + ' contro ' + this.money(f.prev.out) + '.', hasFoot: true }));
    if (!sc) {
      const bk = Object.keys(D.budgets[this.S.month] || {});
      if (bk.length) bl.push(B('tiles', { cls: 'c6', title: 'Budget residui', action: { label: 'Budget', onClick: () => this.go('finanze', 'budget') }, items: bk.map(k => this.budTile(k, this.bud(this.S.month, k))) }));
      const nx = D.occ.filter(o => o.status === 'due').sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 3);
      bl.push(B('list', { cls: 'c6', title: 'Bollette imminenti', action: { label: 'Tutte', onClick: () => this.go('finanze', 'bollette') }, groups: [G('', nx.length ? nx.map(o => this.occRow(o)) : [ROW({ title: 'Nessuna bolletta in arrivo' })])] }));
    }
    return { actions: [{ label: 'Trasferisci', icon: IC.transfer, cls: 'secondary hide-sm', onClick: () => this.openForm('trasferimento') }, { label: 'Aggiungi spesa', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('spesa') }], blocks: bl };
  },
  accRow(a) {
    if (!a) return ROW({ title: 'Conto rimosso' });
    const bal = this.accBal(a);
    const sub = a.type === 'credit' ? 'Debito ' + this.money(Math.max(0, -bal)) + ' · disponibile ' + this.money(a.limit + bal) : (ACC_TYPE[a.type] + (a.liquid ? '' : ' · escluso dal liquido'));
    return ROW({ lead: 'icon', icon: IC[ACC_ICON[a.type]], t: { bank: 0, cash: 1, savings: 3, credit: 6 }[a.type], title: a.name, sub: sub, trail: this.money(bal), trailCls: bal < 0 ? 'neg' : '', badge: a.vis === 'me' ? 'Solo io' : '', badgeTone: 'priv', onClick: () => this.openOv({ k: 'acc', id: a.id }) });
  },
  trendBlock(cls, n) {
    const f = this.fin(); const cols = [];
    const movs = this.scopeMov(); const hist = this.S.scope === 'famiglia' ? this.D.history : [];
    const months = []; let m = addM(this.S.month + '-01', -(n - 1)).slice(0, 7);
    for (let i = 0; i < n; i++) { months.push(m); m = addM(m + '-01', 1).slice(0, 7); }
    months.forEach(mm => {
      const h = hist.find(x => x.m === mm); const fl = this.flows(movs, mm);
      cols.push({ label: MESI3[+mm.slice(5) - 1], inc: h ? h.inc : fl.inc, out: h ? h.out : fl.out });
    });
    return this.barsBlock(cls, 'Entrate e uscite · ultimi ' + n + ' mesi', cols);
  },
  barsBlock(cls, title, cols) {
    const mx = Math.max(1, ...cols.map(c => Math.max(c.inc, c.out)));
    return B('bars', {
      cls: cls, title: title, legend: [{ label: 'Entrate', k: 'in' }, { label: 'Uscite', k: 'out' }],
      cols: cols.map(c => ({ label: c.label, h1: Math.max(c.inc ? 3 : 0, Math.round(c.inc / mx * 100)), h2: Math.max(c.out ? 3 : 0, Math.round(c.out / mx * 100)), v1: this.money(c.inc, { nocents: true }), v2: this.money(c.out, { nocents: true }) })),
      table: cols.map(c => ({ label: c.label, text: 'Entrate ' + this.money(c.inc) + ' · Uscite ' + this.money(c.out) + ' · Risultato ' + this.money(c.inc - c.out, { plus: true }) }))
    });
  },

  /* ---------- Movimenti ---------- */
  filteredMov() {
    const F = this.S.fin; const q = F.q.trim().toLowerCase(); const month = this.S.month;
    let l = this.scopeMov().filter(m => {
      if (F.from || F.to) { if (F.from && m.date < F.from) return false; if (F.to && m.date > F.to) return false; }
      else if (m.date.slice(0, 7) !== month) return false;
      if (F.tipo !== 'all' && m.type !== F.tipo) return false;
      if (F.cat.length && F.cat.indexOf(m.cat) < 0) return false;
      if (F.acc.length && F.acc.indexOf(m.acc) < 0 && F.acc.indexOf(m.to) < 0) return false;
      if (F.who.length && F.who.indexOf(m.who) < 0) return false;
      if (q) { const hay = ((m.desc || '') + ' ' + this.cat(m.cat).name + ' ' + (m.note || '') + ' ' + eur(m.amt)).toLowerCase(); if (hay.indexOf(q) < 0) return false; }
      return true;
    });
    const so = F.sort;
    l.sort((a, b) => so === 'date-desc' ? (a.date < b.date ? 1 : a.date > b.date ? -1 : 0) : so === 'date-asc' ? (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) : so === 'amt-desc' ? b.amt - a.amt : a.amt - b.amt);
    return l;
  },
  toggleIn(arr, v) { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); this.rf(); },
  pgFinMov() {
    const F = this.S.fin, bl = [], sc = this.S.scope === 'personale';
    bl.push(this.scopeSeg()); bl.push(this.monthCtl());
    bl.push(B('search', { cls: 'c12', placeholder: 'Cerca per descrizione, categoria o importo', value: F.q, onInput: e => { F.q = e.target.value; this.rf(); }, onClear: () => { F.q = ''; this.rf(); }, hasValue: !!F.q, label: 'Cerca nei movimenti' }));
    const cats = this.D.cats.map(c => this.chipOf(c.name, F.cat.indexOf(c.id) >= 0, () => this.toggleIn(F.cat, c.id), { t: c.t, hasDot: true }));
    const accs = this.scopeAccts().map(a => this.chipOf(a.name, F.acc.indexOf(a.id) >= 0, () => this.toggleIn(F.acc, a.id)));
    const who = this.adults().map(m => this.chipOf(m.name, F.who.indexOf(m.id) >= 0, () => this.toggleIn(F.who, m.id), { t: m.t, hasDot: true }));
    const n = (F.tipo !== 'all' ? 1 : 0) + F.cat.length + F.acc.length + F.who.length + (F.from || F.to ? 1 : 0) + (F.sort !== 'date-desc' ? 1 : 0);
    bl.push(B('filters', {
      cls: 'c12', open: F.open, activeN: n, hasActive: n > 0, onToggle: () => { F.open = !F.open; this.rf(); },
      onReset: () => { Object.assign(F, { q: '', tipo: 'all', cat: [], acc: [], who: [], from: '', to: '', sort: 'date-desc' }); this.rf(); },
      from: F.from, to: F.to, onFrom: e => { F.from = e.target.value; this.rf(); }, onTo: e => { F.to = e.target.value; this.rf(); },
      groups: [
        { label: 'Tipo', chips: this.seg([['all', 'Tutti'], ['out', 'Spese'], ['in', 'Entrate'], ['tr', 'Trasferimenti']], F.tipo, v => { F.tipo = v; this.rf(); }).map(x => Object.assign(x, { cls: x.on ? 'on' : '' })) },
        { label: 'Categoria', chips: cats }, { label: 'Conto', chips: accs }, { label: 'Pagante', chips: who },
        { label: 'Ordina per', chips: [['date-desc', 'Data · recenti'], ['date-asc', 'Data · meno recenti'], ['amt-desc', 'Importo · alto'], ['amt-asc', 'Importo · basso']].map(i => this.chipOf(i[1], F.sort === i[0], () => { F.sort = i[0]; this.rf(); })) }
      ]
    }));
    const l = this.filteredMov();
    let inc = 0, out = 0; l.forEach(m => { if (m.date > TODAY) return; if (m.type === 'in') inc += m.amt; else if (m.type === 'out') out += m.amt; });
    if (!l.length) {
      bl.push(this.emptyB(IC.search, n || F.q ? 'Nessun movimento trovato' : 'Nessun movimento in ' + monthLabel(this.S.month).toLowerCase(),
        n || F.q ? 'Prova a cambiare o azzerare i filtri.' : 'Aggiungi una spesa o un\'entrata, oppure importa un file CSV.', n || F.q ? 'Azzera filtri' : 'Aggiungi spesa',
        n || F.q ? () => { Object.assign(F, { q: '', tipo: 'all', cat: [], acc: [], who: [], from: '', to: '', sort: 'date-desc' }); this.rf(); } : () => this.openForm('spesa')));
    } else {
      bl.push(B('banner', { cls: 'c12 slim', tone: '', icon: IC.list, title: l.length + (l.length === 1 ? ' movimento' : ' movimenti'), text: 'Entrate ' + this.money(inc, { plus: true }) + ' · Uscite ' + this.money(-out) + ' · Risultato ' + this.money(inc - out, { plus: true }) + ' (esclusi i trasferimenti e i movimenti previsti)' }));
      const groups = [];
      if (F.sort.indexOf('date') === 0) {
        const map = {}; l.forEach(m => { (map[m.date] = map[m.date] || []).push(m); });
        Object.keys(map).sort((a, b) => F.sort === 'date-desc' ? (a < b ? 1 : -1) : (a < b ? -1 : 1)).forEach(d => {
          const day = map[d].reduce((s, m) => s + (m.type === 'in' ? m.amt : m.type === 'out' ? -m.amt : 0), 0);
          groups.push(G(longDate(d) + (d > TODAY ? ' · previsto' : ''), map[d].map(m => this.movRow(m)), this.money(day, { plus: true })));
        });
      } else groups.push(G('Risultati', l.map(m => this.movRow(m))));
      bl.push(B('list', { cls: 'c12', groups: groups, table: true }));
    }
    return {
      actions: [{ label: 'Importa CSV', icon: IC.upload, cls: 'secondary hide-sm', onClick: () => this.openCsv() }, { label: 'Esporta', icon: IC.download, cls: 'secondary hide-sm', onClick: () => this.openOv({ k: 'export' }) }, { label: 'Aggiungi', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('spesa') }],
      blocks: bl, menuActions: true
    };
  },

  /* ---------- Conti ---------- */
  pgFinConti() {
    const f = this.fin(), bl = [], sc = this.S.scope === 'personale';
    bl.push(this.scopeSeg());
    bl.push(B('metrics', { cls: 'c12', items: [
      { label: 'Totale conti', value: this.money(f.total), sub: f.accs.length + ' conti', cls: 'lead-metric' },
      { label: 'Saldo liquido', value: this.money(f.liquid), sub: sc ? 'Conti personali' : 'Esclusi i conti di risparmio' },
      { label: 'Fondi riservati', value: this.money(f.reserved), sub: sc ? 'Non previsti' : 'Obiettivi su conti liquidi' }] }));
    bl.push(B('tiles', { cls: 'c12', items: f.accs.map(a => {
      const bal = this.accBal(a);
      return { icon: IC[ACC_ICON[a.type]], t: { bank: 0, cash: 1, savings: 3, credit: 6 }[a.type], title: a.name, value: this.money(bal), valueSub: ACC_TYPE[a.type], tone: bal < 0 ? 'err' : '',
        hasTag: !a.liquid || a.vis === 'me', tag: a.vis === 'me' ? 'Solo io' : 'Escluso dal liquido',
        hasBar: a.type === 'credit', pct: a.type === 'credit' ? Math.min(100, Math.max(2, (-bal) / a.limit * 100)) : 0, barTone: '', hasPct: false,
        foot: a.type === 'credit' ? 'Debito ' + this.money(Math.max(0, -bal)) + ' · disponibile ' + this.money(a.limit + bal) : 'Saldo iniziale ' + this.money(a.init) + ' al ' + dIT(a.ref), onClick: () => this.openOv({ k: 'acc', id: a.id }) };
    }) }));
    const arch = this.D.accounts.filter(a => a.archived && (a.vis !== 'me' || a.owner === this.S.user));
    if (arch.length) bl.push(B('list', { cls: 'c12', title: 'Archivio', groups: [G('', arch.map(a => ROW({ lead: 'icon', icon: IC[ACC_ICON[a.type]], t: 7, title: a.name, sub: 'Archiviato · i movimenti restano nello storico', act: { label: 'Ripristina', onClick: () => this.mutate(d => { d.accounts.find(x => x.id === a.id).archived = false; }, 'Conto ripristinato.') } })))] }));
    bl.push(B('banner', { cls: 'c12', tone: '', icon: IC.shield, title: 'Nessuna credenziale bancaria', text: 'Casa non si collega alle banche: i saldi partono dal saldo iniziale che indichi e si aggiornano con i movimenti registrati. Il pagamento di una carta di credito è un trasferimento, non una seconda spesa.' }));
    return { actions: [{ label: 'Trasferisci', icon: IC.transfer, cls: 'secondary hide-sm', onClick: () => this.openForm('trasferimento') }, { label: 'Nuovo conto', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('conto') }], blocks: bl };
  },

  /* ---------- Budget ---------- */
  pgFinBudget() {
    const bl = [], month = this.S.month, D = this.D;
    if (this.S.scope === 'personale') this.S.scope = 'famiglia';
    bl.push(this.monthCtl());
    const keys = Object.keys(D.budgets[month] || {});
    const prevM = addM(month + '-01', -1).slice(0, 7);
    if (!keys.length) {
      bl.push(this.emptyB(IC.target, 'Nessun budget per ' + monthLabel(month).toLowerCase(), D.budgets[prevM] ? 'Copia i limiti dal mese precedente oppure creane di nuovi.' : 'Imposta un limite mensile per le categorie che vuoi tenere d\'occhio.', D.budgets[prevM] ? 'Copia da ' + MESI[+prevM.slice(5) - 1] : 'Crea budget', D.budgets[prevM] ? () => this.copyBudget() : () => this.openForm('budget', { month: month })));
    } else {
      let P = 0, S = 0; keys.forEach(k => { const b = this.bud(month, k); P += b.tot; S += b.spent; });
      bl.push(B('metrics', { cls: 'c12', items: [{ label: 'Pianificato', value: this.money(P), sub: keys.length + ' categorie', cls: 'lead-metric' }, { label: 'Speso', value: this.money(S), sub: month === monthOf(TODAY) ? 'Fino a oggi' : 'Nel mese' }, { label: 'Residuo', value: this.money(P - S, { plus: false }), sub: P - S >= 0 ? 'Ancora disponibile nei budget' : 'Budget superato', tone: P - S >= 0 ? 'pos' : 'neg' }] }));
      // proiezione bollette
      const pend = {}; D.occ.filter(o => o.status === 'due' && monthOf(o.due) === month).forEach(o => { const c = this.billOf(o).cat; pend[c] = (pend[c] || 0) + o.amt; });
      const warn = keys.filter(k => pend[k] && this.bud(month, k).spent + pend[k] > this.bud(month, k).tot);
      if (warn.length) {
        const k = warn[0], b = this.bud(month, k);
        bl.push(B('banner', { cls: 'c12', tone: 'warn', icon: IC.alert, title: this.cat(k).name + ': con le bollette in arrivo supererai il budget', text: 'Previste ' + this.money(pend[k]) + ' non ancora contabilizzate: la spesa salirebbe a ' + this.money(b.spent + pend[k]) + ' su ' + this.money(b.tot, { nocents: true }) + '. Il budget è un limite di spesa, non denaro accantonato: i saldi dei conti non cambiano.' }));
      } else bl.push(B('banner', { cls: 'c12', tone: '', icon: IC.info, title: 'Budget non è denaro accantonato', text: 'Il budget è un limite di spesa per categoria. Per mettere da parte denaro usa gli obiettivi.' }));
      bl.push(B('tiles', { cls: 'c12', title: 'Categorie con budget', action: { label: 'Copia da ' + MESI3[+prevM.slice(5) - 1], onClick: () => this.copyBudget() }, items: keys.map(k => this.budTile(k, this.bud(month, k))) }));
    }
    const fl = this.flows(this.D.mov.filter(m => m.vis !== 'me'), month);
    const nob = Object.keys(fl.byCat).filter(k => !(D.budgets[month] || {})[k]);
    if (nob.length) bl.push(B('list', { cls: 'c12', title: 'Senza budget', groups: [G('', nob.map(k => { const c = this.cat(k); return ROW({ lead: 'icon', icon: IC[c.icon] || IC.tag, t: c.t, title: c.name, sub: 'Speso ' + this.money(fl.byCat[k]) + ' in assenza di limite', act: { label: 'Imposta', onClick: () => this.openForm('budget', { cat: k, month: month }) } }); }))] }));
    const free = D.cats.filter(c => c.kind === 'out' && !(D.budgets[month] || {})[c.id] && nob.indexOf(c.id) < 0);
    return { actions: [{ label: 'Nuovo limite', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('budget', { month: month }) }], blocks: bl, freeCats: free.length };
  },
  copyBudget() {
    const month = this.S.month, prevM = addM(month + '-01', -1).slice(0, 7);
    if (!this.D.budgets[prevM]) { this.toast('Il mese precedente non ha budget da copiare.'); return; }
    if (this.D.budgets[month] && Object.keys(this.D.budgets[month]).length) { this.openOv({ k: 'confirm', title: 'Sostituire i budget di ' + MESI[+month.slice(5) - 1] + '?', text: 'I limiti attuali verranno sostituiti con quelli di ' + MESI[+prevM.slice(5) - 1] + '. Potrai annullare subito dopo.', ok: 'Copia e sostituisci', onOk: () => { this.S.ov = null; this.mutate(d => { d.budgets[month] = clone(d.budgets[prevM]); }, 'Budget copiati da ' + MESI[+prevM.slice(5) - 1] + '.'); } }); return; }
    this.mutate(d => { d.budgets[month] = clone(d.budgets[prevM]); }, 'Budget copiati da ' + MESI[+prevM.slice(5) - 1] + '.');
  },

  /* ---------- Bollette ---------- */
  pgFinBollette() {
    const tab = this.S.fin.billTab, D = this.D, bl = [];
    const due = D.occ.filter(o => o.status === 'due');
    const cnt = { prossime: due.filter(o => o.due >= TODAY).length, arretrate: due.filter(o => o.due < TODAY).length, pagate: D.occ.filter(o => o.status === 'paid').length, ricorrenti: D.bills.length };
    bl.push(B('seg', { cls: 'c12', items: this.seg([['prossime', 'Prossime ' + cnt.prossime], ['arretrate', 'Arretrate ' + cnt.arretrate], ['pagate', 'Pagate'], ['ricorrenti', 'Ricorrenti']], tab, v => { this.S.fin.billTab = v; this.rf(); }), aria: 'Filtro bollette' }));
    const end = lastDay(monthOf(TODAY));
    if (tab === 'prossime') {
      const l = due.filter(o => o.due >= TODAY).sort((a, b) => a.due < b.due ? -1 : 1);
      if (!l.length) bl.push(this.emptyB(IC.repeat, 'Nessuna bolletta in arrivo', 'Aggiungi una bolletta o una scadenza ricorrente per ricevere i promemoria.', 'Nuova bolletta', () => this.openForm('bolletta')));
      else {
        const a = l.filter(o => o.due <= end), b = l.filter(o => o.due > end);
        const g = []; if (a.length) g.push(G('Entro fine mese', a.map(o => this.occRow(o)), this.money(a.reduce((s, o) => s + o.amt, 0))));
        if (b.length) g.push(G('Più avanti', b.map(o => this.occRow(o))));
        bl.push(B('list', { cls: 'c12', groups: g, table: true }));
      }
    } else if (tab === 'arretrate') {
      const l = due.filter(o => o.due < TODAY);
      if (!l.length) bl.push(this.emptyB(IC.check, 'Nessuna bolletta arretrata', 'Ottimo: tutte le scadenze passate risultano pagate.'));
      else bl.push(B('list', { cls: 'c12', groups: [G('', l.map(o => this.occRow(o)))], table: true }));
    } else if (tab === 'pagate') {
      const l = D.occ.filter(o => o.status === 'paid').sort((a, b) => a.paidDate < b.paidDate ? 1 : -1);
      if (!l.length) bl.push(this.emptyB(IC.check, 'Nessun pagamento registrato', 'Quando segni una bolletta come pagata comparirà qui.'));
      else bl.push(B('list', { cls: 'c12', groups: [G('', l.map(o => { const r = this.occRow(o); r.sub = 'Pagata il ' + dIT(o.paidDate) + ' · ' + (this.acct(o.acc) ? this.acct(o.acc).name : '') + ' · scadenza ' + dIT(o.due).slice(0, 5); return r; }))], table: true }));
    } else {
      if (!D.bills.length) bl.push(this.emptyB(IC.repeat, 'Nessuna ricorrenza', 'Le bollette periodiche compariranno qui.', 'Nuova bolletta', () => this.openForm('bolletta')));
      else bl.push(B('list', { cls: 'c12', groups: [G('', D.bills.map(b => {
        const nx = D.occ.filter(o => o.bill === b.id && o.status === 'due').sort((x, y) => x.due < y.due ? -1 : 1)[0]; const c = this.cat(b.cat);
        return ROW({ lead: 'icon', icon: IC[c.icon] || IC.tag, t: c.t, title: b.name, sub: FREQ[b.freq] + ' · ' + b.provider + (nx ? ' · prossima ' + dIT(nx.due).slice(0, 5) : ' · nessuna scadenza aperta'), trail: (b.variable ? '~' : '') + this.money(b.amt), chev: true, onClick: () => this.openOv({ k: 'series', id: b.id }) });
      }))] }));
    }
    return { actions: [{ label: 'Nuova bolletta', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('bolletta') }], blocks: bl };
  },

  /* ---------- Obiettivi ---------- */
  pgFinObiettivi() {
    const D = this.D, bl = [];
    if (!D.goals.length) bl.push(this.emptyB(IC.target, 'Nessun obiettivo', 'Metti da parte denaro per una vacanza, un fondo emergenze o una spesa importante.', 'Nuovo obiettivo', () => this.openForm('obiettivo')));
    else {
      const f = this.fin();
      bl.push(B('banner', { cls: 'c12', tone: '', icon: IC.info, title: 'Fondi riservati: ' + this.money(f.reserved), text: 'I fondi su conti liquidi restano sul conto ma non sono considerati disponibili. Quelli sul conto risparmio sono già esclusi dal saldo liquido e non vengono sottratti due volte.' }));
      bl.push(B('tiles', { cls: 'c12', items: D.goals.map(g => {
        const pct = g.target > 0 ? g.saved / g.target * 100 : null; const a = this.acct(g.acc);
        return { icon: IC.target, t: 4, title: g.name, value: this.money(g.saved), valueSub: 'di ' + this.money(g.target, { nocents: true }), hasBar: true, pct: Math.min(100, Math.max(2, pct || 0)), barTone: pct >= 100 ? 'ok' : '', hasPct: pct !== null, pctLabel: pct === null ? '' : Math.round(pct) + '%',
          foot: (a ? a.name : '') + (a && a.liquid ? ' · riservato' : ' · escluso dal liquido') + (g.date ? ' · entro il ' + dIT(g.date) : ''), onClick: () => this.openOv({ k: 'goal', id: g.id }) };
      }) }));
    }
    return { actions: [{ label: 'Nuovo obiettivo', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('obiettivo') }], blocks: bl };
  },

  /* ---------- Report ---------- */
  reportData() {
    const F = this.S.fin, movs = this.D.mov.filter(m => m.vis !== 'me'); let from, to;
    if (F.rep === 'mese') { from = this.S.month + '-01'; to = lastDay(this.S.month); }
    else if (F.rep === 'anno') { from = this.S.month.slice(0, 4) + '-01-01'; to = this.S.month.slice(0, 4) + '-12-31'; }
    else { from = F.repFrom; to = F.repTo; }
    const months = []; let m = from.slice(0, 7); while (m <= to.slice(0, 7) && months.length < 24) { months.push(m); m = addM(m + '-01', 1).slice(0, 7); }
    let inc = 0, out = 0; const byCat = {}, byAcc = {};
    const cols = months.map(mm => {
      const h = this.D.history.find(x => x.m === mm); const fl = this.flows(movs, mm);
      const i2 = h ? h.inc : fl.inc, o2 = h ? h.out : fl.out; inc += i2; out += o2;
      if (!h) Object.keys(fl.byCat).forEach(k => { byCat[k] = (byCat[k] || 0) + fl.byCat[k]; });
      return { label: MESI3[+mm.slice(5) - 1], inc: i2, out: o2 };
    });
    movs.forEach(mo => { if (mo.type === 'out' && mo.date >= from && mo.date <= to && mo.date <= TODAY) byAcc[mo.acc] = (byAcc[mo.acc] || 0) + mo.amt; });
    return { from: from, to: to, inc: inc, out: out, cols: cols, byCat: byCat, byAcc: byAcc, hasHist: months.some(mm => !!this.D.history.find(x => x.m === mm)) };
  },
  pgFinReport() {
    const F = this.S.fin, bl = [], r = this.reportData();
    this.S.scope = 'famiglia';
    bl.push(B('seg', { cls: 'c12', items: this.seg([['mese', 'Mese'], ['anno', 'Anno'], ['intervallo', 'Intervallo']], F.rep, v => { F.rep = v; this.rf(); }), aria: 'Periodo del report' }));
    if (F.rep === 'mese') bl.push(this.monthCtl());
    if (F.rep === 'intervallo') bl.push(B('dates', { cls: 'c12', from: F.repFrom, to: F.repTo, onFrom: e => { F.repFrom = e.target.value || F.repFrom; this.rf(); }, onTo: e => { F.repTo = e.target.value || F.repTo; this.rf(); } }));
    bl.push(B('metrics', { cls: 'c12', items: [{ label: 'Entrate', value: this.money(r.inc), sub: dIT(r.from).slice(0, 5) + ' – ' + dIT(r.to), cls: 'lead-metric' }, { label: 'Uscite', value: this.money(r.out), sub: 'Perimetro famiglia, senza trasferimenti' }, { label: 'Risultato', value: this.money(r.inc - r.out, { plus: true }), sub: r.inc > 0 ? 'Risparmiato ' + Math.round((r.inc - r.out) / r.inc * 100) + '% delle entrate' : 'Nessuna entrata nel periodo', tone: r.inc - r.out >= 0 ? 'pos' : 'neg' }] }));
    if (r.cols.length) bl.push(this.barsBlock('c6', 'Andamento mensile', r.cols));
    // budget vs reale
    if (F.rep === 'mese') {
      const keys = Object.keys(this.D.budgets[this.S.month] || {});
      bl.push(B('list', { cls: 'c6', title: 'Budget e spesa reale', groups: [G('', keys.length ? keys.map(k => { const b = this.bud(this.S.month, k), c = this.cat(k); return ROW({ lead: 'icon', icon: IC[c.icon] || IC.tag, t: c.t, title: c.name, sub: 'Budget ' + this.money(b.tot, { nocents: true }) + ' · speso ' + this.money(b.spent), trail: this.money(b.left, { plus: true }), trailCls: b.left < 0 ? 'neg' : 'pos', badge: b.tone === 'err' ? 'Oltre il limite' : b.tone === 'warn' ? 'A rischio' : '', badgeTone: b.tone }); }) : [ROW({ title: 'Nessun budget nel mese', sub: 'Imposta i limiti dalla sezione Budget.' })])] }));
    }
    const cats = Object.keys(r.byCat).map(k => ({ k: k, v: r.byCat[k] })).sort((a, b) => b.v - a.v);
    if (cats.length) {
      const tot = cats.reduce((s, c) => s + c.v, 0); let acc = 0; const stops = [];
      cats.forEach(c => { const a = acc / tot * 360; acc += c.v; stops.push(GHEX[this.cat(c.k).t] + ' ' + a.toFixed(2) + 'deg ' + (acc / tot * 360).toFixed(2) + 'deg'); });
      bl.push(B('donut', { cls: 'c6', title: 'Categorie (dati dettagliati)', gradient: 'conic-gradient(' + stops.join(',') + ')', centerV: this.money(tot, { nocents: true }), centerL: 'Uscite', alt: 'Uscite per categoria: ' + cats.map(c => this.cat(c.k).name + ' ' + eur(c.v)).join(', '), legend: cats.map(c => ({ label: this.cat(c.k).name, t: this.cat(c.k).t, value: this.money(c.v), pct: Math.round(c.v / tot * 100) + '%' })) }));
    }
    const accs = Object.keys(r.byAcc).map(k => ({ k: k, v: r.byAcc[k] }));
    if (accs.length) bl.push(B('list', { cls: 'c6', title: 'Uscite per conto', groups: [G('', accs.map(a => { const acc = this.acct(a.k) || { type: 'bank', name: 'Conto rimosso' }; return ROW({ lead: 'icon', icon: IC[ACC_ICON[acc.type] || IC.bank], t: 7, title: acc.name, trail: this.money(a.v) }); }))] }));
    if (r.hasHist) bl.push(B('banner', { cls: 'c12', tone: '', icon: IC.info, title: 'Storico sintetico', text: 'Per i mesi precedenti a ottobre 2026 sono disponibili solo i totali di entrate e uscite, senza dettaglio per categoria.' }));
    bl.push(B('banner', { cls: 'c12', tone: '', icon: IC.users, title: 'Nessuna classifica tra familiari', text: 'I report mostrano categorie e conti, non confronti tra le persone.' }));
    return { actions: [{ label: 'Esporta', icon: IC.download, cls: 'secondary', onClick: () => this.openOv({ k: 'export' }) }], blocks: bl };
  }
});

/* =====================================================================
   CASA · Calendario, Liste, Famiglia, Impostazioni
   ===================================================================== */
const HOUR0 = 7, HOUR1 = 22, HPX = 48;
const THEMES = [['chiaro', 'Chiaro'], ['scuro', 'Scuro'], ['sistema', 'Sistema']];

Object.assign(Component.prototype, {
  /* ================= CALENDARIO ================= */
  calShift(n) {
    const c = this.S.cal, v = this.S.sub.calendario;
    c.date = v === 'mese' ? addM(c.date, n) : v === 'settimana' ? addD(c.date, 7 * n) : v === 'agenda' ? addD(c.date, 14 * n) : addD(c.date, n);
    c.sel = c.date; this.rf();
  },
  billsOn(from, to) { return this.S.cal.overlay ? this.D.occ.filter(o => o.status === 'due' && o.due >= from && o.due <= to) : []; },
  finRow(o) {
    const b = this.billOf(o);
    return ROW({ lead: 'icon', icon: IC.wallet, t: 7, title: 'Scadenza: ' + b.name, sub: 'Da pagare · ' + this.money(o.amt), cls: 'fin', badge: 'Finanze', badgeTone: '', onClick: () => this.openOv({ k: 'bill', id: o.id }) });
  },
  pgCal() {
    const c = this.S.cal, view = this.S.sub.calendario, bl = [];
    const subs = [['mese', 'Mese'], ['settimana', 'Settimana'], ['giorno', 'Giorno'], ['agenda', 'Agenda']];
    let label; const ws = addD(c.date, -dow(c.date));
    if (view === 'mese') label = monthLabel(c.date.slice(0, 7));
    else if (view === 'settimana') { const we = addD(ws, 6); label = (+ws.slice(8)) + (ws.slice(5, 7) !== we.slice(5, 7) ? ' ' + MESI3[+ws.slice(5, 7) - 1] : '') + ' – ' + (+we.slice(8)) + ' ' + MESI[+we.slice(5, 7) - 1] + ' ' + we.slice(0, 4); }
    else if (view === 'giorno') label = longDate(c.date) + ' ' + c.date.slice(0, 4);
    else label = 'Dal ' + dIT(c.date).slice(0, 5) + ' per 30 giorni';
    bl.push(B('calnav', { cls: 'c12', label: label, onPrev: () => this.calShift(-1), onNext: () => this.calShift(1), onToday: () => { c.date = TODAY; c.sel = TODAY; this.rf(); }, date: c.date, onDate: e => { if (e.target.value) { c.date = e.target.value; c.sel = c.date; this.rf(); } } }));
    const chips = this.adults().concat(this.D.members.filter(m => m.child)).map(m => this.chipOf(m.name, c.who.indexOf(m.id) >= 0, () => this.toggleIn(c.who, m.id), { t: m.t, hasDot: true }));
    chips.push(this.chipOf('Condivisi', c.kinds.indexOf('famiglia') >= 0, () => this.toggleIn(c.kinds, 'famiglia'), { hasIcon: true, icon: IC.users }));
    chips.push(this.chipOf('Solo io', c.kinds.indexOf('personale') >= 0, () => this.toggleIn(c.kinds, 'personale'), { hasIcon: true, icon: IC.lock }));
    chips.push(this.chipOf('Scadenze', c.overlay, () => { c.overlay = !c.overlay; this.rf(); }, { hasIcon: true, icon: IC.wallet }));
    bl.push(B('chips', { cls: 'c12', items: chips, aria: 'Filtri calendario' }));
    if (view === 'mese') {
      const m1 = c.date.slice(0, 7) + '-01', start = addD(m1, -dow(m1)), end = addD(start, 41);
      const evs = this.eventsIn(start, end, true), bills = this.billsOn(start, end);
      const cells = [];
      for (let i = 0; i < 42; i++) {
        const date = addD(start, i), es = evs.filter(e => e.date === date), bs = bills.filter(o => o.due === date);
        const items = es.slice(0, 3).map(e => ({ title: e.title, t: e.t, cls: e.allDay ? 'allday' : '' }));
        if (items.length < 3) bs.slice(0, 3 - items.length).forEach(o => items.push({ title: this.billOf(o).name, t: 7, cls: 'fin' }));
        const n = es.length + bs.length;
        const ts = Array.from(new Set(es.map(e => e.t))).slice(0, 3).map(t => ({ t: t })); if (bs.length && ts.length < 3) ts.push({ t: 7 });
        cells.push({ day: +date.slice(8), label: longDate(date) + (n ? ', ' + n + (n === 1 ? ' impegno' : ' impegni') : ', nessun impegno'), cls: [date.slice(0, 7) !== c.date.slice(0, 7) ? 'other' : '', date === TODAY ? 'today' : '', date === c.sel ? 'sel' : '', i % 7 > 4 ? 'we' : ''].join(' '), evs: items, more: n > 3 ? '+' + (n - 3) : '', hasMore: n > 3, dots: ts, onClick: () => { c.sel = date; if (date.slice(0, 7) !== c.date.slice(0, 7)) c.date = date; this.rf(); } });
      }
      bl.push(B('cal', { cls: 'c8', weekdays: GG3, cells: cells }));
      const es = evs.filter(e => e.date === c.sel), bs = bills.filter(o => o.due === c.sel);
      const rows = es.map(e => this.evRow(e)).concat(bs.map(o => this.finRow(o)));
      bl.push(B('list', { cls: 'c4', title: longDate(c.sel), action: { label: 'Aggiungi', onClick: () => this.openForm('evento', { date: c.sel }) }, groups: [G('', rows.length ? rows : [ROW({ lead: 'icon', icon: IC.calendar, t: 7, title: 'Nessun impegno', sub: c.sel === TODAY ? 'Oggi è libero.' : 'Giornata libera.' })])] }));
    } else if (view === 'settimana' || view === 'giorno') {
      const days = view === 'giorno' ? [c.date] : [0, 1, 2, 3, 4, 5, 6].map(i => addD(ws, i));
      bl.push(this.hoursBlock(days));
    } else {
      const to = addD(c.date, 30), evs = this.eventsIn(c.date, to, true), bills = this.billsOn(c.date, to);
      const dates = Array.from(new Set(evs.map(e => e.date).concat(bills.map(o => o.due)))).sort();
      if (!dates.length) bl.push(this.emptyB(IC.calendar, 'Nessun impegno nei prossimi 30 giorni', 'Aggiungi un evento condiviso o cambia i filtri dei familiari.', 'Nuovo evento', () => this.openForm('evento')));
      else bl.push(B('list', { cls: 'c12', groups: dates.map(d => G(relDay(d) === 'Oggi' || relDay(d) === 'Domani' ? relDay(d) + ' · ' + shortDate(d) : longDate(d), evs.filter(e => e.date === d).map(e => this.evRow(e)).concat(bills.filter(o => o.due === d).map(o => this.finRow(o))))) }));
    }
    return { eyebrow: 'Calendario', title: 'Calendario', sub: this.seg(subs, view, v => this.setSub('calendario', v)), actions: [{ label: 'Collega calendari', icon: IC.link, cls: 'secondary hide-sm', onClick: () => { this.S.fam.page = 'connessioni'; this.go('famiglia', 'impostazioni'); } }, { label: 'Nuovo evento', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('evento', { date: this.S.cal.sel }) }], blocks: bl };
  },
  hoursBlock(days) {
    const evsAll = this.eventsIn(days[0], days[days.length - 1], true), bills = this.billsOn(days[0], days[days.length - 1]);
    const nowM = new Date().getHours() * 60 + new Date().getMinutes();
    const cols = days.map(d => {
      const es = evsAll.filter(e => e.date === d), timed = es.filter(e => !e.allDay);
      const lanes = []; const place = timed.map(e => {
        const s = tmin(e.start), en = tmin(e.end); let ln = lanes.findIndex(x => x <= s); if (ln < 0) { ln = lanes.length; lanes.push(en); } else lanes[ln] = en; return { e: e, ln: ln, s: s, en: en };
      });
      const L = Math.max(1, lanes.length);
      const out = place.map(p => ({
        title: p.e.title, t: p.e.t, time: p.e.start + '–' + p.e.end, top: Math.max(0, (p.s - HOUR0 * 60) / 60 * HPX), h: Math.max(26, (p.en - p.s) / 60 * HPX - 2),
        l: p.ln * (100 / L), w: 100 / L - 1, onClick: () => this.openOv({ k: 'event', id: p.e.base, date: d }), aria: p.e.title + ', ' + p.e.start + '–' + p.e.end
      }));
      const ad = es.filter(e => e.allDay).map(e => ({ title: e.title, t: e.t, onClick: () => this.openOv({ k: 'event', id: e.base, date: d }) })).concat(bills.filter(o => o.due === d).map(o => ({ title: 'Scadenza: ' + this.billOf(o).name, t: 7, onClick: () => this.openOv({ k: 'bill', id: o.id }) })));
      return { wd: GG3[dow(d)], dn: +d.slice(8), cls: (d === TODAY ? 'today ' : '') + (d === this.S.cal.sel ? 'sel' : ''), evs: out, ad: ad, hasAd: ad.length > 0, now: d === TODAY && nowM >= HOUR0 * 60 && nowM <= HOUR1 * 60, nowTop: (nowM - HOUR0 * 60) / 60 * HPX, onHead: () => { this.S.cal.sel = d; this.S.cal.date = d; this.S.sub.calendario = 'giorno'; this.rf(); }, onSlot: () => { this.openForm('evento', { date: d }); } };
    });
    const hours = []; for (let h = HOUR0; h < HOUR1; h++) hours.push({ l: pad(h) + ':00', i: h - HOUR0 });
    return B('hours', { cls: 'c12', cols: cols, hours: hours, hasAllDay: cols.some(c => c.hasAd), single: days.length === 1, n: days.length, bodyH: (HOUR1 - HOUR0) * HPX });
  },

  /* ================= LISTE ================= */
  taskBuckets(l) {
    const g = { 'In ritardo': [], 'Oggi': [], 'Domani': [], 'Questa settimana': [], 'Più avanti': [], 'Senza scadenza': [] };
    l.forEach(t => {
      if (!t.due) g['Senza scadenza'].push(t); else if (t.due < TODAY) g['In ritardo'].push(t); else if (t.due === TODAY) g['Oggi'].push(t);
      else if (t.due === addD(TODAY, 1)) g['Domani'].push(t); else if (t.due <= addD(TODAY, 7)) g['Questa settimana'].push(t); else g['Più avanti'].push(t);
    });
    return Object.keys(g).filter(k => g[k].length).map(k => G(k, g[k].sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1).map(t => this.taskRow(t)), String(g[k].length)));
  },
  pgListe() {
    if (this.S.lst.open) return this.pgListDetail();
    const sub = this.S.sub.liste, L = this.S.lst, D = this.D, bl = [];
    const subs = [['attivita', 'Attività'], ['liste', 'Liste']];
    if (sub === 'attivita') {
      const all = D.tasks.filter(t => this.vis(t)); const u = this.S.user;
      const f = {
        mie: t => !t.done && t.who === u, tutte: t => !t.done, oggi: t => !t.done && t.due === TODAY, prossime: t => !t.done && t.due && t.due > TODAY,
        ritardo: t => !t.done && t.due && t.due < TODAY, completate: t => t.done
      };
      const views = [['mie', 'Mie'], ['tutte', 'Tutte'], ['oggi', 'Oggi'], ['prossime', 'Prossime'], ['ritardo', 'In ritardo'], ['completate', 'Completate']];
      bl.push(B('chips', { cls: 'c12', items: views.map(v => this.chipOf(v[1] + ' ' + all.filter(f[v[0]]).length, L.tv === v[0], () => { L.tv = v[0]; this.rf(); })), aria: 'Vista attività' }));
      const who = [this.chipOf('Tutti', !L.tw, () => { L.tw = ''; this.rf(); })].concat(D.members.map(m => this.chipOf(m.name, L.tw === m.id, () => { L.tw = L.tw === m.id ? '' : m.id; this.rf(); }, { t: m.t, hasDot: true })));
      const pr = [this.chipOf('Ogni priorità', !L.tp, () => { L.tp = ''; this.rf(); })].concat(['alta', 'media', 'bassa'].map(p => this.chipOf(PRIO[p], L.tp === p, () => { L.tp = L.tp === p ? '' : p; this.rf(); })));
      bl.push(B('chips', { cls: 'c12 quiet', items: who.concat(pr), aria: 'Filtri assegnatario e priorità' }));
      let l = all.filter(f[L.tv]).filter(t => (!L.tw || t.who === L.tw) && (!L.tp || t.prio === L.tp));
      if (!l.length) {
        const msg = { mie: ['Nessuna attività per te', 'Hai finito tutto: bel lavoro.'], tutte: ['Nessuna attività aperta', 'Crea la prima attività e assegnala a qualcuno.'], oggi: ['Niente in scadenza oggi', 'Puoi guardare le attività prossime.'], prossime: ['Nessuna attività in programma', 'Aggiungi una scadenza futura.'], ritardo: ['Nessuna attività in ritardo', 'Tutto è in regola.'], completate: ['Nessuna attività completata', 'Le attività completate appariranno qui con chi le ha chiuse.'] }[L.tv];
        bl.push(this.emptyB(IC.check, msg[0], msg[1], 'Nuova attività', () => this.openForm('attivita')));
      } else if (L.tv === 'completate') bl.push(B('list', { cls: 'c12', groups: [G('', l.sort((a, b) => (a.at || '') < (b.at || '') ? 1 : -1).map(t => this.taskRow(t)))] }));
      else bl.push(B('list', { cls: 'c12', groups: this.taskBuckets(l) }));
    } else {
      const ls = D.lists.filter(x => this.vis(x));
      if (!ls.length) bl.push(this.emptyB(IC.cart, 'Nessuna lista', 'Crea la lista della spesa o una checklist per il prossimo viaggio.', 'Nuova lista', () => this.openForm('lista')));
      else bl.push(B('tiles', { cls: 'c12', items: ls.map(x => {
        const tot = x.items.length, dn = x.items.filter(i => i.done).length;
        return { icon: IC[{ spesa: 'cart', casa: 'home', viaggio: 'mapfold' }[x.kind] || 'list'], t: { spesa: 1, casa: 2, viaggio: 0 }[x.kind] || 3, title: x.name, value: dn + '/' + tot, valueSub: 'completate', hasBar: tot > 0, pct: tot ? Math.max(2, dn / tot * 100) : 0, barTone: tot && dn === tot ? 'ok' : '', hasPct: false, foot: x.vis === 'me' ? 'Solo io' : 'Condivisa con la famiglia', onClick: () => { L.open = x.id; L.showDone = false; this._scroll = true; this.rf(); } };
      }) }));
    }
    return { eyebrow: 'Liste', title: 'Liste e attività', sub: this.seg(subs, sub, v => { this.S.lst.open = null; this.setSub('liste', v); }), actions: [sub === 'attivita' ? { label: 'Nuova attività', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('attivita') } : { label: 'Nuova lista', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('lista') }], blocks: bl };
  },
  pgListDetail() {
    const L = this.S.lst, l = this.D.lists.find(x => x.id === L.open);
    if (!l) { L.open = null; return this.pgListe(); }
    const bl = [], act = l.items.filter(i => !i.done), dn = l.items.filter(i => i.done);
    if (L.conflict && L.conflict.list === l.id) {
      const cf = L.conflict;
      bl.push(B('banner', { cls: 'c12', tone: 'warn', icon: IC.alert, title: 'Sam ha modificato «' + cf.orig + '» mentre lo modificavi', text: 'Sam: «' + cf.theirs + '» · Tu: «' + cf.mine + '». Scegli quale versione tenere: nessun testo andrà perso.', actions: [
        { label: 'Tieni la mia', onClick: () => this.resolveConflict('mine') }, { label: 'Usa quella di Sam', onClick: () => this.resolveConflict('theirs') }, { label: 'Tieni entrambe', onClick: () => this.resolveConflict('both') }] }));
    }
    bl.push(B('progress', { cls: 'c12', label: dn.length + ' di ' + l.items.length + ' completate', pct: l.items.length ? dn.length / l.items.length * 100 : 0, text: act.length ? 'Ancora ' + act.length + (act.length === 1 ? ' voce' : ' voci') : 'Tutto fatto!' }));
    if (!L.sec || l.sections.indexOf(L.sec) < 0) L.sec = l.sections[0];
    bl.push(B('add', { cls: 'c12', value: L.add, qty: L.addQty, placeholder: 'Aggiungi una voce…', onInput: e => { L.add = e.target.value; this.rf(); }, onQty: e => { L.addQty = e.target.value; this.rf(); }, onAdd: () => this.addItem(l.id), disabled: !L.add.trim(), sections: l.sections.map(s => this.chipOf(s, L.sec === s, () => { L.sec = s; this.rf(); })), hasSecs: l.sections.length > 1, hasQty: l.kind === 'spesa' }));
    if (!l.items.length) bl.push(this.emptyB(IC.list, 'La lista è vuota', 'Scrivi una voce qui sopra e premi Invio.'));
    const groups = [];
    l.sections.forEach(s => {
      const its = act.filter(i => i.sec === s); if (!its.length) return;
      groups.push(G(l.sections.length > 1 ? s : '', its.map((i, ix) => this.itemRow(l, i, its, ix)), String(its.length)));
    });
    const orphan = act.filter(i => l.sections.indexOf(i.sec) < 0); if (orphan.length) groups.push(G('Altro', orphan.map((i, ix) => this.itemRow(l, i, orphan, ix))));
    if (groups.length) bl.push(B('list', { cls: 'c12', groups: groups }));
    if (dn.length) bl.push(B('list', { cls: 'c12', title: 'Completate (' + dn.length + ')', action: { label: L.showDone ? 'Nascondi' : 'Mostra', onClick: () => { L.showDone = !L.showDone; this.rf(); } }, groups: L.showDone ? [G('', dn.map(i => ROW({
      lead: 'check', checked: true, checkLabel: 'Riapri: ' + i.t, onCheck: () => this.toggleItem(l.id, i.id), title: i.t, titleCls: 'done', sub: 'Spuntata da ' + this.mem(i.by).name + ' · ' + dtIT(i.at), act: { label: 'Ripristina', onClick: () => this.toggleItem(l.id, i.id) }
    })))] : [] }));
    if (l.kind === 'spesa') bl.push(B('banner', { cls: 'c12', tone: '', icon: IC.info, title: 'Spuntare non registra una spesa', text: 'Gli acquisti spuntati restano nella lista e non incidono su saldi o budget finché non registri la spesa.', actions: [{ label: 'Registra la spesa', onClick: () => this.openForm('spesa', { cat: 'alimentari' }) }] }));
    return { eyebrow: l.vis === 'me' ? 'Solo io' : 'Condivisa con la famiglia', title: l.name, back: { label: 'Liste', onClick: () => { L.open = null; this._scroll = true; this.rf(); } }, actions: [{ label: L.reorder ? 'Fine' : 'Riordina', icon: IC.sliders, cls: 'secondary', onClick: () => { L.reorder = !L.reorder; this.rf(); } }, { label: 'Altro', icon: IC.dots, cls: 'secondary', onClick: () => this.openOv({ k: 'listmenu', id: l.id }) }], blocks: bl, noSub: true };
  },
  itemRow(l, i, arr, ix) {
    const L = this.S.lst;
    return ROW({
      lead: 'check', checked: false, checkLabel: 'Segna come presa: ' + i.t, onCheck: () => this.toggleItem(l.id, i.id), title: i.t, sub: i.qty ? i.qty + (i.unit ? ' ' + i.unit : '') : '',
      onClick: () => this.openForm('voce', { list: l.id, item: i.id }),
      acts: L.reorder ? [{ icon: IC.chevU, iconOnly: true, aria: 'Sposta su: ' + i.t, onClick: () => this.moveItem(l.id, i.id, -1), cls: ix === 0 ? 'dis' : '' }, { icon: IC.chevD, iconOnly: true, aria: 'Sposta giù: ' + i.t, onClick: () => this.moveItem(l.id, i.id, 1), cls: ix === arr.length - 1 ? 'dis' : '' }] : null
    });
  },

  /* ================= FAMIGLIA ================= */
  pgFamiglia() {
    const s = this.S.sub.famiglia, subs = [['membri', 'Membri'], ['documenti', 'Documenti'], ['impostazioni', 'Impostazioni'], ['cestino', 'Cestino']];
    let p;
    if (s === 'membri') p = this.pgMembri(); else if (s === 'documenti') p = this.pgDocs(); else if (s === 'cestino') p = this.pgTrash(); else p = this.pgSettings();
    p.sub = this.seg(subs, s, v => { this.S.fam.page = null; this.setSub('famiglia', v); });
    p.eyebrow = this.D.settings.family;
    return p;
  },
  roleLabel(m) { return m.role === 'admin' ? 'Amministratore' : m.child ? 'Profilo figlio · senza accesso' : 'Membro'; },
  pgMembri() {
    const D = this.D, bl = [], admin = this.isAdmin();
    bl.push(B('list', { cls: 'c6', title: 'Membri', groups: [G('', D.members.map(m => { const mm = this.mem(m.id); return ROW({ lead: 'avatar', t: m.t, initials: mm.ini, title: m.name + (m.id === this.S.user ? ' (tu)' : ''), sub: this.roleLabel(m) + (m.email ? ' · ' + m.email : ''), chev: true, onClick: () => this.openOv({ k: 'member', id: m.id }) }); }))] }));
    const inv = D.invites.filter(i => i.status !== 'revoked');
    bl.push(B('list', { cls: 'c6', title: 'Inviti', groups: [G('', inv.length ? inv.map(i => {
      const n = diffDays(i.exp, TODAY), exp = n < 0;
      return ROW({ lead: 'icon', icon: IC.mail, t: exp ? 7 : 0, title: i.email, sub: (i.role === 'admin' ? 'Amministratore' : 'Membro') + ' · ' + (exp ? 'invito scaduto il ' + dIT(i.exp) : 'scade il ' + dIT(i.exp) + ' (' + (n === 0 ? 'oggi' : 'tra ' + n + ' giorni') + ')'), badge: exp ? 'Scaduto' : 'In attesa', badgeTone: exp ? 'err' : 'warn',
        acts: admin ? [{ label: 'Copia link', onClick: () => this.copyInvite(i) }, { label: 'Revoca', tone: 'danger', onClick: () => this.revokeInvite(i) }] : null });
    }) : [ROW({ lead: 'icon', icon: IC.mail, t: 7, title: 'Nessun invito in sospeso', sub: admin ? 'Invita un adulto per condividere l\'app.' : 'Solo gli amministratori possono invitare.' })])] }));
    bl.push(B('banner', { cls: 'c12', tone: '', icon: IC.lock, title: 'Privacy tra membri', text: 'L\'amministratore gestisce membri e inviti, ma non vede automaticamente gli elementi «Solo io» degli altri: spese, attività, eventi, documenti e liste personali restano visibili solo al proprietario, anche nella ricerca e nei totali condivisi.' }));
    return { title: 'Famiglia', actions: admin ? [{ label: 'Profilo figlio', icon: IC.user, cls: 'secondary hide-sm', onClick: () => this.openForm('figlio') }, { label: 'Invita', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('invito') }] : [], blocks: bl };
  },
  pgDocs() {
    const D = this.D, F = this.S.fam, bl = [];
    const cats = [['tutti', 'Tutti'], ['casa', 'Casa'], ['auto', 'Auto'], ['salute', 'Salute'], ['assicurazioni', 'Assicurazioni']];
    bl.push(B('chips', { cls: 'c12', items: cats.map(c => this.chipOf(c[1], F.doc === c[0], () => { F.doc = c[0]; this.rf(); })), aria: 'Categorie documenti' }));
    const l = D.docs.filter(d => this.vis(d) && (F.doc === 'tutti' || d.cat === F.doc)).sort((a, b) => (a.exp || '9') < (b.exp || '9') ? -1 : 1);
    if (!l.length) bl.push(this.emptyB(IC.file, 'Nessun documento', 'Salva polizze, libretti e garanzie con data di scadenza e promemoria.', 'Aggiungi documento', () => this.openForm('documento')));
    else {
      const soon = l.filter(d => { const s = this.docStatus(d); return s.tone === 'warn' || s.tone === 'err'; });
      if (soon.length) bl.push(B('banner', { cls: 'c12', tone: 'warn', icon: IC.alert, title: soon.length + (soon.length === 1 ? ' documento in scadenza' : ' documenti in scadenza'), text: soon.map(d => d.sensitive && false ? '' : d.title).join(' · ') }));
      bl.push(B('list', { cls: 'c12', groups: [G('', l.map(d => this.docRow(d)))] }));
    }
    return { title: 'Documenti', actions: [{ label: 'Aggiungi documento', icon: IC.plus, cls: 'primary hide-sm', onClick: () => this.openForm('documento') }], blocks: bl };
  },
  pgTrash() {
    const D = this.D, bl = [], ret = D.settings.retention;
    const l = D.trash.filter(t => t.vis !== 'me' || t.owner === this.S.user);
    bl.push(B('banner', { cls: 'c12', tone: '', icon: IC.info, title: 'Conservazione: ' + ret + ' giorni', text: 'Politica configurata nelle impostazioni (valore demo). Gli elementi eliminati restano qui, possono essere ripristinati e poi cancellati in modo definitivo.' }));
    if (!l.length) bl.push(this.emptyB(IC.trash, 'Il cestino è vuoto', 'Gli elementi che elimini appaiono qui e si possono ripristinare.'));
    else bl.push(B('list', { cls: 'c12', groups: [G('', l.map(t => {
      const left = ret - diffDays(TODAY, t.at);
      return ROW({ lead: 'icon', icon: IC[{ task: 'list', mov: 'wallet', event: 'calendar', doc: 'file', list: 'cart' }[t.kind] || 'trash'], t: 7, title: t.title, sub: cap({ task: 'attività', mov: 'movimento', event: 'evento', doc: 'documento', list: 'lista' }[t.kind] || t.kind) + ' · eliminato il ' + dIT(t.at) + ' · ' + (left > 0 ? 'ancora ' + left + ' giorni' : 'scade oggi'),
        acts: [{ label: 'Ripristina', onClick: () => this.restoreTrash(t.id) }, { label: 'Elimina', tone: 'danger', onClick: () => this.openOv({ k: 'confirm', title: 'Eliminare definitivamente?', text: '«' + t.title + '» verrà cancellato per sempre e non potrai recuperarlo.', ok: 'Elimina per sempre', danger: true, onOk: () => { this.S.ov = null; this.mutate(d => { d.trash = d.trash.filter(x => x.id !== t.id); }, 'Eliminato definitivamente.'); } }) }] });
    }))] }));
    return { title: 'Cestino', actions: l.length ? [{ label: 'Svuota cestino', icon: IC.trash, cls: 'secondary', onClick: () => this.openOv({ k: 'confirm', title: 'Svuotare il cestino?', text: 'Verranno eliminati definitivamente ' + l.length + ' elementi. L\'operazione non si può annullare.', ok: 'Svuota cestino', danger: true, onOk: () => { this.S.ov = null; this.mutate(d => { d.trash = d.trash.filter(x => x.vis === 'me' && x.owner !== this.S.user); }, 'Cestino svuotato.'); } }) }] : [], blocks: bl };
  },

  /* ---------- Impostazioni ---------- */
  swRow(label, sub, on, fn, icon, t) { return ROW({ lead: icon ? 'icon' : 'none', icon: IC[icon] || IC.dots, t: t || 0, title: label, sub: sub, sw: !!on, onClick: fn }); },
  lnkRow(label, sub, fn, icon, t, trail) { return ROW({ lead: 'icon', icon: IC[icon] || IC.dots, t: t || 0, title: label, sub: sub, trail: trail || '', trailCls: 'mute', chev: true, onClick: fn }); },
  infoRow(label, value, sub) { return ROW({ title: label, sub: sub || '', trail: value, trailCls: 'mute' }); },
  pgSettings() {
    const F = this.S.fam, D = this.D, S = D.settings, me = this.me(), bl = [], page = F.page;
    const st = this.S, setP = p => () => { F.page = p; this._scroll = true; this.rf(); };
    if (!page) {
      bl.push(B('list', { cls: 'c6', groups: [
        G('Account', [this.lnkRow('Profilo', me.name + ' · ' + this.roleLabel(me), setP('profilo'), 'user', 0), this.lnkRow('Famiglia', S.family, setP('famiglia'), 'users', 2)]),
        G('Preferenze', [this.lnkRow('Aspetto', cap(st.theme), setP('aspetto'), 'moon', 8), this.lnkRow('Valuta e formati', 'EUR · it-IT · Europe/Rome', setP('formati'), 'globe' in IC ? 'globe' : 'tag', 4), this.lnkRow('Notifiche', 'Avvisi, anticipo, silenzio', setP('notifiche'), 'bell', 6), this.lnkRow('Categorie', D.cats.length + ' categorie', setP('categorie'), 'tag', 3)])
      ] }));
      bl.push(B('list', { cls: 'c6', groups: [
        G('Dati', [this.lnkRow('Connessioni calendario', 'Google e Apple · simulate', setP('connessioni'), 'link', 0), this.lnkRow('Esportazione', 'CSV e JSON', setP('esportazione'), 'download', 1), this.lnkRow('Cestino e conservazione', S.retention + ' giorni (valore demo)', setP('conservazione'), 'trash', 7)]),
        G('Sicurezza e app', [this.lnkRow('Sicurezza e sessioni', D.sessions.length + ' dispositivi', setP('sicurezza'), 'shield', 1), this.lnkRow('Installazione app', 'PWA · notifiche push', setP('app'), 'phone', 0), this.lnkRow('Strumenti demo', 'Offline, errori, dati vuoti, reset', setP('demo'), 'sliders', 9)])
      ] }));
      return { title: 'Impostazioni', blocks: bl };
    }
    const T = { profilo: 'Profilo', famiglia: 'Famiglia', aspetto: 'Aspetto', formati: 'Valuta e formati', notifiche: 'Notifiche', categorie: 'Categorie', connessioni: 'Connessioni calendario', esportazione: 'Esportazione', conservazione: 'Cestino e conservazione', sicurezza: 'Sicurezza e sessioni', app: 'Installazione app', demo: 'Strumenti demo' };
    const back = { label: 'Impostazioni', onClick: () => { F.page = null; this._scroll = true; this.rf(); } };
    let actions = [];
    if (page === 'profilo') {
      bl.push(B('list', { cls: 'c8', groups: [G('', [ROW({ lead: 'avatar', t: me.t, initials: me.ini, title: me.name, sub: this.roleLabel(me) }), this.infoRow('Email', me.email || '—'), this.infoRow('Ruolo', me.role === 'admin' ? 'Amministratore' : 'Membro', 'Gestito da un amministratore'), this.infoRow('Colore', SLOT_NAMES[me.t])]), G('', [ROW({ lead: 'icon', icon: IC.edit, t: 0, title: 'Modifica nome e colore', chev: true, onClick: () => this.openForm('membro', { id: me.id }) }), ROW({ lead: 'icon', icon: IC.logout, t: 6, title: 'Esci', sub: 'Torna alla schermata di accesso', onClick: () => this.logout() })])] }));
    } else if (page === 'famiglia') {
      bl.push(B('list', { cls: 'c8', groups: [G('', [this.infoRow('Nome', S.family), this.infoRow('Membri', String(D.members.length), D.members.filter(m => m.child).length + ' profilo figlio senza credenziali'), this.infoRow('Valuta', 'Euro (EUR)'), this.infoRow('Settimana', 'Da lunedì')])] }));
      bl.push(B('banner', { cls: 'c8', tone: '', icon: IC.shield, title: 'Una sola famiglia, accessi individuali', text: 'Chi crea la famiglia è amministratore. Gli altri entrano solo con un invito e la propria password. Gli elementi «Solo io» restano privati anche per l\'amministratore.' }));
    } else if (page === 'aspetto') {
      bl.push(B('seg', { cls: 'c8', items: this.seg(THEMES, st.theme, v => { st.theme = v; this.rf(); }), aria: 'Tema' }));
      bl.push(B('banner', { cls: 'c8', tone: '', icon: st.theme === 'scuro' ? IC.moon : IC.sun, title: 'Tema ' + st.theme, text: st.theme === 'sistema' ? 'Casa segue il tema scuro o chiaro impostato sul dispositivo.' : 'Il tema resta fisso, indipendentemente dal dispositivo. Tutti i contrasti rispettano WCAG AA in entrambi i temi.' }));
    } else if (page === 'formati') {
      bl.push(B('list', { cls: 'c8', groups: [G('', [this.infoRow('Valuta', 'EUR', 'Importi con due decimali, arrotondati al centesimo'), this.infoRow('Lingua e formati', 'Italiano (it-IT)'), this.infoRow('Data', 'GG/MM/AAAA'), this.infoRow('Inizio settimana', 'Lunedì'), this.infoRow('Fuso orario', 'Europe/Rome', 'Eventi salvati con ora locale e fuso; ora legale gestita')])] }));
    } else if (page === 'notifiche') {
      const n = S.notif;
      const tg = (k, lbl, sub, ic, t) => this.swRow(lbl, sub, n[k], () => this.mutate(d => { d.settings.notif[k] = !d.settings.notif[k]; }), ic, t);
      bl.push(B('list', { cls: 'c6', groups: [G('Quali avvisi ricevere', [tg('event', 'Eventi', 'Promemoria prima degli appuntamenti', 'calendar', 0), tg('task', 'Attività', 'Assegnazioni e scadenze', 'list', 1), tg('bill', 'Bollette', 'Scadenze e pagamenti', 'wallet', 2), tg('budget', 'Budget', 'Quando raggiungi le soglie', 'target', 3), tg('doc', 'Documenti', 'Scadenze e rinnovi', 'file', 4)])] }));
      bl.push(B('chips', { cls: 'c6 card-chips', title: 'Anticipo predefinito', items: [['due', 'Alla scadenza'], ['1h', '1 ora prima'], ['1d', '1 giorno prima'], ['3d', '3 giorni prima']].map(i => this.chipOf(i[1], n.lead === i[0], () => this.mutate(d => { d.settings.notif.lead = i[0]; }))) }));
      bl.push(B('chips', { cls: 'c6 card-chips', title: 'Avvisa i budget al', items: [70, 80, 90].map(v => this.chipOf(v + '%', S.alerts.a === v, () => this.mutate(d => { d.settings.alerts.a = v; }))).concat([this.chipOf('100% (sempre)', true, () => { })]) }));
      bl.push(B('list', { cls: 'c6', groups: [G('Orari di silenzio', [this.swRow('Non disturbare di notte', n.quietFrom + '–' + n.quietTo, n.quietOn, () => this.mutate(d => { d.settings.notif.quietOn = !d.settings.notif.quietOn; }), 'moon', 8)])] }));
      bl.push(B('chips', { cls: 'c6 card-chips', title: 'Fascia di silenzio', items: [['22:00', '07:00'], ['23:00', '06:30'], ['21:00', '08:00']].map(i => this.chipOf(i[0] + '–' + i[1], n.quietFrom === i[0], () => this.mutate(d => { d.settings.notif.quietFrom = i[0]; d.settings.notif.quietTo = i[1]; }))) }));
      const ps = { none: ['Non richiesto', ''], granted: ['Concesso', 'ok'], denied: ['Negato', 'err'], unsupported: ['Non supportato', 'warn'] }[n.push];
      bl.push(B('list', { cls: 'c6', groups: [G('Notifiche push · simulazione', [ROW({ lead: 'icon', icon: IC.bell, t: 0, title: 'Notifiche push', sub: n.push === 'none' ? 'Il permesso verrà chiesto solo quando lo attivi.' : n.push === 'granted' ? 'Riceverai gli avvisi anche ad app chiusa.' : n.push === 'denied' ? 'Il browser le ha bloccate: riattivale dalle impostazioni del sito.' : 'Su iPhone servono iOS 16.4+ e l\'app aggiunta alla schermata Home.', badge: ps[0], badgeTone: ps[1], onClick: () => this.pushAsk() })])] }));
      bl.push(B('chips', { cls: 'c6 card-chips', title: 'Simula stato del permesso', items: [['none', 'Non richiesto'], ['granted', 'Concesso'], ['denied', 'Negato'], ['unsupported', 'Non supportato']].map(i => this.chipOf(i[1], n.push === i[0], () => this.mutate(d => { d.settings.notif.push = i[0]; }))) }));
      bl.push(B('banner', { cls: 'c12', tone: '', icon: IC.info, title: 'Funzione simulata', text: 'Le notifiche reali richiedono uno scheduler sul server, iscrizioni push, deduplicazione e il consenso dell\'utente. Nel prototipo vedi solo il centro notifiche in-app. I documenti sensibili non mostrano mai titolo o anteprima negli avvisi.' }));
    } else if (page === 'categorie') {
      actions = [{ label: 'Nuova categoria', icon: IC.plus, cls: 'primary', onClick: () => this.openForm('categoria') }];
      ['out', 'in'].forEach(k => bl.push(B('list', { cls: 'c6', title: k === 'out' ? 'Uscite' : 'Entrate', groups: [G('', D.cats.filter(c => c.kind === k).map(c => ROW({ lead: 'icon', icon: IC[c.icon] || IC.tag, t: c.t, title: c.name, sub: SLOT_NAMES[c.t], chev: true, onClick: () => this.openForm('categoria', { id: c.id }) })))] })));
    } else if (page === 'connessioni') {
      const cs = S.cal;
      const row = (k, name, ic) => { const c = cs[k]; const on = c !== 'off' && c; return ROW({ lead: 'icon', icon: IC[ic], t: k === 'google' ? 0 : 7, title: name, sub: on ? 'Collegato (simulato) · ' + ({ out: 'da Casa al calendario', in: 'dal calendario a Casa', both: 'bidirezionale' }[c.dir] || '') : 'Non collegato', badge: on ? 'Simulato' : '', badgeTone: 'warn', chev: !on, onClick: () => this.openForm('connessione', { k: k, name: name }), acts: on ? [{ label: 'Scollega', tone: 'danger', onClick: () => this.mutate(d => { d.settings.cal[k] = 'off'; }, name + ' scollegato.') }] : null }); };
      bl.push(B('list', { cls: 'c8', groups: [G('', [row('google', 'Google Calendar', 'calendar'), row('apple', 'Apple Calendar', 'calendar')])] }));
      bl.push(B('banner', { cls: 'c8', tone: 'warn', icon: IC.alert, title: 'Collegamento simulato', text: 'Nel prototipo non avviene nessuna connessione reale: nessun dato viene letto o scritto sui tuoi calendari. In produzione servono OAuth, permessi minimi e una sincronizzazione server-side con gestione dei conflitti.' }));
    } else if (page === 'esportazione') {
      bl.push(B('list', { cls: 'c8', groups: [G('', [this.lnkRow('Movimenti in CSV', this.D.mov.filter(m => this.vis(m) && m.vis !== 'me').length + ' movimenti condivisi', () => this.doExport('csv'), 'download', 1), this.lnkRow('Tutti i dati in JSON', 'Include solo ciò che puoi vedere', () => this.doExport('json'), 'download', 0)])] }));
      bl.push(B('banner', { cls: 'c8', tone: '', icon: IC.lock, title: 'Solo i tuoi dati visibili', text: 'L\'esportazione include elementi condivisi e quelli personali del tuo profilo, mai quelli degli altri membri.' }));
    } else if (page === 'conservazione') {
      bl.push(B('list', { cls: 'c8', groups: [G('Politica configurata', [this.infoRow('Cestino', S.retention + ' giorni', 'Dopo questo periodo gli elementi vengono eliminati in via definitiva'), this.infoRow('Rimozione di un membro', 'Dati condivisi conservati', 'Gli elementi «Solo io» del membro vengono eliminati o esportati')]), G('', [this.lnkRow('Apri il cestino', D.trash.length + ' elementi', () => { F.page = null; this.go('famiglia', 'cestino'); }, 'trash', 7)])] }));
      if (this.isAdmin()) bl.push(B('chips', { cls: 'c8 card-chips', title: 'Giorni di conservazione (solo amministratore)', items: [7, 30, 90].map(v => this.chipOf(v + ' giorni', S.retention === v, () => this.mutate(d => { d.settings.retention = v; }))) }));
      bl.push(B('banner', { cls: 'c8', tone: '', icon: IC.info, title: 'Valore dimostrativo', text: 'Il prototipo mostra il valore impostato, non una politica reale: in produzione la conservazione dei dati va definita e verificata prima del rilascio.' }));
    } else if (page === 'sicurezza') {
      bl.push(B('list', { cls: 'c8', groups: [G('Sessioni attive', D.sessions.map(s => ROW({ lead: 'icon', icon: IC.phone, t: s.current ? 1 : 7, title: s.name, sub: s.info, badge: s.current ? 'Questo dispositivo' : '', badgeTone: 'ok', acts: s.current ? null : [{ label: 'Disconnetti', tone: 'danger', onClick: () => this.mutate(d => { d.sessions = d.sessions.filter(x => x.id !== s.id); }, 'Sessione disconnessa.') }] }))), G('Accesso', [this.lnkRow('Cambia password', 'Simulato', () => this.toast('Simulazione: in produzione la password si cambia solo dopo una verifica lato server.'), 'key', 0), this.infoRow('Verifica in due passaggi', 'Non disponibile', 'Da valutare per la produzione')])] }));
      bl.push(B('chips', { cls: 'c8 card-chips', title: 'Visualizza la demo come…', items: D.members.filter(m => !m.child).map(m => this.chipOf(m.name, st.user === m.id, () => { st.user = m.id; st.scope = 'famiglia'; this.toast('Ora vedi Casa come ' + m.name + '.'); })) }));
      bl.push(B('banner', { cls: 'c8', tone: '', icon: IC.lock, title: 'Prova la privacy', text: 'Crea una spesa «Solo io» come Sam, poi passa ad Alex: non comparirà nei movimenti, nella ricerca né nei totali condivisi.' }));
    } else if (page === 'app') {
      bl.push(B('list', { cls: 'c6', groups: [G('Stato', [this.infoRow('Installazione', st.installed ? 'Installata (simulata)' : 'Nel browser'), this.infoRow('Modalità', 'Standalone · verticale e orizzontale'), this.infoRow('Colore tema', '#F5F5F7 / #101012'), this.infoRow('Cache offline', 'Dati protetti, sola lettura', 'Le modifiche offline diventano bozze')]), G('', [this.lnkRow(st.installed ? 'Disinstalla (simulato)' : 'Installa l\'app (simulato)', 'Icona sulla Home, schermo intero, safe area', () => { st.installed = !st.installed; this.toast(st.installed ? 'App installata: simulazione.' : 'App rimossa: simulazione.'); }, 'download', 0), this.lnkRow('Simula aggiornamento disponibile', 'Mostra il banner di nuova versione', () => { st.upd = true; this.rf(); }, 'refresh', 4)])] }));
      bl.push(B('list', { cls: 'c6', groups: [G('Su iPhone e iPad', [ROW({ lead: 'icon', icon: IC.share, t: 0, title: '1. Tocca Condividi', sub: 'In Safari, il pulsante con la freccia verso l\'alto' }), ROW({ lead: 'icon', icon: IC.plus, t: 0, title: '2. Aggiungi alla schermata Home', sub: 'Poi conferma con «Aggiungi»' }), ROW({ lead: 'icon', icon: IC.bell, t: 0, title: '3. Attiva le notifiche', sub: 'Disponibili da iOS 16.4, solo dall\'app installata' })]), G('Su Android e computer', [ROW({ lead: 'icon', icon: IC.download, t: 1, title: 'Installa dal menu del browser', sub: 'Cerca «Installa app» o l\'icona nella barra degli indirizzi' })])] }));
    } else if (page === 'demo') {
      bl.push(B('list', { cls: 'c6', groups: [G('Stato di rete', [this.swRow('Simula offline', 'Le modifiche diventano bozze non inviate', st.net.offline, () => this.toggleOffline(), 'wifioff', 6), this.swRow('Simula errore del server', 'Il salvataggio fallisce con possibilità di riprovare', st.net.error, () => { st.net.error = !st.net.error; this.rf(); }, 'alert', 2)])] }));
      bl.push(B('chips', { cls: 'c6 card-chips', title: 'Stato della pagina corrente', items: [['normal', 'Normale'], ['loading', 'Caricamento'], ['error', 'Errore'], ['empty', 'Vuoto']].map(i => this.chipOf(i[1], st.force === i[0], () => { st.force = i[0]; this.toast('Torna a «Oggi» o a un\'altra area per vedere lo stato.'); })) }));
      bl.push(B('list', { cls: 'c6', groups: [G('Dati', [this.lnkRow('Svuota i contenuti', 'Liste, spese e calendario di questa famiglia (i membri restano)', () => { const members = this.D.members; const invites = this.D.invites; const settings = this.D.settings; this.D = emptyData(); this.D.members = members; this.D.invites = invites; this.D.settings = settings; this.S.force = 'normal'; this.save(); this.toast('Contenuti svuotati. I membri restano.'); }, 'trash', 7), this.lnkRow('Carica dati di esempio', 'Dataset fittizio di novembre 2026, solo se lo chiedi tu', () => this.resetDemo(), 'refresh', 1)])] }));
    }
    return { title: T[page], back: back, actions: actions, blocks: bl, noSub: false };
  },
  pushAsk() {
    const n = this.D.settings.notif.push;
    if (n === 'none') this.openOv({ k: 'confirm', title: 'Attivare le notifiche?', text: 'Casa ti avviserà di scadenze e appuntamenti anche ad app chiusa. Il browser ti chiederà il permesso: puoi cambiare idea in qualsiasi momento. (Simulazione)', ok: 'Continua', onOk: () => { this.S.ov = null; this.mutate(d => { d.settings.notif.push = 'granted'; }, 'Permesso concesso (simulato).'); }, cancel: 'Non ora' });
    else if (n === 'denied') this.openOv({ k: 'confirm', title: 'Notifiche bloccate', text: 'Il browser ha negato il permesso. Riattiva le notifiche per Casa dalle impostazioni del sito, poi torna qui.', ok: 'Ho capito', onOk: () => { this.S.ov = null; this.rf(); }, hideCancel: true });
    else if (n === 'unsupported') this.openOv({ k: 'confirm', title: 'Non supportate su questo dispositivo', text: 'Su iPhone e iPad le notifiche push funzionano da iOS 16.4, solo con l\'app aggiunta alla schermata Home. Nel frattempo usa il centro notifiche in-app.', ok: 'Ho capito', onOk: () => { this.S.ov = null; this.rf(); }, hideCancel: true });
    else this.mutate(d => { d.settings.notif.push = 'none'; }, 'Notifiche push disattivate.');
  },
  toggleOffline() {
    const n = this.S.net; n.offline = !n.offline; this.rf();
    if (!n.offline && n.queue.length) this.toast('Sei di nuovo online: ci sono ' + n.queue.length + ' bozze da inviare.');
  }
});

/* =====================================================================
   CASA · azioni, moduli, validazione, import/export
   ===================================================================== */
const REM_EV = [['10', '10 minuti prima'], ['30', '30 minuti prima'], ['60', '1 ora prima'], ['1440', '1 giorno prima']];
const REC = [['none', 'Mai'], ['daily', 'Ogni giorno'], ['weekly', 'Ogni settimana'], ['monthly', 'Ogni mese'], ['yearly', 'Ogni anno']];
const REC_L = { none: 'Non si ripete', daily: 'Ogni giorno', weekly: 'Ogni settimana', monthly: 'Ogni mese', yearly: 'Ogni anno' };
const VIS_OPTS = [{ v: 'family', l: 'Condiviso con la famiglia', icon: IC.users }, { v: 'me', l: 'Solo io', icon: IC.lock }];
const CAT_ICONS = ['cart', 'car', 'home', 'heart', 'sparkle', 'book', 'gift', 'wallet', 'bolt', 'wifi', 'tag', 'dots'];

Object.assign(Component.prototype, {
  accName(id) { const a = this.acct(id); if (!a) return '—'; if (a.vis === 'me' && a.owner !== this.S.user) return 'Conto personale'; return a.name; },
  accOpts(vis, onlyLiquid) {
    const l = vis === 'me' ? this.myAccts() : this.famAccts();
    return l.filter(a => !onlyLiquid || a.liquid).map(a => ({ v: a.id, l: a.name, icon: IC[ACC_ICON[a.type]] }));
  },
  allAccOpts() { return this.famAccts().concat(this.myAccts()).map(a => ({ v: a.id, l: a.name + (a.vis === 'me' ? ' (personale)' : ''), icon: IC[ACC_ICON[a.type]] })); },
  catOpts(kind) { return this.D.cats.filter(c => c.kind === kind).map(c => ({ v: c.id, l: c.name, t: c.t })); },
  memOpts(withChild) { return this.D.members.filter(m => withChild || !m.child).map(m => ({ v: m.id, l: m.name, t: m.t })); },
  slotOpts() { return SLOTS.map(i => ({ v: i, l: SLOT_NAMES[i], t: i })); },

  /* ---------- operazioni sugli elementi ---------- */
  toggleTask(id) {
    const t0 = this.D.tasks.find(x => x.id === id); if (!t0) return;
    const reopen = t0.done;
    this.mutate(d => {
      const t = d.tasks.find(x => x.id === id); const now = new Date();
      if (reopen) { t.done = false; t.by = null; t.at = null; return; }
      t.done = true; t.by = this.S.user; t.at = TODAY + 'T' + pad(now.getHours()) + ':' + pad(now.getMinutes());
      if (t.rec !== 'none') {
        const nd = t.rec === 'daily' ? addD(t.due || TODAY, 1) : t.rec === 'weekly' ? addD(t.due || TODAY, 7) : addM(t.due || TODAY, 1);
        d.tasks.push(Object.assign({}, clone(t), { id: uid('t'), due: nd, done: false, by: null, at: null, sub: t.sub.map(s => Object.assign({}, s, { done: false })), created: TODAY }));
      }
      if (t.owner && t.owner !== this.S.user && t.vis !== 'me') this.notify(d, { to: [t.owner], type: 'task', title: this.me().name + ' ha completato un\'attività', text: t.title, link: { k: 'task', id: t.id } });
    }, reopen ? 'Attività riaperta.' : (t0.rec !== 'none' ? 'Completata: creata la prossima occorrenza.' : 'Attività completata.'));
  },
  postponeTask(id) {
    this.mutate(d => { const t = d.tasks.find(x => x.id === id); t.due = addD(TODAY, 1); }, 'Rimandata a domani.');
  },
  toggleSub(tid, sid) { this.mutate(d => { const s = d.tasks.find(x => x.id === tid).sub.find(x => x.id === sid); s.done = !s.done; }); },
  addItem(lid) {
    const L = this.S.lst; const txt = L.add.trim(); if (!txt) return;
    const qty = L.addQty.trim(); L.add = ''; L.addQty = '';
    this.mutate(d => { const l = d.lists.find(x => x.id === lid); l.items.push({ id: uid('i'), t: txt, qty: qty, unit: '', sec: L.sec || l.sections[0], done: false }); });
  },
  toggleItem(lid, iid) {
    this.mutate(d => { const i = d.lists.find(x => x.id === lid).items.find(x => x.id === iid); const now = new Date(); i.done = !i.done; i.by = i.done ? this.S.user : null; i.at = i.done ? TODAY + 'T' + pad(now.getHours()) + ':' + pad(now.getMinutes()) : null; });
  },
  moveItem(lid, iid, dir) {
    this.mutate(d => {
      const l = d.lists.find(x => x.id === lid); const it = l.items.find(x => x.id === iid);
      const same = l.items.filter(x => !x.done && x.sec === it.sec); const ix = same.indexOf(it); const other = same[ix + dir]; if (!other) return;
      const a = l.items.indexOf(it), b = l.items.indexOf(other); l.items[a] = other; l.items[b] = it;
    });
  },
  simSam(lid) {
    this.mutate(d => { const l = d.lists.find(x => x.id === lid); l.items.push({ id: uid('i'), t: 'Yogurt', qty: '4', unit: '', sec: l.sections[0], done: false }); }, 'Sam ha aggiunto «Yogurt» alla lista.');
  },
  simConflict(lid) {
    const l = this.D.lists.find(x => x.id === lid); const it = l.items.find(x => !x.done); if (!it) { this.toast('Servono voci da completare per simulare il conflitto.'); return; }
    this.S.lst.conflict = { list: lid, item: it.id, orig: it.t, mine: it.t + ' (bio)', theirs: it.t + ' intero' }; this.rf();
  },
  resolveConflict(how) {
    const c = this.S.lst.conflict; if (!c) return;
    this.mutate(d => {
      const l = d.lists.find(x => x.id === c.list); const it = l.items.find(x => x.id === c.item); if (!it) return;
      if (how === 'mine') it.t = c.mine; else if (how === 'theirs') it.t = c.theirs; else { it.t = c.mine; l.items.push(Object.assign({}, clone(it), { id: uid('i'), t: c.theirs })); }
    }, how === 'both' ? 'Tenute entrambe le versioni.' : 'Conflitto risolto.');
    this.S.lst.conflict = null; this.rf();
  },
  copyInvite(inv) {
    const url = inv.url || (typeof location !== 'undefined' && inv.token ? location.origin + '/invito/' + encodeURIComponent(inv.token) : '');
    if (!url) { this.toast('Link non disponibile: crea un nuovo invito.'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => this.toast('Link di invito copiato.')).catch(() => this.toast(url, { ms: 9000 }));
    } else this.toast(url, { ms: 9000 });
  },
  revokeInvite(inv) {
    const key = inv.token || inv.id;
    if (this._api && this._api.revokeInvite) {
      this._api.revokeInvite(key).then(res => {
        if (!res.ok) { this.toast(res.data.error || 'Impossibile revocare l\'invito.'); return; }
        this.mutate(d => { const x = d.invites.find(i => i.id === inv.id || i.token === inv.token); if (x) x.status = 'revoked'; }, 'Invito revocato.');
      }).catch(() => this.toast('Impossibile revocare l\'invito.'));
      return;
    }
    this.mutate(d => { const x = d.invites.find(i => i.id === inv.id); if (x) x.status = 'revoked'; }, 'Invito revocato.');
  },
  acceptInvite(id) {
    const inv = this.D.invites.find(x => x.id === id);
    if (inv) this.copyInvite(inv);
  },
  restoreTrash(id) {
    this.mutate(d => {
      const t = d.trash.find(x => x.id === id); if (!t) return; const map = { task: 'tasks', mov: 'mov', event: 'events', doc: 'docs', list: 'lists' };
      const col = map[t.kind]; if (col) { d[col].push(t.payload); d.trash = d.trash.filter(x => x.id !== id); }
    }, 'Elemento ripristinato.');
  },
  sendToTrash(d, kind, title, payload) {
    d.trash.unshift({ id: uid('tr'), kind: kind, title: title, at: TODAY, owner: payload.owner || this.S.user, vis: payload.vis || 'family', payload: payload });
  },
  askDelete(kind, id, extra) {
    const D = this.D; let title = '', text = '', fn = null, item;
    if (kind === 'mov') {
      item = D.mov.find(x => x.id === id); title = item.desc || this.cat(item.cat).name;
      const eff = item.vis === 'me' ? 'Non incide sui totali della famiglia.' : 'Saldo del conto, budget e report si aggiorneranno subito.';
      text = 'Il movimento «' + title + '» da ' + eur(item.amt) + ' andrà nel cestino. ' + eff;
      fn = () => this.mutate(d => { const m = d.mov.find(x => x.id === id); this.sendToTrash(d, 'mov', title, m); d.mov = d.mov.filter(x => x.id !== id); }, 'Movimento spostato nel cestino.');
    } else if (kind === 'task') {
      item = D.tasks.find(x => x.id === id); title = item.title; text = 'L\'attività «' + title + '» andrà nel cestino. Potrai ripristinarla.';
      fn = () => this.mutate(d => { const t = d.tasks.find(x => x.id === id); this.sendToTrash(d, 'task', title, t); d.tasks = d.tasks.filter(x => x.id !== id); }, 'Attività spostata nel cestino.');
    } else if (kind === 'doc') {
      item = D.docs.find(x => x.id === id); title = item.title; text = 'Il documento «' + title + '» e il suo storico di rinnovi andranno nel cestino.';
      fn = () => this.mutate(d => { const t = d.docs.find(x => x.id === id); this.sendToTrash(d, 'doc', title, t); d.docs = d.docs.filter(x => x.id !== id); }, 'Documento spostato nel cestino.');
    } else if (kind === 'list') {
      item = D.lists.find(x => x.id === id); title = item.name; text = 'La lista «' + title + '» con ' + item.items.length + ' voci andrà nel cestino.';
      fn = () => this.mutate(d => { const t = d.lists.find(x => x.id === id); this.sendToTrash(d, 'list', title, t); d.lists = d.lists.filter(x => x.id !== id); }, 'Lista spostata nel cestino.');
      const f0 = fn; fn = () => { this.S.lst.open = null; f0(); };
    } else if (kind === 'bill') {
      const oc = D.occ.find(x => x.id === id); const b = this.billOf(oc); title = b.name;
      text = 'Verrà eliminata la scadenza del ' + dIT(oc.due) + ' di «' + b.name + '». I pagamenti già registrati restano nei movimenti.';
      fn = () => this.mutate(d => { d.occ = d.occ.filter(x => x.id !== id); }, 'Scadenza eliminata.');
    } else if (kind === 'goal') {
      item = D.goals.find(x => x.id === id); title = item.name; text = 'L\'obiettivo «' + title + '» verrà eliminato e i ' + eur(item.saved) + ' accantonati tornano disponibili. I trasferimenti già eseguiti restano nei movimenti.';
      fn = () => this.mutate(d => { d.goals = d.goals.filter(x => x.id !== id); }, 'Obiettivo eliminato.');
    } else if (kind === 'acc') {
      item = D.accounts.find(x => x.id === id); title = item.name; text = 'Il conto «' + title + '» verrà archiviato: sparisce dai saldi ma i movimenti restano nello storico. Potrai ripristinarlo.';
      fn = () => this.mutate(d => { d.accounts.find(x => x.id === id).archived = true; }, 'Conto archiviato.');
    } else if (kind === 'member') {
      item = D.members.find(x => x.id === id); title = item.name;
      text = item.child ? 'Il profilo di ' + title + ' verrà rimosso. Le attività e gli eventi condivisi restano alla famiglia.' : title + ' non potrà più accedere. Gli elementi condivisi creati da ' + title + ' restano alla famiglia; gli elementi «Solo io» vengono eliminati secondo la politica di conservazione (' + D.settings.retention + ' giorni nel cestino).';
      fn = () => this.mutate(d => { d.members = d.members.filter(x => x.id !== id); d.accounts.forEach(a => { if (a.owner === id) a.archived = true; }); }, title + ' rimosso dalla famiglia.');
    } else if (kind === 'voce') {
      const l = D.lists.find(x => x.id === extra.list); item = l.items.find(x => x.id === id); title = item.t; text = 'La voce «' + title + '» verrà tolta dalla lista.';
      fn = () => this.mutate(d => { const ll = d.lists.find(x => x.id === extra.list); ll.items = ll.items.filter(x => x.id !== id); }, 'Voce eliminata.');
    } else if (kind === 'event') {
      this.openOv({ k: 'evdel', id: id, date: extra.date }); return;
    } else if (kind === 'budget') {
      title = this.cat(id).name; text = 'Il limite di ' + title + ' per ' + MESI[+extra.month.slice(5) - 1] + ' verrà rimosso. Le spese restano registrate.';
      fn = () => this.mutate(d => { delete d.budgets[extra.month][id]; }, 'Limite rimosso.');
    }
    this.openOv({ k: 'confirm', title: 'Eliminare «' + title + '»?', text: text, ok: kind === 'acc' ? 'Archivia' : kind === 'member' ? 'Rimuovi' : 'Elimina', danger: true, onOk: () => { this.S.ov = null; fn(); } });
  },
  delEvent(id, date, scope) {
    const label = scope === 'all' ? 'Serie eliminata.' : scope === 'future' ? 'Evento e successivi eliminati.' : 'Evento eliminato.';
    this.mutate(d => {
      const e = d.events.find(x => x.id === id); if (!e) return;
      if (e.rec === 'none' || scope === 'all') { this.sendToTrash(d, 'event', e.title, e); d.events = d.events.filter(x => x.id !== id); }
      else if (scope === 'future') { if (date <= e.date) { this.sendToTrash(d, 'event', e.title, e); d.events = d.events.filter(x => x.id !== id); } else e.until = addD(date, -1); }
      else { e.ex = e.ex || {}; e.ex[date] = { del: true }; }
    }, label);
    this.S.ov = null; this.rf();
  },

  /* ---------- bollette ---------- */
  payOcc(id, amt, date, acc) {
    const o0 = this.D.occ.find(x => x.id === id); if (!o0 || o0.status !== 'due') { this.toast('Questa bolletta risulta già pagata: nessun duplicato creato.'); return; }
    const b0 = this.billOf(o0);
    this.mutate(d => {
      const o = d.occ.find(x => x.id === id); if (!o || o.status !== 'due') return;
      const b = d.bills.find(x => x.id === o.bill); const mid = uid('m');
      d.mov.push({ id: mid, type: 'out', amt: amt, date: date, cat: b.cat, acc: acc, desc: b.name, who: this.S.user, note: 'Pagamento bolletta', vis: 'family', owner: null, receipt: '', bill: o.id });
      Object.assign(o, { status: 'paid', paidAmt: amt, paidDate: date, acc: acc, mov: mid });
      if (FREQ_M[b.freq]) { const nd = addM(o.due, FREQ_M[b.freq]); if (!d.occ.some(x => x.bill === b.id && x.due === nd)) d.occ.push({ id: uid('q'), bill: b.id, due: nd, amt: b.variable ? amt : b.amt, status: 'due', gen: o.id }); }
      if (b.variable) { o.prevEst = b.amt; b.amt = amt; }
    }, b0.name + ' pagata: ' + eur(amt) + ' registrati una sola volta.');
  },
  unpayOcc(id) {
    this.mutate(d => {
      const o = d.occ.find(x => x.id === id); if (!o || o.status !== 'paid') return;
      d.mov = d.mov.filter(m => m.id !== o.mov);
      d.occ = d.occ.filter(x => !(x.gen === id && x.status === 'due'));
      const b = d.bills.find(x => x.id === o.bill); if (b && b.variable && o.prevEst !== undefined) b.amt = o.prevEst;
      o.status = 'due'; delete o.paidAmt; delete o.paidDate; delete o.mov; delete o.acc; delete o.prevEst;
    }, 'Pagamento annullato: stato e movimento ripristinati.');
  },

  /* ---------- esportazione ---------- */
  doExport(kind) {
    const vm = this.D.mov.filter(m => this.vis(m));
    let text, name, mime;
    if (kind === 'csv') {
      text = 'Data;Tipo;Importo;Categoria;Conto;Pagante;Descrizione\n' + vm.sort((a, b) => a.date < b.date ? -1 : 1).map(m => [dIT(m.date), m.type === 'in' ? 'Entrata' : m.type === 'out' ? 'Spesa' : 'Trasferimento', (m.type === 'out' ? '-' : '') + inputC(m.amt), this.cat(m.cat).name, this.accName(m.acc), this.mem(m.who).name, '"' + (m.desc || '').replace(/"/g, '""') + '"'].join(';')).join('\n');
      name = 'casa-movimenti.csv'; mime = 'text/csv;charset=utf-8';
    } else {
      text = JSON.stringify({ esportatoIl: TODAY, perimetro: 'Solo dati visibili all\'utente', movimenti: vm, bollette: this.D.bills, obiettivi: this.D.goals, attivita: this.D.tasks.filter(t => this.vis(t)) }, null, 2);
      name = 'casa-dati.json'; mime = 'application/json';
    }
    let ok = false;
    try { const blob = new Blob([text], { type: mime }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a); ok = true; } catch (e) { ok = false; }
    this.S.ov = null; this.toast(ok ? 'File «' + name + '» generato (' + (kind === 'csv' ? vm.length + ' righe' : 'JSON completo') + ').' : 'Esportazione simulata: il browser ha bloccato il download in questa anteprima.'); this.rf();
  },
  openCsv() { this.S.csv = { step: 1, map: { date: 'Data', desc: 'Descrizione', amt: 'Importo' }, cat: 'altro', acc: 'comune' }; this.openOv({ k: 'csv' }); },
  csvRows() {
    const m = this.S.csv.map;
    const raw = this.D.csvSample.map(r => ({ Data: dIT(r.date), Descrizione: r.desc, Importo: '-' + inputC(r.amt), Saldo: '3.200,00' }));
    return raw.map(r => {
      const ds = String(r[m.date] || ''); const mm = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(ds); const date = mm ? mm[3] + '-' + mm[2] + '-' + mm[1] : '';
      const amt = parseC(String(r[m.amt] || '').replace('-', '')); const desc = String(r[m.desc] || '');
      const bad = !date || isNaN(amt) || amt <= 0 || !desc || !isNaN(Number(desc));
      const dup = !bad && this.D.mov.some(x => x.date === date && x.amt === amt && x.type === 'out');
      return { raw: r, date: date, amt: amt, desc: cap(desc.toLowerCase()), bad: bad, dup: dup };
    });
  },
  importCsv() {
    const rows = this.csvRows().filter(r => !r.bad && !r.dup); const c = this.S.csv;
    if (!rows.length) { this.toast('Nessuna riga nuova da importare.'); return; }
    this.mutate(d => { rows.forEach(r => d.mov.push({ id: uid('m'), type: 'out', amt: r.amt, date: r.date, cat: c.cat, acc: c.acc, desc: r.desc, who: this.S.user, note: 'Importato da CSV', vis: 'family', owner: null, receipt: '' })); }, rows.length + ' movimenti importati, duplicati ignorati.');
    this.S.ov = null; this.rf();
  },

  /* ================= MODULI ================= */
  openForm(type, p) {
    p = p || {}; const v = this.formInit(type, p);
    if (!v) return;
    this.S.form = { type: type, p: p, v: v, err: {}, saving: false, dirty: false, confirm: false, saveErr: '' };
    this.S.ov = { k: 'form' }; this._focus = true; this.rf();
  },
  formInit(t, p) {
    const D = this.D, u = this.S.user;
    if (t === 'spesa' || t === 'entrata') {
      const m = p.id ? D.mov.find(x => x.id === p.id) : null;
      if (m) return { kind: m.type === 'in' ? 'entrata' : 'spesa', amt: inputC(m.amt), date: m.date, cat: m.cat, acc: m.acc, who: m.who, desc: m.desc || '', note: m.note || '', vis: m.vis, receiptOn: !!m.receipt };
      return { kind: t, amt: '', date: p.date || TODAY, cat: p.cat || (t === 'entrata' ? 'stipendio' : 'alimentari'), acc: this.S.scope === 'personale' && this.myAccts()[0] ? this.myAccts()[0].id : 'comune', who: u, desc: '', note: '', vis: this.S.scope === 'personale' ? 'me' : 'family', receiptOn: false };
    }
    if (t === 'trasferimento') {
      const a = this.famAccts();
      const from = p.from || (a[0] && a[0].id) || 'comune';
      const toAcc = a.find(x => x.id === 'risparmio') || a.find(x => x.id !== from);
      return { from: from, to: p.to || (toAcc && toAcc.id) || from, amt: '', date: TODAY, desc: '' };
    }
    if (t === 'bolletta') {
      const oc = p.occ ? D.occ.find(x => x.id === p.occ) : null; const b = oc ? this.billOf(oc) : null;
      if (oc) return { name: b.name, provider: b.provider, amt: inputC(oc.amt), variable: !!b.variable, cat: b.cat, acc: b.acc, due: oc.due, freq: b.freq, assignee: b.assignee, remind: String(b.remind), note: b.note || '', scope: 'occ' };
      return { name: '', provider: '', amt: '', variable: false, cat: 'casa', acc: 'comune', due: addD(TODAY, 7), freq: 'monthly', assignee: u, remind: '3', note: '', scope: 'series' };
    }
    if (t === 'paga') { const oc = D.occ.find(x => x.id === p.occ); if (!oc) return null; const b = this.billOf(oc); return { amt: inputC(oc.amt), date: TODAY, acc: b.acc || 'comune' }; }
    if (t === 'evento') {
      const e = p.id ? D.events.find(x => x.id === p.id) : null;
      if (e) { const occ = Object.assign({}, e, (e.ex && e.ex[p.date] && e.ex[p.date].o) || {}); return { title: occ.title, allDay: occ.allDay, date: p.date || e.date, start: occ.start || '09:00', end: occ.end || '10:00', who: occ.who.slice(), place: occ.place, note: occ.note, t: occ.t, rec: e.rec, vis: e.vis, remind: occ.remind.slice(), scope: e.rec === 'none' ? 'all' : 'this' }; }
      return { title: '', allDay: false, date: p.date || TODAY, start: '18:00', end: '19:00', who: [u], place: '', note: '', t: 0, rec: 'none', vis: 'family', remind: ['30'], scope: 'all' };
    }
    if (t === 'attivita') {
      const k = p.id ? D.tasks.find(x => x.id === p.id) : null;
      if (k) return { title: k.title, note: k.note, who: k.who, due: k.due || '', prio: k.prio, rec: k.rec, remind: k.remind, vis: k.vis };
      return { title: '', note: '', who: u, due: addD(TODAY, 1), prio: 'media', rec: 'none', remind: 'none', vis: 'family' };
    }
    if (t === 'passaggio') return { title: '' };
    if (t === 'lista') { const l = p.id ? D.lists.find(x => x.id === p.id) : null; return l ? { name: l.name, kind: l.kind, vis: l.vis } : { name: '', kind: 'custom', vis: 'family' }; }
    if (t === 'voce') { const i = D.lists.find(x => x.id === p.list).items.find(x => x.id === p.item); return { t: i.t, qty: i.qty || '', unit: i.unit || '', sec: i.sec }; }
    if (t === 'documento') {
      const d = p.id ? D.docs.find(x => x.id === p.id) : null;
      if (d) return { title: d.title, cat: d.cat, fileOn: !!d.file, issue: d.issue, exp: d.exp, owner: d.owner, vis: d.vis, remind: String(d.remind), sensitive: d.sensitive };
      return { title: '', cat: 'casa', fileOn: true, issue: TODAY, exp: '', owner: u, vis: 'family', remind: '30', sensitive: false };
    }
    if (t === 'rinnovo') { const d = D.docs.find(x => x.id === p.id); return { issue: TODAY, exp: d.exp ? addM(d.exp, 12) : addM(TODAY, 12), note: '' }; }
    if (t === 'obiettivo') {
      const accs = this.famAccts();
      const acc = this.acct('risparmio') ? 'risparmio' : ((accs[0] && accs[0].id) || 'comune');
      return { name: '', target: '', date: '', acc: acc, saved: '' };
    }
    if (t === 'contributo') return { dir: p.dir || 'add', amt: '', from: 'comune', date: TODAY, note: '' };
    if (t === 'budget') {
      const m = p.month || this.S.month; const b = p.cat ? (D.budgets[m] || {})[p.cat] : null;
      return { cat: p.cat || 'salute', amt: b ? inputC(b.p) : '', carry: b ? !!b.carry : false };
    }
    if (t === 'categoria') { const c = p.id ? D.cats.find(x => x.id === p.id) : null; return c ? { name: c.name, kind: c.kind, icon: c.icon, t: c.t } : { name: '', kind: 'out', icon: 'tag', t: 5 }; }
    if (t === 'conto') { const a = p.id ? D.accounts.find(x => x.id === p.id) : null; return a ? { name: a.name, type: a.type, init: inputC(a.init), ref: a.ref, liquid: a.liquid, vis: a.vis, limit: a.limit ? inputC(a.limit) : '' } : { name: '', type: 'bank', init: '', ref: TODAY, liquid: true, vis: 'family', limit: '' }; }
    if (t === 'invito') return { email: '', role: 'member', days: '7' };
    if (t === 'figlio') return { name: '', t: 1 };
    if (t === 'membro') { const m = D.members.find(x => x.id === p.id); return { name: m.name, t: m.t, role: m.role }; }
    if (t === 'connessione') return { dir: 'both' };
    return {};
  },
  setField(key, val) {
    const f = this.S.form; if (!f) return; f.v[key] = val; f.dirty = true; f.confirm = false; delete f.err[key]; f.saveErr = '';
    if (f.type === 'spesa' || f.type === 'entrata') {
      if (key === 'vis') { const o = this.accOpts(val); if (!o.some(x => x.v === f.v.acc)) f.v.acc = o[0] ? o[0].v : ''; }
      if (key === 'kind') { const o = this.catOpts(val === 'entrata' ? 'in' : 'out'); if (!o.some(x => x.v === f.v.cat)) f.v.cat = o[0].v; }
    }
    this.rf();
  },
  toggleMulti(key, val) { const f = this.S.form; const a = f.v[key].slice(); const i = a.indexOf(val); if (i >= 0) a.splice(i, 1); else a.push(val); this.setField(key, a); },
  fdef() {
    const f = this.S.form, v = f.v, t = f.type, D = this.D, u = this.S.user;
    const money = (key, label, o) => Object.assign({ k: 'money', key: key, label: label }, o);
    const text = (key, label, o) => Object.assign({ k: 'text', key: key, label: label, type: 'text' }, o);
    const chips = (key, label, options, o) => Object.assign({ k: 'chips', key: key, label: label, options: options }, o);
    const multi = (key, label, options, o) => Object.assign({ k: 'multi', key: key, label: label, options: options }, o);
    const date = (key, label, o) => Object.assign({ k: 'date', key: key, label: label }, o);
    const tog = (key, label, hint) => ({ k: 'toggle', key: key, label: label, hint: hint });
    const note = (txt, tone) => ({ k: 'note', key: 'n' + Math.random().toString(36).slice(2, 5), text: txt, tone: tone || '' });
    const area = (key, label, o) => Object.assign({ k: 'textarea', key: key, label: label }, o);
    if (t === 'spesa' || t === 'entrata') {
      const inc = v.kind === 'entrata'; const orig = f.p.id ? D.mov.find(x => x.id === f.p.id) : null;
      const fl = [
        chips('kind', 'Tipo', [{ v: 'spesa', l: 'Spesa' }, { v: 'entrata', l: 'Entrata' }], { cls: 'compact' }),
        money('amt', 'Importo', { big: true, js: true }),
        chips('cat', 'Categoria', this.catOpts(inc ? 'in' : 'out').map(o => Object.assign({ icon: IC[this.cat(o.v).icon] }, o))),
        chips('acc', 'Conto', this.accOpts(v.vis)),
        chips('who', inc ? 'Chi lo riceve' : 'Chi ha pagato', this.memOpts(false)),
        date('date', 'Data'), text('desc', 'Descrizione (facoltativa)', { placeholder: inc ? 'Es. Stipendio' : 'Es. Esselunga' }),
        chips('vis', 'Visibilità', VIS_OPTS), area('note', 'Nota (facoltativa)'), tog('receiptOn', 'Allega una ricevuta', 'Simulazione: il file non viene caricato.')];
      if (v.date > TODAY) fl.push(note('La data è futura: il movimento sarà «previsto» e non inciderà sul saldo finché non arriva quel giorno.', 'warn'));
      if (v.vis === 'me') fl.push(note('Solo tu vedrai questo movimento: non comparirà nei totali condivisi della famiglia, nei report né nella ricerca degli altri.', ''));
      if (orig && orig.vis !== v.vis) { const sign = orig.type === 'in' ? 1 : -1; fl.push(note(v.vis === 'me' ? 'Passando a «Solo io» gli altri membri non vedranno più questo movimento e il risultato della famiglia cambierà di ' + eur(-sign * orig.amt, { plus: true }) + '.' : 'Passando a «Condiviso» tutti i membri vedranno il movimento e il risultato della famiglia cambierà di ' + eur(sign * orig.amt, { plus: true }) + '.', 'warn')); }
      return fl;
    }
    if (t === 'trasferimento') {
      const fa = this.acct(v.from), ta = this.acct(v.to); const fl = [chips('from', 'Da', this.allAccOpts()), chips('to', 'A', this.allAccOpts()), money('amt', 'Importo', { big: true, js: true }), date('date', 'Data'), text('desc', 'Nota (facoltativa)', { placeholder: 'Es. Accantonamento mensile' })];
      if (ta && ta.type === 'credit') fl.push(note('Pagamento di una carta di credito: riduce il debito e non conta come nuova spesa.', ''));
      else if (fa && ta && (fa.vis === 'me') !== (ta.vis === 'me')) fl.push(note('Spostare denaro tra un conto condiviso e uno personale cambia il totale della famiglia.', 'warn'));
      else fl.push(note('Il saldo totale e il risultato del mese non cambiano: il denaro passa da un conto all\'altro.', ''));
      return fl;
    }
    if (t === 'bolletta') {
      const fl = [text('name', 'Nome', { placeholder: 'Es. Gas' }), text('provider', 'Fornitore', { placeholder: 'Es. Gas Demo' }), money('amt', v.variable ? 'Importo stimato' : 'Importo', { big: true }), tog('variable', 'Importo variabile', 'Alla scadenza confermerai l\'importo reale.'),
        chips('cat', 'Categoria', this.catOpts('out')), chips('acc', 'Conto di addebito', this.accOpts('family')), date('due', 'Scadenza'), chips('freq', 'Periodicità', Object.keys(FREQ).map(k => ({ v: k, l: FREQ[k] }))), chips('assignee', 'Chi se ne occupa', this.memOpts(false)),
        chips('remind', 'Promemoria', [{ v: '0', l: 'Alla scadenza' }, { v: '1', l: '1 giorno prima' }, { v: '3', l: '3 giorni prima' }, { v: '7', l: '7 giorni prima' }]), area('note', 'Nota (facoltativa)')];
      if (f.p.occ && v.freq !== 'once') fl.unshift(chips('scope', 'Applica la modifica a', [{ v: 'occ', l: 'Solo questa scadenza' }, { v: 'series', l: 'Questa e le prossime' }]));
      return fl;
    }
    if (t === 'paga') {
      const oc = D.occ.find(x => x.id === f.p.occ), b = this.billOf(oc);
      return [note(b.name + ' · scadenza ' + dIT(oc.due) + (b.variable ? ' · importo stimato ' + eur(oc.amt) : ''), ''), money('amt', 'Importo pagato', { big: true, js: true }), date('date', 'Data del pagamento'), chips('acc', 'Pagata dal conto', this.accOpts('family')),
        note('«Segna come pagata» registra il pagamento in Casa e crea un solo movimento collegato. Non esegue alcun pagamento bancario.', '')];
    }
    if (t === 'evento') {
      const fl = [text('title', 'Titolo', { placeholder: 'Es. Cena dai nonni', js: true }), tog('allDay', 'Tutto il giorno'), date('date', 'Data')];
      if (!v.allDay) { fl.push({ k: 'time', key: 'start', label: 'Inizio' }); fl.push({ k: 'time', key: 'end', label: 'Fine' }); }
      fl.push(multi('who', 'Partecipanti', this.memOpts(true)), text('place', 'Luogo (facoltativo)'), area('note', 'Note (facoltative)'), chips('t', 'Colore', this.slotOpts().map(o => ({ v: o.v, l: o.l, t: o.t }))), chips('rec', 'Ricorrenza', REC.map(r => ({ v: r[0], l: r[1] }))), chips('vis', 'Visibilità', VIS_OPTS), multi('remind', 'Promemoria', REM_EV.map(r => ({ v: r[0], l: r[1] }))));
      if (f.p.id && v.rec !== 'none') fl.unshift(chips('scope', 'Applica la modifica a', [{ v: 'this', l: 'Solo questo evento' }, { v: 'future', l: 'Questo e successivi' }, { v: 'all', l: 'Tutta la serie' }]));
      if (!v.allDay && v.start && v.end && v.end > v.start) { const cf = this.conflictsFor(v.date, v.start, v.end, v.who, f.p.id); if (cf.length) fl.push(note('Si sovrappone a «' + cf[0].title + '» (' + cf[0].start + '–' + cf[0].end + '). Puoi salvare comunque: è solo un avviso.', 'warn')); }
      return fl;
    }
    if (t === 'attivita') return [text('title', 'Titolo', { placeholder: 'Es. Prenotare il dentista', js: true }), area('note', 'Nota (facoltativa)'), chips('who', 'Assegnata a', this.memOpts(true)), date('due', 'Scadenza (facoltativa)'), chips('prio', 'Priorità', [{ v: 'bassa', l: 'Bassa' }, { v: 'media', l: 'Media' }, { v: 'alta', l: 'Alta' }]),
      chips('rec', 'Ricorrenza', REC.filter(r => r[0] !== 'yearly').map(r => ({ v: r[0], l: r[1] }))), chips('remind', 'Promemoria', [{ v: 'none', l: 'Nessuno' }, { v: 'due', l: 'Alla scadenza' }, { v: '1d', l: '1 giorno prima' }]), chips('vis', 'Visibilità', VIS_OPTS)];
    if (t === 'passaggio') return [text('title', 'Passaggio', { placeholder: 'Es. Chiedere un preventivo', js: true })];
    if (t === 'lista') return [text('name', 'Nome', { placeholder: 'Es. Regali di Natale', js: true }), chips('kind', 'Tipo', [{ v: 'spesa', l: 'Spesa' }, { v: 'casa', l: 'Casa' }, { v: 'viaggio', l: 'Viaggio' }, { v: 'custom', l: 'Personalizzata' }]), chips('vis', 'Visibilità', VIS_OPTS)];
    if (t === 'voce') { const l = D.lists.find(x => x.id === f.p.list); return [text('t', 'Voce', { js: true }), text('qty', 'Quantità (facoltativa)'), text('unit', 'Unità (kg, L, pz…)'), chips('sec', 'Sezione', l.sections.map(s => ({ v: s, l: s })))]; }
    if (t === 'documento') return [text('title', 'Titolo', { placeholder: 'Es. Polizza casa', js: true }), chips('cat', 'Categoria', [{ v: 'casa', l: 'Casa' }, { v: 'auto', l: 'Auto' }, { v: 'salute', l: 'Salute' }, { v: 'assicurazioni', l: 'Assicurazioni' }]), tog('fileOn', 'File allegato', 'Simulazione: nessun caricamento reale.'), date('issue', 'Data di emissione'), date('exp', 'Data di scadenza (facoltativa)'),
      chips('remind', 'Promemoria prima della scadenza', [{ v: '0', l: 'Nessuno' }, { v: '30', l: '30 giorni' }, { v: '60', l: '60 giorni' }, { v: '90', l: '90 giorni' }]), chips('owner', 'Proprietario', this.memOpts(false)), chips('vis', 'Visibilità', VIS_OPTS), tog('sensitive', 'Documento sensibile', 'Titolo e anteprima non compaiono nelle notifiche.')];
    if (t === 'rinnovo') return [date('issue', 'Data del rinnovo'), date('exp', 'Nuova scadenza'), text('note', 'Nota (facoltativa)', { placeholder: 'Es. Nuovo preventivo' })];
    if (t === 'obiettivo') return [text('name', 'Nome', { placeholder: 'Es. Nuova lavatrice', js: true }), money('target', 'Importo da raggiungere', { big: true }), date('date', 'Entro il (facoltativo)'), chips('acc', 'Dove tieni i fondi', this.accOpts('family')), money('saved', 'Già accantonato (facoltativo)'),
      note('Sul conto risparmio i fondi sono già esclusi dal saldo liquido. Su un conto liquido restano sul conto ma vengono riservati e sottratti dalla disponibilità.', '')];
    if (t === 'contributo') { const g = D.goals.find(x => x.id === f.p.id); return [chips('dir', 'Operazione', [{ v: 'add', l: 'Aggiungi fondi' }, { v: 'sub', l: 'Preleva' }], { cls: 'compact' }), money('amt', 'Importo', { big: true, js: true }), chips('from', v.dir === 'add' ? 'Dal conto' : 'Sul conto', this.accOpts('family')), date('date', 'Data'), text('note', 'Nota (facoltativa)'),
      note(v.from === g.acc ? 'Stesso conto dell\'obiettivo: i fondi vengono solo riservati, nessun movimento.' : 'I fondi si spostano con un trasferimento tra «' + this.accName(v.from) + '» e «' + this.accName(g.acc) + '», che non conta come spesa.', '')]; }
    if (t === 'budget') return [chips('cat', 'Categoria', this.catOpts('out'), { disabled: !!f.p.cat && !!(D.budgets[f.p.month || this.S.month] || {})[f.p.cat] }), money('amt', 'Limite mensile', { big: true, js: true }), tog('carry', 'Riporta il residuo del mese precedente', 'Il riporto è esplicito: il residuo non speso si somma al limite.'),
      note('Avvisi alle soglie del ' + D.settings.alerts.a + '% e del ' + D.settings.alerts.b + '%. Modificabili in Impostazioni › Notifiche. Il budget è un limite di spesa, non denaro accantonato.', '')];
    if (t === 'categoria') return [text('name', 'Nome', { js: true }), f.p.id ? null : chips('kind', 'Tipo', [{ v: 'out', l: 'Uscita' }, { v: 'in', l: 'Entrata' }]), chips('icon', 'Icona', CAT_ICONS.map(i => ({ v: i, l: i, icon: IC[i], onlyIcon: true }))), chips('t', 'Colore', this.slotOpts())];
    if (t === 'conto') return [text('name', 'Nome', { placeholder: 'Es. Conto vacanze', js: true }), chips('type', 'Tipo', Object.keys(ACC_TYPE).map(k => ({ v: k, l: ACC_TYPE[k], icon: IC[ACC_ICON[k]] }))), money('init', v.type === 'credit' ? 'Debito iniziale (0 se nessuno)' : 'Saldo iniziale', { big: true }), date('ref', 'Data di riferimento del saldo'), v.type === 'credit' ? money('limit', 'Plafond della carta') : null,
      v.type === 'credit' ? null : tog('liquid', 'Includi nel saldo liquido', 'Disattivalo per conti di risparmio o fondi da non spendere.'), chips('vis', 'Visibilità', this.isAdmin() ? VIS_OPTS : [VIS_OPTS[1]]), note('Casa non richiede credenziali bancarie: il saldo parte dal valore che indichi.', '')];
    if (t === 'invito') return [text('email', 'Email', { type: 'email', placeholder: 'nome@esempio.it', js: true }), chips('role', 'Ruolo', [{ v: 'member', l: 'Membro' }, { v: 'admin', l: 'Amministratore' }]), chips('days', 'L\'invito scade tra', [{ v: '3', l: '3 giorni' }, { v: '7', l: '7 giorni' }, { v: '14', l: '14 giorni' }]), note('Riceverà un link personale. Non c\'è iscrizione pubblica: solo chi è invitato può entrare.', '')];
    if (t === 'figlio') return [text('name', 'Nome', { js: true }), chips('t', 'Colore', this.slotOpts()), note('I profili figlio non hanno credenziali: servono per assegnare attività ed eventi.', '')];
    if (t === 'membro') { const m = D.members.find(x => x.id === f.p.id); const fl = [text('name', 'Nome visualizzato', { js: true }), chips('t', 'Colore', this.slotOpts())]; if (this.isAdmin() && !m.child && m.id !== u) fl.push(chips('role', 'Ruolo', [{ v: 'member', l: 'Membro' }, { v: 'admin', l: 'Amministratore' }])); return fl; }
    if (t === 'connessione') return [chips('dir', 'Direzione della sincronizzazione', [{ v: 'out', l: 'Da Casa al calendario' }, { v: 'in', l: 'Dal calendario a Casa' }, { v: 'both', l: 'Bidirezionale' }]), note('Permessi richiesti (simulazione): leggere e scrivere eventi dei calendari scelti. Nessun dato viene realmente scambiato.', 'warn')];
    return [];
  },
  validate() {
    const f = this.S.form, v = f.v, t = f.type, e = {}; const D = this.D;
    const need = (k, m) => { if (v[k] === undefined || v[k] === null || String(v[k]).trim() === '') e[k] = m; };
    const posMoney = (k, m) => { const c = parseC(v[k]); if (isNaN(c) || c <= 0) e[k] = m || 'Inserisci un importo maggiore di zero (es. 12,50).'; };
    if (t === 'spesa' || t === 'entrata') { posMoney('amt'); need('cat', 'Scegli una categoria.'); need('acc', 'Scegli un conto: con «Solo io» servono i tuoi conti personali.'); need('date', 'Indica la data.'); }
    else if (t === 'trasferimento') { posMoney('amt'); if (v.from === v.to) e.to = 'Scegli un conto di destinazione diverso dall\'origine.'; need('date', 'Indica la data.'); if (!e.amt && !isNaN(parseC(v.amt)) && v.from === v.from) { /* saldo non bloccante */ } }
    else if (t === 'bolletta') { need('name', 'Dai un nome alla bolletta.'); posMoney('amt'); need('due', 'Indica la scadenza.'); }
    else if (t === 'paga') { posMoney('amt'); need('date', 'Indica la data.'); if (v.date > TODAY) e.date = 'La data del pagamento non può essere futura.'; const oc = D.occ.find(x => x.id === f.p.occ); if (!oc || oc.status !== 'due') e.amt = 'Questa bolletta risulta già pagata.'; }
    else if (t === 'evento') { need('title', 'Scrivi un titolo.'); need('date', 'Indica la data.'); if (!v.allDay) { need('start', 'Indica l\'ora di inizio.'); need('end', 'Indica l\'ora di fine.'); if (!e.start && !e.end && v.end <= v.start) e.end = 'L\'ora di fine deve essere dopo l\'inizio.'; } if (!v.who.length) e.who = 'Scegli almeno un partecipante.'; }
    else if (t === 'attivita') need('title', 'Scrivi un titolo.');
    else if (t === 'passaggio') need('title', 'Scrivi il passaggio.');
    else if (t === 'lista') need('name', 'Dai un nome alla lista.');
    else if (t === 'voce') need('t', 'Scrivi il nome della voce.');
    else if (t === 'documento') { need('title', 'Scrivi un titolo.'); if (v.exp && v.issue && v.exp < v.issue) e.exp = 'La scadenza deve essere dopo l\'emissione.'; }
    else if (t === 'rinnovo') { need('exp', 'Indica la nuova scadenza.'); if (v.exp && v.exp <= TODAY) e.exp = 'La nuova scadenza deve essere futura.'; }
    else if (t === 'obiettivo') { need('name', 'Dai un nome all\'obiettivo.'); posMoney('target', 'Inserisci l\'importo da raggiungere.'); if (v.saved && isNaN(parseC(v.saved))) e.saved = 'Importo non valido.'; }
    else if (t === 'contributo') { posMoney('amt'); const g = D.goals.find(x => x.id === f.p.id); const c = parseC(v.amt); if (v.dir === 'sub' && !isNaN(c) && c > g.saved) e.amt = 'Puoi prelevare al massimo ' + eur(g.saved) + '.'; }
    else if (t === 'budget') { posMoney('amt', 'Inserisci il limite mensile (es. 300,00).'); need('cat', 'Scegli una categoria.'); }
    else if (t === 'categoria') need('name', 'Scrivi il nome della categoria.');
    else if (t === 'conto') { need('name', 'Dai un nome al conto.'); if (v.init !== '' && isNaN(parseC(v.init))) e.init = 'Importo non valido.'; if (v.type === 'credit' && (isNaN(parseC(v.limit)) || parseC(v.limit) <= 0)) e.limit = 'Indica il plafond della carta.'; }
    else if (t === 'invito') { need('email', 'Inserisci l\'email.'); if (!e.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Controlla l\'email: manca qualcosa (es. nome@esempio.it).'; if (!e.email && D.invites.some(i => i.status === 'pending' && i.email === v.email.trim())) e.email = 'Esiste già un invito per questo indirizzo.'; }
    else if (t === 'figlio' || t === 'membro') need('name', 'Scrivi un nome.');
    return e;
  },
  submitForm() {
    const f = this.S.form; if (!f || f.saving) return;
    const errs = this.validate(); f.err = errs;
    if (Object.keys(errs).length) { f.saveErr = ''; this.rf(); this._focus = false; this.tm.push(setTimeout(() => { try { const el = document.querySelector('.sheet [aria-invalid="true"]'); if (el) el.focus(); } catch (e) { /* noop */ } }, 30)); return; }
    const net = this.S.net;
    if (net.offline) {
      net.queue.push({ id: uid('q'), type: f.type, v: clone(f.v), p: clone(f.p), label: this.formTitle(f.type, f.p) });
      this.S.ov = null; this.S.form = null; this.toast('Sei offline: salvata come bozza non inviata. Non risulta ancora salvata.', { ms: 8000 }); return;
    }
    f.saving = true; f.saveErr = ''; this.rf();
    this.tm.push(setTimeout(() => {
      if (this.S.form !== f) return;
      if (net.error) { f.saving = false; f.saveErr = 'Impossibile salvare: il server non risponde. Quello che hai scritto è ancora qui, puoi riprovare.'; this.rf(); return; }
      this.applyForm(f.type, f.v, f.p, false); this.S.ov = null; this.S.form = null; this.rf();
    }, 380));
  },
  syncQueue() {
    const n = this.S.net;
    if (n.offline) { this.toast('Sei ancora offline: le bozze restano in attesa.'); return; }
    if (n.error) { this.toast('Il server non risponde: riprova tra poco. Le bozze non sono state perse.'); return; }
    const q = n.queue.slice(); n.queue = []; this._quiet = true;
    q.forEach(x => { if (!this._synced) this._synced = {}; if (this._synced[x.id]) return; this._synced[x.id] = 1; this.applyForm(x.type, x.v, x.p, true); });
    this._quiet = false; this.toast(q.length + (q.length === 1 ? ' bozza inviata' : ' bozze inviate') + ' e confermate dal server, senza duplicati.'); this.rf();
  },
  formTitle(t, p) {
    const o = { spesa: 'Nuova spesa', entrata: 'Nuova entrata', trasferimento: 'Trasferimento', bolletta: p && p.occ ? 'Modifica bolletta' : 'Nuova bolletta', paga: 'Segna come pagata', evento: p && p.id ? 'Modifica evento' : 'Nuovo evento', attivita: p && p.id ? 'Modifica attività' : 'Nuova attività', passaggio: 'Nuovo passaggio', lista: 'Nuova lista', voce: 'Modifica voce', documento: p && p.id ? 'Modifica documento' : 'Nuovo documento', rinnovo: 'Rinnova documento', obiettivo: 'Nuovo obiettivo', contributo: 'Fondi dell\'obiettivo', budget: 'Limite di budget', categoria: p && p.id ? 'Modifica categoria' : 'Nuova categoria', conto: p && p.id ? 'Modifica conto' : 'Nuovo conto', invito: 'Invita un membro', figlio: 'Nuovo profilo figlio', membro: 'Modifica profilo', connessione: 'Collega calendario' }[t] || 'Modulo';
    if ((t === 'spesa' || t === 'entrata') && p && p.id) return 'Modifica movimento';
    return o;
  },
  budgetInfo(cat, month, amt) {
    const b0 = this.bud(month, cat); if (!b0 || b0.pct === null) return { msg: '', notif: null };
    const al = this.D.settings.alerts; const p0 = b0.pct, p1 = (b0.spent + amt) / b0.tot * 100; const c = this.cat(cat).name; let m = '';
    if (p0 < al.b && p1 >= al.b) m = c + ': hai raggiunto il ' + al.b + '% del budget.';
    else if (p0 < al.a && p1 >= al.a) m = c + ': hai superato l\'' + al.a + '% del budget.';
    const left = b0.tot - b0.spent - amt;
    return {
      msg: (m ? ' ' + m : '') + ' Nuovo residuo ' + c + ': ' + eur(left) + (left < 0 ? ' (oltre il limite)' : '') + '.',
      notif: m ? { type: 'budget', title: 'Budget ' + c + ' al ' + Math.round(p1) + '%', text: 'Residuo ' + eur(left) + ' su ' + eur(b0.tot, { nocents: true }), link: { k: 'budget', id: cat } } : null
    };
  },
  applyForm(t, v, p) {
    const D = this.D, u = this.S.user;
    if (t === 'spesa' || t === 'entrata') {
      const amt = parseC(v.amt), type = v.kind === 'entrata' ? 'in' : 'out';
      if (p.id) { this.mutate(d => { const m = d.mov.find(x => x.id === p.id); Object.assign(m, { type: type, amt: amt, date: v.date, cat: v.cat, acc: v.acc, who: v.who, desc: v.desc.trim(), note: v.note, vis: v.vis, owner: v.vis === 'me' ? u : null, receipt: v.receiptOn ? 'ricevuta-demo.jpg' : '' }); }, 'Movimento aggiornato.'); return; }
      const bi = (type === 'out' && v.vis !== 'me' && v.date <= TODAY) ? this.budgetInfo(v.cat, v.date.slice(0, 7), amt) : { msg: '', notif: null };
      this.mutate(d => {
        if (bi.notif) this.notify(d, bi.notif);
        d.mov.push({ id: uid('m'), type: type, amt: amt, date: v.date, cat: v.cat, acc: v.acc, desc: v.desc.trim(), who: v.who, note: v.note, vis: v.vis, owner: v.vis === 'me' ? u : null, receipt: v.receiptOn ? 'ricevuta-demo.jpg' : '' });
      }, (type === 'in' ? 'Entrata di ' : 'Spesa di ') + eur(amt) + ' aggiunta.' + bi.msg);
    } else if (t === 'trasferimento') {
      const amt = parseC(v.amt); const fa = this.acct(v.from), ta = this.acct(v.to);
      this.mutate(d => { d.mov.push({ id: uid('m'), type: 'tr', amt: amt, date: v.date, cat: 'altro', acc: v.from, to: v.to, desc: v.desc.trim() || ('Da ' + fa.name + ' a ' + ta.name), who: u, note: '', vis: (fa.vis === 'me' && ta.vis === 'me') ? 'me' : 'family', owner: (fa.vis === 'me' && ta.vis === 'me') ? u : null }); }, eur(amt) + ' trasferiti: totale e risultato del mese ' + ((fa.vis === 'me') !== (ta.vis === 'me') ? 'della famiglia aggiornati.' : 'invariati.'));
    } else if (t === 'bolletta') {
      const amt = parseC(v.amt);
      if (p.occ) {
        this.mutate(d => {
          const oc = d.occ.find(x => x.id === p.occ), b = d.bills.find(x => x.id === oc.bill);
          oc.due = v.due; oc.amt = amt;
          if (v.scope === 'series' || v.freq === 'once') { Object.assign(b, { name: v.name.trim(), provider: v.provider.trim(), cat: v.cat, acc: v.acc, amt: amt, variable: v.variable, freq: v.freq, assignee: v.assignee, remind: +v.remind, note: v.note }); d.occ.forEach(x => { if (x.bill === b.id && x.status === 'due' && x.id !== oc.id) x.amt = amt; }); }
        }, v.scope === 'series' ? 'Bolletta aggiornata per questa e le prossime scadenze.' : 'Aggiornata solo questa scadenza.'); return;
      }
      this.mutate(d => { const bid = uid('b'); d.bills.push({ id: bid, name: v.name.trim(), provider: v.provider.trim() || '—', cat: v.cat, acc: v.acc, amt: amt, variable: v.variable, freq: v.freq, assignee: v.assignee, remind: +v.remind, note: v.note }); d.occ.push({ id: uid('q'), bill: bid, due: v.due, amt: amt, status: 'due' }); }, 'Bolletta «' + v.name.trim() + '» aggiunta per il ' + dIT(v.due) + '.');
    } else if (t === 'paga') { this.payOcc(p.occ, parseC(v.amt), v.date, v.acc); }
    else if (t === 'evento') {
      const base = { title: v.title.trim(), allDay: v.allDay, start: v.allDay ? '' : v.start, end: v.allDay ? '' : v.end, who: v.who.slice(), place: v.place.trim(), note: v.note, t: v.t, remind: v.remind.slice() };
      if (!p.id) { this.mutate(d => { d.events.push(Object.assign({ id: uid('e'), date: v.date, rec: v.rec, vis: v.vis, owner: u, ex: {} }, base)); }, 'Evento «' + base.title + '» salvato per il ' + dIT(v.date) + '.'); return; }
      this.mutate(d => {
        const e = d.events.find(x => x.id === p.id);
        if (e.rec === 'none' || v.scope === 'all') { Object.assign(e, base, { rec: v.rec, vis: v.vis }); if (e.rec === 'none') e.date = v.date; else if (v.date !== p.date) e.date = addD(e.date, diffDays(v.date, p.date)); }
        else if (v.scope === 'this') { e.ex = e.ex || {}; e.ex[p.date] = { o: Object.assign({}, base, { date: v.date }) }; }
        else { const keep = Object.assign({}, clone(e), { id: uid('e'), ex: {} }); Object.assign(keep, base, { date: v.date, rec: v.rec, vis: v.vis }); delete keep.until; e.until = addD(p.date, -1); if (p.date <= e.date) d.events = d.events.filter(x => x.id !== e.id); d.events.push(keep); }
      }, 'Evento aggiornato' + (v.scope === 'this' ? ' (solo questo).' : v.scope === 'future' ? ' (questo e successivi).' : '.'));
    } else if (t === 'attivita') {
      if (p.id) { this.mutate(d => { Object.assign(d.tasks.find(x => x.id === p.id), { title: v.title.trim(), note: v.note, who: v.who, due: v.due, prio: v.prio, rec: v.rec, remind: v.remind, vis: v.vis }); }, 'Attività aggiornata.'); return; }
      this.mutate(d => {
        const id = uid('t'); d.tasks.push({ id: id, title: v.title.trim(), note: v.note, who: v.who, due: v.due, prio: v.prio, rec: v.rec, remind: v.remind, sub: [], done: false, by: null, at: null, vis: v.vis, owner: u, created: TODAY });
        if (v.who !== u && v.vis !== 'me') this.notify(d, { to: [v.who], type: 'task', title: this.me().name + ' ti ha assegnato un\'attività', text: v.title.trim() + (v.due ? ' · entro il ' + dIT(v.due) : ''), link: { k: 'task', id: id } });
      }, v.who !== u ? 'Attività assegnata a ' + this.mem(v.who).name + ': riceverà una notifica.' : 'Attività creata.');
    } else if (t === 'passaggio') { this.mutate(d => { d.tasks.find(x => x.id === p.task).sub.push({ id: uid('s'), t: v.title.trim(), done: false }); }, 'Passaggio aggiunto.'); }
    else if (t === 'lista') {
      const secs = { spesa: ['Freschi', 'Dispensa', 'Casa'], casa: ['Da fare'], viaggio: ['Prima di partire', 'In valigia'], custom: ['Voci'] }[v.kind];
      if (p.id) { this.mutate(d => { Object.assign(d.lists.find(x => x.id === p.id), { name: v.name.trim(), vis: v.vis }); }, 'Lista aggiornata.'); return; }
      this.mutate(d => { const id = uid('l'); d.lists.push({ id: id, name: v.name.trim(), kind: v.kind, vis: v.vis, owner: u, sections: secs, items: [] }); this.S.lst.open = id; this.S.sub.liste = 'liste'; }, 'Lista «' + v.name.trim() + '» creata.');
    } else if (t === 'voce') { this.mutate(d => { Object.assign(d.lists.find(x => x.id === p.list).items.find(x => x.id === p.item), { t: v.t.trim(), qty: v.qty.trim(), unit: v.unit.trim(), sec: v.sec }); }, 'Voce aggiornata.'); }
    else if (t === 'documento') {
      const base = { title: v.title.trim(), cat: v.cat, file: v.fileOn ? (v.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.pdf') : '', issue: v.issue, exp: v.exp, owner: v.owner, vis: v.vis, remind: +v.remind, sensitive: v.sensitive };
      if (p.id) { this.mutate(d => { Object.assign(d.docs.find(x => x.id === p.id), base); }, 'Documento aggiornato.'); return; }
      this.mutate(d => { d.docs.push(Object.assign({ id: uid('d'), hist: [] }, base)); if (base.exp && base.remind) this.notify(d, { type: 'doc', title: v.sensitive ? 'Promemoria impostato' : 'Promemoria per «' + base.title + '»', text: v.sensitive ? 'Ti avviseremo prima della scadenza.' : 'Ti avviseremo ' + base.remind + ' giorni prima del ' + dIT(base.exp) + '.', link: { k: 'doc', id: d.docs[d.docs.length - 1].id } }); }, 'Documento aggiunto' + (base.exp && base.remind ? ' con promemoria ' + base.remind + ' giorni prima.' : '.'));
    } else if (t === 'rinnovo') { this.mutate(d => { const x = d.docs.find(y => y.id === p.id); x.hist.unshift({ date: v.issue, exp: v.exp, note: v.note || 'Rinnovo', prev: x.exp }); x.exp = v.exp; x.issue = v.issue; }, 'Documento rinnovato fino al ' + dIT(v.exp) + '.'); }
    else if (t === 'obiettivo') {
      const target = parseC(v.target), saved = v.saved ? parseC(v.saved) : 0;
      this.mutate(d => { d.goals.push({ id: uid('g'), name: v.name.trim(), target: target, saved: saved, acc: v.acc, date: v.date, contrib: saved > 0 ? [{ id: uid('c'), date: TODAY, amt: saved, note: 'Importo iniziale' }] : [] }); }, 'Obiettivo «' + v.name.trim() + '» creato.');
    } else if (t === 'contributo') {
      const amt = parseC(v.amt), add = v.dir === 'add';
      this.mutate(d => {
        const g = d.goals.find(x => x.id === p.id);
        if (v.from !== g.acc) d.mov.push({ id: uid('m'), type: 'tr', amt: amt, date: v.date, cat: 'altro', acc: add ? v.from : g.acc, to: add ? g.acc : v.from, desc: (add ? 'Contributo a ' : 'Prelievo da ') + g.name, who: u, note: '', vis: 'family', owner: null });
        g.saved += add ? amt : -amt; g.contrib.unshift({ id: uid('c'), date: v.date, amt: add ? amt : -amt, note: v.note });
      }, add ? eur(amt) + ' aggiunti all\'obiettivo.' : eur(amt) + ' prelevati dall\'obiettivo.');
    } else if (t === 'budget') {
      const month = p.month || this.S.month, amt = parseC(v.amt);
      this.mutate(d => { d.budgets[month] = d.budgets[month] || {}; d.budgets[month][v.cat] = { p: amt, carry: v.carry }; }, 'Budget ' + this.cat(v.cat).name + ': ' + eur(amt, { nocents: true }) + ' per ' + MESI[+month.slice(5) - 1] + '.');
    } else if (t === 'categoria') {
      if (p.id) { this.mutate(d => { Object.assign(d.cats.find(x => x.id === p.id), { name: v.name.trim(), icon: v.icon, t: v.t }); }, 'Categoria aggiornata.'); return; }
      this.mutate(d => { d.cats.push({ id: 'c_' + uid(''), name: v.name.trim(), icon: v.icon, t: v.t, kind: v.kind }); }, 'Categoria «' + v.name.trim() + '» creata.');
    } else if (t === 'conto') {
      const init = v.init ? parseC(v.init) : 0; const vis = this.isAdmin() ? v.vis : 'me';
      const base = { name: v.name.trim(), type: v.type, init: init, ref: v.ref, liquid: v.type === 'credit' ? false : v.liquid, vis: vis, owner: vis === 'me' ? u : undefined, limit: v.type === 'credit' ? parseC(v.limit) : undefined };
      if (p.id) { this.mutate(d => { Object.assign(d.accounts.find(x => x.id === p.id), base); }, 'Conto aggiornato.'); return; }
      this.mutate(d => { d.accounts.push(Object.assign({ id: uid('a') }, base)); }, 'Conto «' + base.name + '» creato.');
    } else if (t === 'invito') {
      if (this._api && this._api.createInvite) {
        this._api.createInvite({ email: v.email.trim(), role: v.role, days: +v.days }).then(res => {
          if (!res.ok) { this.toast(res.data.error || 'Impossibile creare l\'invito.'); return; }
          const inv = res.data.invite;
          this.mutate(d => {
            d.invites = (d.invites || []).filter(i => i.email !== inv.email || i.status === 'revoked');
            d.invites.unshift({ id: inv.id, email: inv.email, role: inv.role, exp: inv.exp, status: 'pending', token: inv.token, url: inv.url });
          }, 'Invito creato per ' + inv.email + '. Copia il link e invialo.');
          this.copyInvite(inv);
        }).catch(() => this.toast('Impossibile creare l\'invito.'));
        return;
      }
      this.mutate(d => { const id = uid('inv'); d.invites.push({ id: id, email: v.email.trim(), role: v.role, exp: addD(TODAY, +v.days), status: 'pending' }); }, 'Invito creato per ' + v.email.trim() + ' · scade tra ' + v.days + ' giorni.');
    } else if (t === 'figlio') { this.mutate(d => { d.members.push({ id: uid('k'), name: v.name.trim(), role: 'child', t: v.t, child: true, email: '' }); }, 'Profilo di ' + v.name.trim() + ' aggiunto.'); }
    else if (t === 'membro') { this.mutate(d => { Object.assign(d.members.find(x => x.id === p.id), { name: v.name.trim(), t: v.t, role: v.role || d.members.find(x => x.id === p.id).role }); }, 'Profilo aggiornato.'); }
    else if (t === 'connessione') { this.mutate(d => { d.settings.cal[p.k] = { state: 'on', dir: v.dir }; }, p.name + ' collegato (simulazione).'); }
  }
});

/* =====================================================================
   CASA · overlay (dettagli, moduli, menu), accesso e renderVals
   ===================================================================== */
const BTN = (label, cls, fn, o) => Object.assign({ label: label, cls: cls || 'secondary', onClick: fn, disabled: false, loading: false, hasIcon: false }, o || {});
const KVG = (title, pairs) => ({ title: title || '', hasTitle: !!title, rows: pairs.filter(Boolean).map(p => ({ k: p[0], v: p[1], cls: p[2] || '' })) });
const NOTIF_IC = { bill: 'wallet', budget: 'target', task: 'list', doc: 'file', event: 'calendar', sys: 'users' };

Object.assign(Component.prototype, {
  decorate(fields) {
    const f = this.S.form;
    return fields.filter(Boolean).map(x => {
      const val = f.v[x.key]; const o = Object.assign({}, x);
      o.id = 'fld-' + x.key; o.descId = 'err-' + x.key; o.value = val == null ? '' : val; o['is' + cap(x.k)] = true;
      o.error = f.err[x.key] || ''; o.hasError = !!o.error; o.invalid = !!o.error; o.hasHint = !!x.hint; o.type = x.type || 'text';
      o.fcls = (x.cls || '') + (x.big ? ' big' : '') + (o.hasError ? ' has-err' : '');
      o.focus = x.js ? 'js-focus' : '';
      o.onInput = e => this.setField(x.key, e.target.value);
      if (x.k === 'chips' || x.k === 'multi') {
        o.options = x.options.map(op => {
          const on = x.k === 'chips' ? val === op.v : (val || []).indexOf(op.v) >= 0;
          return { label: op.onlyIcon ? '' : op.l, aria: op.l, on: on, cls: (on ? 'on' : '') + (op.onlyIcon ? ' icononly' : ''), t: op.t, hasDot: op.t !== undefined && !op.icon, icon: op.icon, hasIcon: !!op.icon, hasLabel: !op.onlyIcon, disabled: !!x.disabled, pick: () => x.k === 'chips' ? this.setField(x.key, op.v) : this.toggleMulti(x.key, op.v) };
        });
      }
      if (x.k === 'toggle') { o.checked = !!val; o.on = val ? 'on' : ''; o.toggle = () => this.setField(x.key, !val); }
      if (x.k === 'note') o.ncls = x.tone;
      return o;
    });
  },
  isRead(n) { return n.read || (n.rd || []).indexOf(this.S.user) >= 0; },
  markRead(id, all) {
    const u = this.S.user;
    this.D.notifs.forEach(n => { if (n.to.indexOf(u) >= 0 && (all || n.id === id)) { n.rd = (n.rd || []).concat([u]); } });
    this.save(); this.rf();
  },
  sheetKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); this.closeOv(); return; }
    if (e.key === 'Enter' && this.S.form && e.target && e.target.tagName === 'INPUT') { e.preventDefault(); this.submitForm(); }
  },
  notifRows() {
    const u = this.S.user, tab = this.S.notifTab;
    const l = this.D.notifs.filter(n => n.to.indexOf(u) >= 0 && (tab === 'all' || !this.isRead(n))).sort((a, b) => a.at < b.at ? 1 : -1);
    const map = {}; l.forEach(n => { (map[n.at.slice(0, 10)] = map[n.at.slice(0, 10)] || []).push(n); });
    return Object.keys(map).sort().reverse().map(d => G(relDay(d) === 'Oggi' || relDay(d) === 'Ieri' ? relDay(d) : longDate(d), map[d].map(n => {
      let title = n.title, text = n.text;
      if (n.link && n.link.k === 'doc') { const dc = this.D.docs.find(x => x.id === n.link.id); if (dc && dc.sensitive) { title = 'Documento in scadenza'; text = 'Apri Casa per i dettagli.'; } }
      const rd = this.isRead(n);
      return ROW({ lead: 'icon', icon: IC[NOTIF_IC[n.type]] || IC.bell, t: rd ? 7 : 0, title: title, sub: text, trail: n.at.slice(11, 16), trailCls: 'mute small', badge: rd ? '' : 'Nuova', badgeTone: 'acc', cls: rd ? '' : 'unread', onClick: () => { this.markRead(n.id); this.linkTo(n.link); } });
    })));
  },
  searchGroups() {
    const q = this.S.searchQ.trim().toLowerCase(), D = this.D; const hit = s => (s || '').toLowerCase().indexOf(q) >= 0; const g = [];
    if (!q) {
      return [G('Scorciatoie', [
        ROW({ lead: 'icon', icon: IC.minus, t: 0, title: 'Aggiungi una spesa', onClick: () => { this.S.ov = null; this.openForm('spesa'); } }),
        ROW({ lead: 'icon', icon: IC.repeat, t: 2, title: 'Bollette in scadenza', onClick: () => { this.go('finanze', 'bollette'); } }),
        ROW({ lead: 'icon', icon: IC.cart, t: 1, title: 'Lista della spesa', onClick: () => { this.S.ov = null; this.linkTo({ k: 'list', id: 'l1' }); } })]),
      G('', [ROW({ lead: 'none', title: 'Cerca movimenti, bollette, eventi, attività, voci delle liste, documenti e persone.', sub: 'Vedi solo ciò che puoi vedere: gli elementi «Solo io» degli altri non compaiono mai.', static: true })])];
    }
    const mv = D.mov.filter(m => this.vis(m) && (hit(m.desc) || hit(this.cat(m.cat).name) || hit(eur(m.amt)))).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 5);
    if (mv.length) g.push(G('Movimenti', mv.map(m => this.movRow(m))));
    const bs = D.occ.filter(o => o.status === 'due' && (hit(this.billOf(o).name) || hit(this.billOf(o).provider))).slice(0, 4); if (bs.length) g.push(G('Bollette', bs.map(o => this.occRow(o, true))));
    const ev = this.eventsIn(addD(TODAY, -30), addD(TODAY, 90), false).filter(e => hit(e.title) || hit(e.place)).slice(0, 5); if (ev.length) g.push(G('Eventi', ev.map(e => this.evRow(e, true))));
    const ts = D.tasks.filter(t => this.vis(t) && (hit(t.title) || hit(t.note))).slice(0, 5); if (ts.length) g.push(G('Attività', ts.map(t => this.taskRow(t))));
    const it = []; D.lists.filter(l => this.vis(l)).forEach(l => l.items.forEach(i => { if (hit(i.t)) it.push(ROW({ lead: 'icon', icon: IC.cart, t: 1, title: i.t, sub: 'Voce in «' + l.name + '»' + (i.done ? ' · completata' : ''), onClick: () => { this.S.ov = null; this.linkTo({ k: 'list', id: l.id }); } })); }));
    if (it.length) g.push(G('Voci delle liste', it.slice(0, 5)));
    const ds = D.docs.filter(x => this.vis(x) && (hit(x.title) || hit(x.cat))).slice(0, 4); if (ds.length) g.push(G('Documenti', ds.map(x => this.docRow(x))));
    const ms = D.members.filter(m => hit(m.name) || hit(m.email)); if (ms.length) g.push(G('Persone', ms.map(m => ROW({ lead: 'avatar', t: m.t, initials: this.mem(m.id).ini, title: m.name, sub: this.roleLabel(m), onClick: () => this.openOv({ k: 'member', id: m.id }) }))));
    return g;
  },

  /* ---------- costruzione dell'overlay corrente ---------- */
  ovBuild() {
    const o = this.S.ov; if (!o) return { open: false };
    const D = this.D, u = this.S.user, S = this.S;
    const ov = { open: true, cls: 'modal', title: '', hero: null, hasHero: false, banner: null, hasBanner: false, paras: [], hasParas: false, fields: [], hasFields: false, groups: [], hasGroups: false, rowGroups: [], hasRows: false, foot: [], hasFoot: false, seg: null, hasSeg: false, hasSearch: false, close: () => this.closeOv(), onKey: e => this.sheetKey(e) };
    const hero = h => { ov.hero = Object.assign({ hasIcon: !!h.icon, hasAmount: !!h.amount, hasAv: !!h.ini, badges: [] }, h); ov.hero.hasBadges = ov.hero.badges.length > 0; ov.hero.t = h.t === undefined ? 7 : h.t; ov.hasHero = true; };
    const fin = () => { ov.hasFoot = ov.foot.length > 0; ov.hasGroups = ov.groups.length > 0; ov.hasRows = ov.rowGroups.length > 0; ov.hasParas = ov.paras.length > 0; ov.hasFields = ov.fields.length > 0; return ov; };
    const closeFn = () => this.closeOv(true);
    const edit = (type, p) => () => { this.S.ov = null; this.openForm(type, p); };
    const bad = () => { this.S.ov = null; return { open: false }; };

    switch (o.k) {
      case 'form': {
        const f = S.form; if (!f) return { open: false };
        ov.title = this.formTitle(f.type, f.p); ov.isForm = true; ov.fields = this.decorate(this.fdef());
        if (f.saveErr) { ov.banner = { tone: 'err', icon: IC.alert, title: 'Salvataggio non riuscito', text: f.saveErr, actions: [] }; }
        else if (f.confirm) ov.banner = { tone: 'warn', icon: IC.alert, title: 'Scartare le modifiche?', text: 'Hai modifiche non salvate: se chiudi andranno perse.', actions: [{ label: 'Continua a modificare', onClick: () => { f.confirm = false; this.rf(); } }, { label: 'Scarta', onClick: closeFn }] };
        else if (S.net.offline) ov.banner = { tone: 'warn', icon: IC.wifioff, title: 'Sei offline', text: 'Il modulo verrà salvato come bozza e inviato quando torni online. Non risulterà salvato finché il server non conferma.', actions: [] };
        if (ov.banner) { ov.banner.hasActions = ov.banner.actions.length > 0; ov.hasBanner = true; }
        ov.foot.push(BTN('Annulla', 'secondary', () => this.closeOv()));
        ov.foot.push(BTN(f.saving ? 'Salvataggio…' : (S.net.offline ? 'Salva come bozza' : (f.saveErr ? 'Riprova' : 'Salva')), 'primary', () => this.submitForm(), { loading: f.saving, disabled: f.saving }));
        if (f.type === 'budget' && (D.budgets[f.p.month || S.month] || {})[f.p.cat]) ov.foot.unshift(BTN('Rimuovi limite', 'danger', () => { this.S.ov = null; this.S.form = null; this.askDelete('budget', f.p.cat, { month: f.p.month || S.month }); }));
        if (f.type === 'voce') ov.foot.unshift(BTN('Elimina', 'danger', () => { this.S.ov = null; this.S.form = null; this.askDelete('voce', f.p.item, { list: f.p.list }); }));
        return fin();
      }
      case 'confirm': {
        ov.title = o.title; ov.paras = [o.text]; ov.cls = 'modal sm';
        if (!o.hideCancel) ov.foot.push(BTN(o.cancel || 'Annulla', 'secondary', closeFn));
        ov.foot.push(BTN(o.ok || 'Conferma', o.danger ? 'danger' : 'primary', o.onOk)); return fin();
      }
      case 'plus': {
        ov.title = 'Aggiungi'; ov.cls = 'modal menu';
        const items = [['spesa', 'Spesa', 'minus', 0, 'Registra un acquisto in pochi tocchi'], ['entrata', 'Entrata', 'plus', 1, 'Stipendio, rimborso, altro'], ['trasferimento', 'Trasferimento', 'transfer', 7, 'Tra due conti, senza contare come spesa'], ['bolletta', 'Bolletta', 'repeat', 2, 'Scadenza una tantum o ricorrente'], ['evento', 'Evento', 'calendar', 3, 'Appuntamento condiviso o personale'], ['attivita', 'Attività', 'list', 4, 'Assegnala a chi se ne occupa'], ['lista', 'Lista', 'cart', 5, 'Spesa, casa, viaggio'], ['documento', 'Documento', 'file', 8, 'Con scadenza e promemoria']];
        const first = { finanze: 'spesa', calendario: 'evento', liste: 'attivita', famiglia: 'documento' }[S.route];
        if (first) items.sort((a, b) => (a[0] === first ? -1 : b[0] === first ? 1 : 0));
        ov.rowGroups = [G('', items.map(i => ROW({ lead: 'icon', icon: IC[i[2]], t: i[3], title: i[1], sub: i[4], chev: true, onClick: () => { this.S.ov = null; this.openForm(i[0]); } })))]; return fin();
      }
      case 'avatar': {
        const me = this.me(); ov.title = me.name; ov.cls = 'modal menu';
        const sw = D.members.filter(m => !m.child && m.id !== u).map(m => ROW({ lead: 'avatar', t: m.t, initials: this.mem(m.id).ini, title: 'Visualizza come ' + m.name, sub: 'Per provare privacy e permessi (demo)', onClick: () => { S.user = m.id; S.scope = 'famiglia'; S.ov = null; this.toast('Ora vedi Casa come ' + m.name + '.'); } }));
        ov.rowGroups = [G('', [ROW({ lead: 'avatar', t: me.t, initials: me.ini, title: 'Profilo', sub: this.roleLabel(me), chev: true, onClick: () => { S.fam.page = 'profilo'; this.go('famiglia', 'impostazioni'); } })].concat(sw)),
        G('Prototipo', [ROW({ lead: 'icon', icon: IC.moon, t: 8, title: 'Aspetto', sub: 'Tema ' + S.theme + ' · tocca per cambiare', onClick: () => { S.theme = { sistema: 'chiaro', chiaro: 'scuro', scuro: 'sistema' }[S.theme]; this.rf(); } }), this.swRow('Simula offline', 'Prova bozze e riconciliazione', S.net.offline, () => { this.toggleOffline(); }, 'wifioff', 6), ROW({ lead: 'icon', icon: IC.sliders, t: 9, title: 'Strumenti demo', chev: true, onClick: () => { S.fam.page = 'demo'; this.go('famiglia', 'impostazioni'); } })]),
        G('', [ROW({ lead: 'icon', icon: IC.logout, t: 6, title: 'Esci', onClick: () => this.logout() })])]; return fin();
      }
      case 'notif': {
        ov.title = 'Notifiche'; ov.cls = 'drawer'; const unread = D.notifs.filter(n => n.to.indexOf(u) >= 0 && !this.isRead(n)).length;
        ov.seg = this.seg([['unread', 'Non lette ' + unread], ['all', 'Tutte']], S.notifTab, v => { S.notifTab = v; this.rf(); }); ov.hasSeg = true;
        ov.rowGroups = this.notifRows();
        if (!ov.rowGroups.length) { ov.paras = [S.notifTab === 'unread' ? 'Sei in pari: nessuna notifica da leggere.' : 'Nessuna notifica per ora.']; }
        ov.foot.push(BTN('Preferenze', 'secondary', () => { S.fam.page = 'notifiche'; this.go('famiglia', 'impostazioni'); }));
        ov.foot.push(BTN('Segna tutte come lette', 'primary', () => this.markRead(null, true), { disabled: unread === 0 })); return fin();
      }
      case 'search': {
        ov.cls = 'search'; ov.title = 'Cerca'; ov.hasSearch = true; ov.searchValue = S.searchQ; ov.onSearch = e => { S.searchQ = e.target.value; this.rf(); };
        ov.rowGroups = this.searchGroups();
        if (S.searchQ.trim() && !ov.rowGroups.length) ov.paras = ['Nessun risultato per «' + S.searchQ.trim() + '». Controlla l\'ortografia o prova con una parola più breve.']; return fin();
      }
      case 'export': {
        ov.title = 'Esporta'; ov.cls = 'modal menu';
        ov.rowGroups = [G('', [this.lnkRow('Movimenti in CSV', 'Separatore «;» per Excel', () => this.doExport('csv'), 'download', 1), this.lnkRow('Tutti i dati in JSON', 'Include solo ciò che puoi vedere', () => this.doExport('json'), 'download', 0)])];
        ov.paras = ['Gli elementi «Solo io» degli altri membri non vengono mai inclusi.']; return fin();
      }
      case 'avail': {
        const f = this.fin(); ov.title = 'Come si calcola'; ov.cls = 'drawer';
        hero({ title: 'Disponibilità stimata', amount: this.money(f.avail), amountCls: '', sub: 'Quanto puoi spendere fino al ' + dIT(f.end) });
        ov.groups = [KVG('Calcolo', [['Saldo liquido', this.money(f.liquid)], ['− Pagamenti previsti fino al ' + dIT(f.end).slice(0, 5), this.money(-f.pend), 'neg'], ['− Fondi riservati', this.money(-f.reserved), 'neg'], ['= Disponibilità stimata', this.money(f.avail), 'strong']])];
        ov.paras = ['Il saldo liquido comprende i conti utilizzabili (conto comune e contanti). Il conto risparmio è escluso e i suoi fondi non vengono sottratti due volte.', 'Le bollette già pagate non vengono sottratte di nuovo: sono già nel saldo. I movimenti personali «Solo io» non entrano mai nei totali della famiglia.'];
        ov.rowGroups = [G('Pagamenti inclusi', f.pendList.map(x => this.occRow(x, true)))];
        ov.seg = this.seg([['month', 'Fine mese'], ['30', 'Prossimi 30 giorni']], S.win, v => { S.win = v; this.rf(); }); ov.hasSeg = true;
        ov.foot.push(BTN('Chiudi', 'primary', closeFn)); return fin();
      }
      case 'mov': {
        const m = D.mov.find(x => x.id === o.id); if (!m || !this.vis(m)) return bad();
        const c = this.cat(m.cat), tr = m.type === 'tr', sign = m.type === 'in' ? 1 : -1; ov.cls = 'drawer'; ov.title = tr ? 'Trasferimento' : (m.type === 'in' ? 'Entrata' : 'Spesa');
        const bd = []; if (m.date > TODAY) bd.push({ label: 'Previsto', tone: 'warn' }); if (m.vis === 'me') bd.push({ label: 'Solo io', tone: 'priv' });
        hero({ icon: tr ? IC.transfer : (IC[c.icon] || IC.tag), t: tr ? 7 : c.t, title: m.desc || (tr ? 'Trasferimento' : c.name), amount: tr ? this.money(m.amt) : this.money(sign * m.amt, { plus: sign > 0 }), amountCls: tr ? '' : sign > 0 ? 'pos' : '', sub: longDate(m.date) + ' ' + m.date.slice(0, 4), badges: bd });
        ov.groups = [KVG('', [tr ? ['Da', this.accName(m.acc)] : ['Categoria', c.name], tr ? ['A', this.accName(m.to)] : ['Conto', this.accName(m.acc)], [tr ? 'Registrato da' : (m.type === 'in' ? 'Ricevuto da' : 'Pagato da'), this.mem(m.who).name], ['Visibilità', m.vis === 'me' ? 'Solo io' : 'Condiviso con la famiglia'], ['Proprietario', m.vis === 'me' ? this.mem(m.owner).name : 'Famiglia'], m.note ? ['Nota', m.note] : null, m.receipt ? ['Ricevuta', 'ricevuta-demo.jpg (simulata)'] : null, m.date > TODAY ? ['Stato', 'Previsto: non incide ancora sul saldo'] : ['Stato', 'Contabilizzato']])];
        if (m.bill) { const oc = D.occ.find(x => x.id === m.bill); ov.banner = { tone: '', icon: IC.link, title: 'Collegato a una bolletta', text: 'Per annullarlo usa «Annulla pagamento» nella bolletta: così stato e movimento restano coerenti.', actions: oc ? [{ label: 'Apri la bolletta', onClick: () => this.openOv({ k: 'bill', id: oc.id }) }] : [] }; ov.banner.hasActions = ov.banner.actions.length > 0; ov.hasBanner = true; }
        else { if (!tr) ov.foot.push(BTN('Modifica', 'secondary', edit('spesa', { id: m.id }))); ov.foot.push(BTN('Elimina', 'danger', () => { this.S.ov = null; this.askDelete('mov', m.id); })); }
        return fin();
      }
      case 'bill': {
        const oc = D.occ.find(x => x.id === o.id); if (!oc) return bad(); const b = this.billOf(oc), bd = this.occBadge(oc), c = this.cat(b.cat); ov.cls = 'drawer'; ov.title = 'Bolletta';
        hero({ icon: IC[c.icon] || IC.tag, t: c.t, title: b.name, amount: (b.variable && oc.status === 'due' ? '~' : '') + this.money(oc.status === 'paid' ? oc.paidAmt : oc.amt), sub: b.provider + ' · ' + relDay(oc.due).toLowerCase() + ', ' + dIT(oc.due), badges: [bd] });
        const next = D.occ.filter(x => x.bill === b.id && x.status === 'due' && x.id !== oc.id && x.due > oc.due).sort((a, b2) => a.due < b2.due ? -1 : 1)[0];
        const pairs = [['Scadenza', dIT(oc.due)], ['Importo', (b.variable ? 'Variabile · stima ' : 'Fisso · ') + eur(oc.amt)], ['Categoria', c.name], ['Conto di addebito', this.accName(oc.status === 'paid' ? oc.acc : b.acc)], ['Periodicità', FREQ[b.freq]], ['Se ne occupa', this.mem(b.assignee).name], ['Promemoria', b.remind ? b.remind + (b.remind === 1 ? ' giorno prima' : ' giorni prima') : 'Alla scadenza'], next ? ['Prossima occorrenza', dIT(next.due) + ' · ' + eur(next.amt)] : null, b.note ? ['Nota', b.note] : null];
        if (oc.status === 'paid') pairs.push(['Pagata il', dIT(oc.paidDate)], ['Importo pagato', eur(oc.paidAmt)]);
        ov.groups = [KVG('', pairs)];
        const hist = D.occ.filter(x => x.bill === b.id && x.status === 'paid' && x.id !== oc.id).sort((a, b2) => a.paidDate < b2.paidDate ? 1 : -1).slice(0, 4);
        ov.rowGroups = [G('Storico pagamenti', hist.length ? hist.map(x => ROW({ lead: 'date', d1: String(+x.paidDate.slice(8)), d2: MESI3[+x.paidDate.slice(5, 7) - 1].toUpperCase(), title: 'Pagata il ' + dIT(x.paidDate), sub: this.accName(x.acc), trail: this.money(x.paidAmt), onClick: () => this.openOv({ k: 'bill', id: x.id }) })) : [ROW({ title: 'Nessun pagamento precedente', sub: 'Il primo comparirà dopo questo.' })]),
          G('Allegati', [ROW({ lead: 'icon', icon: IC.clip, t: 7, title: 'Allega la fattura', sub: 'Simulazione: i file non vengono caricati', onClick: () => this.toast('Simulazione: in produzione i file vanno in uno storage privato.') })])];
        if (oc.status === 'due') { ov.foot.push(BTN('Elimina', 'danger', () => { this.S.ov = null; this.askDelete('bill', oc.id); })); ov.foot.push(BTN('Modifica', 'secondary', edit('bolletta', { occ: oc.id }))); ov.foot.push(BTN('Segna come pagata', 'primary', () => { this.S.ov = null; this.openForm('paga', { occ: oc.id }); })); }
        else ov.foot.push(BTN('Annulla pagamento', 'danger', () => { this.S.ov = null; this.unpayOcc(oc.id); }), BTN('Vedi movimento', 'secondary', () => this.openOv({ k: 'mov', id: oc.mov }), { disabled: !oc.mov }));
        return fin();
      }
      case 'acc': {
        const a = this.acct(o.id); if (!a) return bad(); const bal = this.accBal(a); ov.cls = 'drawer'; ov.title = ACC_TYPE[a.type];
        hero({ icon: IC[ACC_ICON[a.type]], t: { bank: 0, cash: 1, savings: 3, credit: 6 }[a.type], title: a.name, amount: this.money(bal), sub: a.type === 'credit' ? 'Debito ' + eur(Math.max(0, -bal)) + ' · disponibile ' + eur(a.limit + bal) : (a.liquid ? 'Incluso nel saldo liquido' : 'Escluso dal saldo liquido'), badges: a.vis === 'me' ? [{ label: 'Solo io', tone: 'priv' }] : [] });
        ov.groups = [KVG('', [['Saldo iniziale', eur(a.init) + ' al ' + dIT(a.ref)], ['Tipo', ACC_TYPE[a.type]], ['Visibilità', a.vis === 'me' ? 'Solo io' : 'Famiglia'], a.type === 'credit' ? ['Plafond', eur(a.limit)] : null])];
        const ms = D.mov.filter(m => this.vis(m) && (m.acc === a.id || m.to === a.id)).sort((x, y) => x.date < y.date ? 1 : -1).slice(0, 8);
        ov.rowGroups = [G('Ultimi movimenti', ms.length ? ms.map(m => this.movRow(m)) : [ROW({ title: 'Nessun movimento', sub: 'Il saldo coincide con quello iniziale.' })])];
        ov.foot.push(BTN('Archivia', 'danger', () => { this.S.ov = null; this.askDelete('acc', a.id); }), BTN('Modifica', 'secondary', edit('conto', { id: a.id })), BTN('Trasferisci', 'primary', () => { this.S.ov = null; this.openForm('trasferimento', { from: a.id }); })); return fin();
      }
      case 'goal': {
        const g = D.goals.find(x => x.id === o.id); if (!g) return bad(); const a = this.acct(g.acc); const pct = g.target > 0 ? Math.round(g.saved / g.target * 100) : null; ov.cls = 'drawer'; ov.title = 'Obiettivo';
        hero({ icon: IC.target, t: 4, title: g.name, amount: this.money(g.saved), sub: 'di ' + eur(g.target, { nocents: true }) + (pct !== null ? ' · ' + pct + '%' : ''), badges: [{ label: a && a.liquid ? 'Riservato sul conto' : 'Su conto escluso dal liquido', tone: a && a.liquid ? 'warn' : '' }] });
        ov.groups = [KVG('', [['Dove sono i fondi', a ? this.accName(a.id) : '—'], ['Mancano', eur(Math.max(0, g.target - g.saved))], g.date ? ['Entro il', dIT(g.date)] : null, ['Effetto sulla disponibilità', a && a.liquid ? 'Sottratto (fondo riservato)' : 'Nessuno: già escluso dal liquido']])];
        ov.rowGroups = [G('Contributi e prelievi', g.contrib.length ? g.contrib.map(c => ROW({ lead: 'icon', icon: c.amt >= 0 ? IC.plus : IC.minus, t: c.amt >= 0 ? 1 : 6, title: c.amt >= 0 ? 'Contributo' : 'Prelievo', sub: dIT(c.date) + (c.note ? ' · ' + c.note : ''), trail: this.money(c.amt, { plus: true }), trailCls: c.amt >= 0 ? 'pos' : 'neg' })) : [ROW({ title: 'Nessun contributo', sub: 'Aggiungi i primi fondi.' })])];
        ov.foot.push(BTN('Elimina', 'danger', () => { this.S.ov = null; this.askDelete('goal', g.id); }), BTN('Preleva', 'secondary', () => { this.S.ov = null; this.openForm('contributo', { id: g.id, dir: 'sub' }); }), BTN('Aggiungi fondi', 'primary', () => { this.S.ov = null; this.openForm('contributo', { id: g.id, dir: 'add' }); })); return fin();
      }
      case 'task': {
        const t = D.tasks.find(x => x.id === o.id); if (!t || !this.vis(t)) return bad(); const od = !t.done && t.due && t.due < TODAY; ov.cls = 'drawer'; ov.title = 'Attività';
        const bd = []; if (t.done) bd.push({ label: 'Completata', tone: 'ok' }); else if (od) bd.push({ label: 'In ritardo', tone: 'err' }); if (t.vis === 'me') bd.push({ label: 'Solo io', tone: 'priv' });
        hero({ icon: IC.list, t: 1, title: t.title, sub: t.done ? 'Completata da ' + this.mem(t.by).name + ' · ' + dtIT(t.at) : (t.due ? relDay(t.due) + ', ' + dIT(t.due) : 'Senza scadenza'), badges: bd });
        ov.groups = [KVG('', [['Assegnata a', this.mem(t.who).name], ['Scadenza', t.due ? dIT(t.due) : '—'], ['Priorità', PRIO[t.prio]], ['Ricorrenza', REC_L[t.rec]], ['Promemoria', { none: 'Nessuno', due: 'Alla scadenza', '1d': '1 giorno prima' }[t.remind]], ['Creata da', this.mem(t.owner).name], ['Visibilità', t.vis === 'me' ? 'Solo io' : 'Condivisa con la famiglia'], t.note ? ['Nota', t.note] : null])];
        ov.rowGroups = [G('Passaggi', t.sub.map(s => ROW({ lead: 'check', checked: s.done, checkLabel: (s.done ? 'Riapri: ' : 'Completa: ') + s.t, onCheck: () => this.toggleSub(t.id, s.id), title: s.t, titleCls: s.done ? 'done' : '', onClick: () => this.toggleSub(t.id, s.id) })).concat([ROW({ lead: 'icon', icon: IC.plus, t: 0, title: 'Aggiungi un passaggio', onClick: () => { this.S.ov = null; this.openForm('passaggio', { task: t.id }); } })]))];
        ov.foot.push(BTN('Elimina', 'danger', () => { this.S.ov = null; this.askDelete('task', t.id); }), BTN('Modifica', 'secondary', edit('attivita', { id: t.id })));
        if (!t.done) ov.foot.push(BTN('Rimanda a domani', 'secondary', () => { this.S.ov = null; this.postponeTask(t.id); }));
        ov.foot.push(BTN(t.done ? 'Riapri' : 'Completa', 'primary', () => { this.S.ov = null; this.toggleTask(t.id); })); return fin();
      }
      case 'event': {
        const e = D.events.find(x => x.id === o.id); if (!e || !this.vis(e)) return bad();
        const occ = this.evOcc(e, o.date, o.date)[0] || Object.assign({}, e, { date: o.date }); ov.cls = 'drawer'; ov.title = 'Evento';
        hero({ icon: IC.calendar, t: occ.t, title: occ.title, sub: longDate(occ.date) + ' · ' + this.evTime(occ), badges: e.vis === 'me' ? [{ label: 'Solo io', tone: 'priv' }] : [] });
        ov.groups = [KVG('', [['Quando', longDate(occ.date) + ' ' + occ.date.slice(0, 4)], ['Orario', this.evTime(occ)], ['Partecipanti', occ.who.map(w => this.mem(w).name).join(', ')], occ.place ? ['Luogo', occ.place] : null, ['Ricorrenza', REC_L[e.rec]], ['Promemoria', occ.remind.length ? occ.remind.map(r => (REM_EV.find(x => x[0] === r) || [0, r])[1]).join(', ') : 'Nessuno'], ['Visibilità', e.vis === 'me' ? 'Solo io' : 'Condiviso con la famiglia'], ['Creato da', this.mem(e.owner).name], ['Fuso orario', TZ], occ.note ? ['Note', occ.note] : null])];
        const cf = this.conflictsFor(occ.date, occ.start, occ.end, occ.who, e.id); if (cf.length) { ov.banner = { tone: 'warn', icon: IC.alert, title: 'Orari sovrapposti', text: 'Si sovrappone a «' + cf[0].title + '» (' + cf[0].start + '–' + cf[0].end + '). È solo un avviso, non un blocco.', actions: [], hasActions: false }; ov.hasBanner = true; }
        ov.foot.push(BTN('Elimina', 'danger', () => { this.S.ov = null; this.askDelete('event', e.id, { date: occ.date }); }), BTN('Modifica', 'primary', edit('evento', { id: e.id, date: occ.date }))); return fin();
      }
      case 'evdel': {
        const e = D.events.find(x => x.id === o.id); if (!e) return bad(); ov.title = 'Eliminare «' + e.title + '»?'; ov.cls = 'modal sm';
        if (e.rec === 'none') { ov.paras = ['L\'evento andrà nel cestino e potrai ripristinarlo.']; ov.foot.push(BTN('Annulla', 'secondary', closeFn), BTN('Elimina', 'danger', () => this.delEvent(e.id, o.date, 'all'))); }
        else { ov.paras = ['Questo evento si ripete. Cosa vuoi eliminare?']; ov.foot.push(BTN('Solo questo evento', 'secondary', () => this.delEvent(e.id, o.date, 'this')), BTN('Questo e successivi', 'secondary', () => this.delEvent(e.id, o.date, 'future')), BTN('Tutta la serie', 'danger', () => this.delEvent(e.id, o.date, 'all')), BTN('Annulla', 'plain', closeFn)); }
        return fin();
      }
      case 'doc': {
        const d = D.docs.find(x => x.id === o.id); if (!d || !this.vis(d)) return bad(); const st = this.docStatus(d); ov.cls = 'drawer'; ov.title = 'Documento';
        const bd = [st]; if (d.vis === 'me') bd.push({ label: 'Solo io', tone: 'priv' }); if (d.sensitive) bd.push({ label: 'Sensibile', tone: 'warn' });
        hero({ icon: IC.file, t: { casa: 2, auto: 0, salute: 6, assicurazioni: 3 }[d.cat] || 7, title: d.title, sub: cap(d.cat) + ' · ' + this.mem(d.owner).name, badges: bd });
        ov.groups = [KVG('', [['Emissione', dIT(d.issue)], ['Scadenza', d.exp ? dIT(d.exp) + ' · ' + relDay(d.exp).toLowerCase() : 'Nessuna'], ['Promemoria', d.remind ? d.remind + ' giorni prima' : 'Nessuno'], ['Proprietario', this.mem(d.owner).name], ['Visibilità', d.vis === 'me' ? 'Solo io' : 'Condiviso con la famiglia'], ['File', d.file ? d.file + ' (simulato)' : 'Nessun file']])];
        if (d.sensitive) { ov.banner = { tone: '', icon: IC.lock, title: 'Documento sensibile', text: 'Titolo e anteprima non vengono mostrati nelle notifiche. L\'anteprima qui sotto è un segnaposto: nessun file reale.', actions: [], hasActions: false }; ov.hasBanner = true; }
        ov.rowGroups = [G('Anteprima', [ROW({ lead: 'icon', icon: IC.file, t: 7, title: d.file || 'Nessun file allegato', sub: d.file ? 'Anteprima non disponibile nel prototipo' : 'Aggiungi un file dalla modifica', onClick: () => this.toast('Simulazione: l\'anteprima richiede uno storage privato con accesso autorizzato.') })]),
          G('Storico rinnovi', d.hist.length ? d.hist.map(h => ROW({ lead: 'icon', icon: IC.refresh, t: 1, title: 'Rinnovato il ' + dIT(h.date), sub: 'Nuova scadenza ' + dIT(h.exp) + (h.note ? ' · ' + h.note : '') })) : [ROW({ title: 'Nessun rinnovo registrato' })])];
        ov.foot.push(BTN('Elimina', 'danger', () => { this.S.ov = null; this.askDelete('doc', d.id); }), BTN('Modifica', 'secondary', edit('documento', { id: d.id })), BTN('Scarica', 'secondary', () => this.toast('Simulazione: il download reale richiede un file archiviato.')), BTN('Rinnova', 'primary', edit('rinnovo', { id: d.id }))); return fin();
      }
      case 'member': {
        const m = D.members.find(x => x.id === o.id); if (!m) return bad(); const mm = this.mem(m.id); ov.cls = 'drawer'; ov.title = 'Membro';
        hero({ ini: mm.ini, t: m.t, title: m.name, sub: this.roleLabel(m) + (m.id === u ? ' · tu' : '') });
        ov.groups = [KVG('', [['Ruolo', this.roleLabel(m)], m.email ? ['Email', m.email] : ['Accesso', 'Nessuna credenziale'], ['Colore', SLOT_NAMES[m.t]]])];
        ov.banner = { tone: '', icon: IC.lock, title: 'Dati personali', text: 'Nemmeno l\'amministratore vede gli elementi «Solo io» di ' + (m.id === u ? 'altri' : m.name) + '.', actions: [], hasActions: false }; ov.hasBanner = true;
        if (this.isAdmin() && m.id !== u) ov.foot.push(BTN(m.child ? 'Rimuovi profilo' : 'Rimuovi dalla famiglia', 'danger', () => { this.S.ov = null; this.askDelete('member', m.id); }));
        if (this.isAdmin() || m.id === u) ov.foot.push(BTN('Modifica', 'primary', edit('membro', { id: m.id }))); return fin();
      }
      case 'listmenu': {
        const l = D.lists.find(x => x.id === o.id); if (!l) return bad(); ov.title = l.name; ov.cls = 'modal menu';
        ov.rowGroups = [G('Collaborazione (simulata)', [this.lnkRow('Sam aggiunge una voce', 'Mostra l\'aggiornamento condiviso', () => { this.S.ov = null; this.simSam(l.id); }, 'users', 2), this.lnkRow('Modifica simultanea in conflitto', 'Mostra come si risolve senza perdere testo', () => { this.S.ov = null; this.simConflict(l.id); }, 'alert', 6)]),
          G('Lista', [this.lnkRow('Rinomina o cambia visibilità', '', () => { this.S.ov = null; this.openForm('lista', { id: l.id }); }, 'edit', 0), this.lnkRow('Svuota le completate', l.items.filter(i => i.done).length + ' voci', () => { this.S.ov = null; this.mutate(d => { const ll = d.lists.find(x => x.id === l.id); ll.items = ll.items.filter(i => !i.done); }, 'Voci completate rimosse.'); }, 'trash', 7), this.lnkRow('Elimina la lista', 'Va nel cestino', () => { this.S.ov = null; this.askDelete('list', l.id); }, 'trash', 6)])]; return fin();
      }
      case 'csv': {
        const c = S.csv, rows = this.csvRows(); ov.cls = 'drawer'; ov.title = 'Importa CSV · passo ' + c.step + ' di 3';
        if (c.step === 1) {
          ov.paras = ['Scegli un estratto conto in CSV. Casa non si collega alla banca: leggi il file solo tu, qui.'];
          ov.rowGroups = [G('File di esempio (simulato)', [ROW({ lead: 'icon', icon: IC.file, t: 0, title: 'estratto_novembre.csv', sub: rows.length + ' righe · Data, Descrizione, Importo, Saldo', chev: true, onClick: () => { c.step = 2; this.rf(); } })]), G('Prime righe', rows.slice(0, 3).map(r => ROW({ title: r.raw.Data + ' · ' + r.raw.Descrizione, sub: 'Importo ' + r.raw.Importo + ' · Saldo ' + r.raw.Saldo })))];
          ov.foot.push(BTN('Annulla', 'secondary', closeFn), BTN('Usa il file di esempio', 'primary', () => { c.step = 2; this.rf(); }));
        } else if (c.step === 2) {
          const cols = ['Data', 'Descrizione', 'Importo', 'Saldo'];
          const mk = (key, label) => ({ k: 'chips', isChips: true, id: 'map-' + key, label: label, descId: 'e-' + key, hasError: false, hasHint: false, options: cols.map(cn => ({ label: cn, aria: cn, on: c.map[key] === cn, cls: c.map[key] === cn ? 'on' : '', hasLabel: true, hasDot: false, hasIcon: false, disabled: false, pick: () => { c.map[key] = cn; this.rf(); } })) });
          ov.fields = [mk('date', 'Colonna della data'), mk('desc', 'Colonna della descrizione'), mk('amt', 'Colonna dell\'importo'),
            { k: 'chips', isChips: true, id: 'map-cat', label: 'Categoria per le righe importate', descId: 'e-c', options: D.cats.filter(x => x.kind === 'out').map(x => ({ label: x.name, aria: x.name, on: c.cat === x.id, cls: c.cat === x.id ? 'on' : '', hasLabel: true, hasDot: true, t: x.t, hasIcon: false, disabled: false, pick: () => { c.cat = x.id; this.rf(); } })) },
            { k: 'chips', isChips: true, id: 'map-acc', label: 'Conto', descId: 'e-a', options: this.famAccts().map(x => ({ label: x.name, aria: x.name, on: c.acc === x.id, cls: c.acc === x.id ? 'on' : '', hasLabel: true, hasDot: false, hasIcon: false, disabled: false, pick: () => { c.acc = x.id; this.rf(); } })) }];
          ov.paras = ['Associa le colonne del file ai campi di Casa.'];
          ov.foot.push(BTN('Indietro', 'secondary', () => { c.step = 1; this.rf(); }), BTN('Anteprima', 'primary', () => { c.step = 3; this.rf(); }));
        } else {
          const ok = rows.filter(r => !r.bad && !r.dup), dup = rows.filter(r => r.dup), badr = rows.filter(r => r.bad);
          ov.banner = { tone: badr.length ? 'warn' : '', icon: IC.info, title: ok.length + ' nuovi · ' + dup.length + ' duplicati · ' + badr.length + ' da correggere', text: 'I duplicati (stessa data e importo di una spesa già registrata) non vengono importati.', actions: [], hasActions: false }; ov.hasBanner = true;
          ov.rowGroups = [G('Anteprima', rows.map(r => ROW({ lead: 'icon', icon: r.bad ? IC.alert : r.dup ? IC.copy : IC.check, t: r.bad ? 6 : r.dup ? 7 : 1, title: r.bad ? r.raw.Descrizione : r.desc, sub: r.bad ? 'Controlla la mappatura: data o importo non leggibili' : dIT(r.date), trail: r.bad ? '' : this.money(-r.amt), badge: r.bad ? 'Da correggere' : r.dup ? 'Duplicato' : 'Nuova', badgeTone: r.bad ? 'err' : r.dup ? 'warn' : 'ok' })))];
          ov.foot.push(BTN('Indietro', 'secondary', () => { c.step = 2; this.rf(); }), BTN('Importa ' + ok.length + (ok.length === 1 ? ' movimento' : ' movimenti'), 'primary', () => this.importCsv(), { disabled: ok.length === 0 }));
        }
        return fin();
      }
    }
    return { open: false };
  },

  /* ---------- accesso e onboarding ---------- */
  authView() {
    const S = this.S, a = S.auth, F = S.authF; const set = k => e => { F[k] = e.target.value; S.authErr = ''; this.rf(); };
    const fld = (k, label, type, ac) => ({ id: 'a-' + k, label: label, type: type, value: F[k], onInput: set(k), ac: ac || 'off', isText: true });
    const v = { title: '', text: '', fields: [], primary: null, links: [], err: S.authErr, hasErr: !!S.authErr, hint: '', hasHint: false, sent: false };
    const link = (label, fn) => ({ label: label, onClick: fn });
    const to = (x) => () => { S.auth = x; S.authErr = ''; S.authSent = false; this.rf(); };
    const busy = !!S.authBusy;
    if (a === 'login') {
      v.title = 'Accedi a Casa'; v.text = 'Lo spazio privato della tua famiglia.';
      v.fields = [fld('email', 'Email', 'email', 'username'), fld('pass', 'Password', 'password', 'current-password')];
      v.primary = BTN(busy ? 'Accesso…' : 'Accedi', 'primary', () => {
        if (busy) return;
        if (!F.email.trim() || F.pass.length < 8) { S.authErr = 'Inserisci email e password (almeno 8 caratteri).'; this.rf(); return; }
        this.applyLiveLogin('login');
      }, { disabled: busy });
      v.links = [link('Password dimenticata?', to('forgot')), link('Ho ricevuto un invito', to('invite')), link('Primo avvio: crea la famiglia', to('create'))];
      v.hint = 'Ogni persona entra con la propria email e password. I dati della famiglia sono condivisi su tutti i dispositivi.'; v.hasHint = true;
    } else if (a === 'forgot') {
      v.title = 'Recupera la password';
      v.text = 'Il recupero automatico via email non è ancora attivo. Se hai dimenticato la password, chiedi a un amministratore della famiglia un nuovo invito, oppure crea una nuova famiglia se sei il primo membro.';
      v.primary = BTN('Torna all\'accesso', 'primary', to('login'));
    } else if (a === 'create') {
      v.title = 'Crea la famiglia'; v.text = 'Primo avvio: apri uno spazio nuovo. La famiglia parte vuota: niente dati di esempio.';
      v.fields = [fld('fam', 'Nome della famiglia', 'text'), fld('name', 'Il tuo nome', 'text', 'name'), fld('email', 'Email', 'email', 'username'), fld('pass', 'Password', 'password', 'new-password')];
      v.primary = BTN('Continua', 'primary', () => {
        if (!F.fam.trim() || !F.name.trim() || !F.email.trim() || F.pass.length < 8) { S.authErr = 'Compila tutti i campi: la password deve avere almeno 8 caratteri.'; this.rf(); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(F.email.trim())) { S.authErr = 'Inserisci un indirizzo email valido.'; this.rf(); return; }
        S.pendingAuth = 'register'; S.auth = 'onboard'; S.authErr = ''; this.rf();
      });
      v.links = [link('Torna all\'accesso', to('login'))];
      v.hint = 'Dopo potrai invitare gli altri con un link. Euro, date italiane, fuso Europe/Rome.'; v.hasHint = true;
    } else if (a === 'invite') {
      const info = this._inviteInfo || {};
      const fam = info.familyName || this.D.settings.family || 'la famiglia';
      const exp = info.exp ? dIT(info.exp) : '';
      v.title = 'Sei stato invitato';
      v.text = exp ? 'Sei stato invitato a unirti a «' + fam + '». L\'invito scade il ' + exp + '.' : 'Apri il link ricevuto per unirti alla famiglia, oppure incolla il codice se lo hai.';
      v.fields = [fld('name', 'Come vuoi essere chiamato', 'text', 'name'), fld('email', 'Email', 'email', 'username'), fld('pass', 'Scegli una password', 'password', 'new-password')];
      v.primary = BTN('Accetta l\'invito', 'primary', () => {
        if (!F.name.trim() || !F.email.trim() || F.pass.length < 8) { S.authErr = 'Compila tutti i campi: la password deve avere almeno 8 caratteri.'; this.rf(); return; }
        S.pendingAuth = 'invite'; S.auth = 'onboard'; S.authErr = ''; this.rf();
      });
      v.links = [link('Torna all\'accesso', to('login'))];
      if (info.email && !F.email) F.email = info.email;
    } else if (a === 'invite-expired' || a === 'invite-revoked') {
      v.title = a === 'invite-expired' ? 'Invito scaduto' : 'Invito revocato'; v.text = a === 'invite-expired' ? 'Questo invito non è più valido perché è scaduto. Chiedi all\'amministratore di inviartene uno nuovo.' : 'L\'amministratore ha annullato questo invito. Se pensi sia un errore, contattalo direttamente.';
      v.primary = BTN('Torna all\'accesso', 'primary', to('login'));
    } else if (a === 'onboard') {
      v.title = 'Ultimi dettagli'; v.text = 'Tre scelte rapide: potrai cambiarle in Impostazioni.';
      v.fields = [fld('name', 'Nome visualizzato', 'text', 'name'),
        { id: 'a-cur', label: 'Valuta e fuso orario', isChips: true, options: [{ label: 'Euro (EUR)', on: true, cls: 'on', pick: () => { } }, { label: 'Europe/Rome', on: true, cls: 'on', pick: () => { } }] },
        { id: 'a-not', label: 'Promemoria', isChips: true, options: [{ label: 'Avvisami delle scadenze', on: S.authF.lang === 'it', cls: S.authF.lang === 'it' ? 'on' : '', pick: () => { F.lang = 'it'; this.rf(); } }, { label: 'Più tardi', on: F.lang !== 'it', cls: F.lang !== 'it' ? 'on' : '', pick: () => { F.lang = 'no'; this.rf(); } }] }];
      v.primary = BTN(busy ? 'Un momento…' : 'Entra in Casa', 'primary', () => {
        if (busy) return;
        const kind = S.pendingAuth || 'register';
        this.applyLiveLogin(kind);
      }, { disabled: busy });
      v.hint = 'Le notifiche push non sono ancora attive: i promemoria restano nell\'app.'; v.hasHint = true;
    }
    v.hasFields = v.fields.length > 0; v.hasLinks = v.links.length > 0; v.hasPrimary = !!v.primary; return v;
  },

  /* ---------- pagina ---------- */
  buildPage() {
    const S = this.S, r = S.route; const titles = { oggi: 'Oggi', finanze: 'Finanze', calendario: 'Calendario', liste: 'Liste', famiglia: 'Famiglia' };
    let p;
    if (S.loading || S.force === 'loading') p = { title: titles[r], blocks: [B('skel', { cls: 'c12' }), B('skel', { cls: 'c6' }), B('skel', { cls: 'c6' })] };
    else if (S.force === 'error') p = { title: titles[r], blocks: [this.emptyB(IC.alert, 'Non riusciamo a caricare i dati', 'Controlla la connessione e riprova. I dati già salvati non sono stati toccati.', 'Riprova', () => { S.force = 'normal'; this.rf(); })] };
    else if (S.force === 'empty' && r !== 'finanze') p = { title: titles[r], blocks: [this.emptyB(IC.grid, 'Ancora niente qui', 'Quando aggiungerai dei dati compariranno in questa schermata.', 'Aggiungi', () => this.openOv({ k: 'plus' }))] };
    else p = ({ oggi: () => this.pgOggi(), finanze: () => this.pgFinanze(), calendario: () => this.pgCal(), liste: () => this.pgListe(), famiglia: () => this.pgFamiglia() })[r]();
    p.eyebrow = p.eyebrow || ''; p.hasEyebrow = !!p.eyebrow; p.subSeg = Array.isArray(p.sub) ? p.sub : []; p.hasSubSeg = p.subSeg.length > 0; p.subText = typeof p.sub === 'string' ? p.sub : ''; p.hasSubText = !!p.subText; p.hasBack = !!p.back; p.actions = (p.actions || []).map(x => Object.assign({ cls: '' }, x)); p.hasActions = p.actions.length > 0;
    p.blocks.forEach(b => { b.hasActions = !!(b.actions && b.actions.length); b.hasText = !!b.text; });
    p.hasFaces = !!p.faces; p.facesList = p.faces ? this.D.members.map(m => ({ ini: this.mem(m.id).ini, t: m.t, name: m.name })) : [];
    return p;
  },

  renderVals() {
    const S = this.S, D = this.D, me = this.me();
    const themeCls = 'th-' + (S.theme === 'scuro' ? 'dark' : S.theme === 'chiaro' ? 'light' : 'sys');
    const unread = D.notifs.filter(n => n.to.indexOf(S.user) >= 0 && !this.isRead(n)).length;
    const navDef = [['oggi', 'Oggi', 'home'], ['finanze', 'Finanze', 'wallet'], ['calendario', 'Calendario', 'calendar'], ['liste', 'Liste', 'list'], ['famiglia', 'Famiglia', 'users']];
    const nav = navDef.map(n => ({ label: n[1], icon: IC[n[2]], cur: S.route === n[0] ? 'page' : undefined, cls: S.route === n[0] ? 'on' : '', go: () => this.go(n[0]) }));
    const showAuth = !!S.auth;
    const page = showAuth ? { blocks: [], title: '' } : this.buildPage();
    const net = S.net; const banners = [];
    if (net.offline) banners.push({ tone: 'warn', icon: IC.wifioff, text: 'Sei offline. Puoi consultare i dati già caricati; le modifiche diventano bozze e non risultano salvate finché il server non conferma.', actions: [{ label: 'Torna online (simula)', onClick: () => this.toggleOffline() }] });
    if (net.queue.length) banners.push({ tone: '', icon: IC.refresh, text: net.queue.length + (net.queue.length === 1 ? ' bozza non inviata' : ' bozze non inviate') + ': ' + net.queue.map(q => q.label).join(', ') + '.', actions: [{ label: 'Invia ora', onClick: () => this.syncQueue() }, { label: 'Scarta', onClick: () => { net.queue = []; this.rf(); } }] });
    if (S.upd) banners.push({ tone: '', icon: IC.refresh, text: 'È disponibile una nuova versione di Casa (simulazione).', actions: [{ label: 'Aggiorna', onClick: () => { S.upd = false; this.toast('Aggiornato alla versione più recente (simulato).'); } }, { label: 'Più tardi', onClick: () => { S.upd = false; this.rf(); } }] });
    banners.forEach(b => { b.hasActions = b.actions.length > 0; });
    const ov = showAuth ? { open: false } : this.ovBuild();
    return {
      themeCls: themeCls, showAuth: showAuth, showApp: !showAuth, auth: showAuth ? this.authView() : { fields: [], links: [], quick: [] },
      nav: nav, me: me, page: page, blocks: page.blocks, unread: unread, hasUnread: unread > 0, hide: S.hide, eyeIcon: S.hide ? IC.eyeoff : IC.eye, hideLabel: S.hide ? 'Mostra gli importi' : 'Nascondi gli importi',
      toggleHide: () => { S.hide = !S.hide; this.rf(); }, openSearch: () => { S.searchQ = ''; this.openOv({ k: 'search' }); }, openNotif: () => this.openOv({ k: 'notif' }), openPlus: () => this.openOv({ k: 'plus' }), openAvatar: () => this.openOv({ k: 'avatar' }),
      ov: ov, banners: banners, hasBanners: banners.length > 0,
      toasts: S.toasts.map(t => ({ text: t.text, hasAct: !!(t.undo || t.act), actLabel: t.act ? t.act.label : 'Annulla', onAct: () => t.act ? t.act.fn() : this.undoTo(t.undo, t.id), dismiss: () => this.dismissToast(t.id) })),
      ic: IC, demoTag: (D.settings && D.settings.family) || 'Casa', roleLabel: this.roleLabel(me)
    };
  }
});

export { Component, seed, emptyData, TODAY, LS_KEY, DATA_V, TZ, todayRome, refreshToday };
