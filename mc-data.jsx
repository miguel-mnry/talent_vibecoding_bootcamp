// mc-data.jsx — Datos de ejemplo + helpers numéricos para Mercado Claro
// Exporta a window: MC (datos), y helpers de formato.

// --- PRNG determinista (mulberry32) para series reproducibles ---
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Genera una serie de precios "creíble": camina con deriva + ruido, termina cerca de `end`.
function genSeries({ seed = 1, points = 60, start, end, vol = 0.012 }) {
  const rnd = mulberry32(seed);
  const out = [];
  let v = start;
  for (let i = 0; i < points; i++) {
    const drift = (end - start) / points;
    const noise = (rnd() - 0.5) * 2 * vol * start;
    v = v + drift + noise;
    out.push(v);
  }
  // Eliminar el error de deriva de forma lineal: termina exactamente en `end` sin escalón.
  const err = out[out.length - 1] - end;
  for (let i = 0; i < out.length; i++) out[i] -= err * (i / (points - 1));
  return out;
}

// Series por rango temporal a partir de precio actual y % de cambio del día.
function rangeSeries(stock) {
  const p = stock.price;
  const dayStart = p / (1 + stock.chg / 100);
  return {
    '1H': genSeries({ seed: stock.seed + 11, points: 48, start: p * 0.992, end: p, vol: 0.0025 }),
    '4H': genSeries({ seed: stock.seed + 22, points: 60, start: dayStart * 0.998, end: p, vol: 0.004 }),
    '1D': genSeries({ seed: stock.seed + 33, points: 78, start: dayStart, end: p, vol: 0.006 }),
    '1W': genSeries({ seed: stock.seed + 44, points: 90, start: p * 0.955, end: p, vol: 0.011 }),
  };
}

// --- Catálogo de acciones ---
const RAW_STOCKS = [
  { t: 'AAPL', name: 'Apple Inc.', ex: 'NASDAQ', sector: 'Tecnología', price: 189.98, chg: 1.24, mcap: '2.91T', vol: '48.2M', div: 0.51, pe: 29.7, beta: 1.18, seed: 7 },
  { t: 'MSFT', name: 'Microsoft Corp.', ex: 'NASDAQ', sector: 'Tecnología', price: 421.33, chg: 0.86, mcap: '3.13T', vol: '21.7M', div: 0.72, pe: 36.1, beta: 0.92, seed: 13 },
  { t: 'NVDA', name: 'NVIDIA Corp.', ex: 'NASDAQ', sector: 'Semiconductores', price: 122.44, chg: 3.42, mcap: '3.01T', vol: '312M', div: 0.03, pe: 64.5, beta: 1.74, seed: 19 },
  { t: 'GOOGL', name: 'Alphabet Inc.', ex: 'NASDAQ', sector: 'Tecnología', price: 176.20, chg: -0.54, mcap: '2.18T', vol: '27.9M', div: 0.45, pe: 26.3, beta: 1.05, seed: 23 },
  { t: 'AMZN', name: 'Amazon.com Inc.', ex: 'NASDAQ', sector: 'Consumo', price: 198.71, chg: 1.91, mcap: '2.07T', vol: '39.4M', div: 0.0, pe: 44.8, beta: 1.21, seed: 29 },
  { t: 'TSLA', name: 'Tesla Inc.', ex: 'NASDAQ', sector: 'Automotriz', price: 248.50, chg: -2.13, mcap: '792B', vol: '98.6M', div: 0.0, pe: 58.2, beta: 2.03, seed: 31 },
  { t: 'JPM', name: 'JPMorgan Chase', ex: 'NYSE', sector: 'Finanzas', price: 204.18, chg: 0.42, mcap: '587B', vol: '8.1M', div: 2.31, pe: 12.4, beta: 1.09, seed: 37 },
  { t: 'KO', name: 'Coca-Cola Co.', ex: 'NYSE', sector: 'Consumo', price: 62.84, chg: -0.18, mcap: '271B', vol: '12.3M', div: 3.07, pe: 25.9, beta: 0.58, seed: 41 },
  { t: 'V', name: 'Visa Inc.', ex: 'NYSE', sector: 'Finanzas', price: 281.05, chg: 0.67, mcap: '561B', vol: '6.5M', div: 0.78, pe: 31.2, beta: 0.96, seed: 43 },
  { t: 'DIS', name: 'Walt Disney Co.', ex: 'NYSE', sector: 'Entretenimiento', price: 102.37, chg: 1.08, mcap: '186B', vol: '9.8M', div: 0.88, pe: 38.6, beta: 1.34, seed: 47 },
  { t: 'NFLX', name: 'Netflix Inc.', ex: 'NASDAQ', sector: 'Entretenimiento', price: 678.90, chg: 2.24, mcap: '292B', vol: '4.2M', div: 0.0, pe: 47.1, beta: 1.28, seed: 53 },
  { t: 'AMD', name: 'Advanced Micro Devices', ex: 'NASDAQ', sector: 'Semiconductores', price: 158.62, chg: -1.42, mcap: '256B', vol: '52.1M', div: 0.0, pe: 51.7, beta: 1.69, seed: 59 },
];

const STOCKS = RAW_STOCKS.map((s) => ({ ...s, series: rangeSeries(s) }));
const BY_TICKER = Object.fromEntries(STOCKS.map((s) => [s.t, s]));

// --- Portafolio del usuario (acciones poseídas) ---
const HOLDINGS = [
  { t: 'AAPL', shares: 42, avgCost: 154.20 },
  { t: 'NVDA', shares: 60, avgCost: 71.80 },
  { t: 'MSFT', shares: 18, avgCost: 332.50 },
  { t: 'JPM', shares: 25, avgCost: 188.40 },
  { t: 'KO', shares: 80, avgCost: 58.10 },
  { t: 'AMZN', shares: 30, avgCost: 142.90 },
].map((h) => {
  const s = BY_TICKER[h.t];
  const value = s.price * h.shares;
  const cost = h.avgCost * h.shares;
  const gain = value - cost;
  const gainPct = (gain / cost) * 100;
  const dayGain = value - value / (1 + s.chg / 100);
  return { ...h, stock: s, value, cost, gain, gainPct, dayGain };
});

const PORTFOLIO = (() => {
  const value = HOLDINGS.reduce((a, h) => a + h.value, 0);
  const cost = HOLDINGS.reduce((a, h) => a + h.cost, 0);
  const dayGain = HOLDINGS.reduce((a, h) => a + h.dayGain, 0);
  const gain = value - cost;
  const prevValue = value - dayGain;
  // Serie histórica de valor del portafolio por rango.
  const hist = {
    '1M': genSeries({ seed: 101, points: 30, start: value * 0.948, end: value, vol: 0.007 }),
    '3M': genSeries({ seed: 102, points: 64, start: value * 0.876, end: value, vol: 0.009 }),
    '1A': genSeries({ seed: 103, points: 120, start: value * 0.712, end: value, vol: 0.012 }),
    'TODO': genSeries({ seed: 104, points: 160, start: cost * 0.9, end: value, vol: 0.014 }),
  };
  return {
    value, cost, gain, gainPct: (gain / cost) * 100,
    dayGain, dayPct: (dayGain / prevValue) * 100, hist,
  };
})();

// Distribución por sector (para donut).
const ALLOCATION = (() => {
  const map = {};
  for (const h of HOLDINGS) map[h.stock.sector] = (map[h.stock.sector] || 0) + h.value;
  const total = Object.values(map).reduce((a, b) => a + b, 0);
  return Object.entries(map)
    .map(([sector, value]) => ({ sector, value, pct: (value / total) * 100 }))
    .sort((a, b) => b.value - a.value);
})();

// Dividendos — recibidos (pasado) y proyectados (futuro).
const DIVIDENDS = {
  recibidoAnual: HOLDINGS.reduce((a, h) => a + (h.stock.div / 100) * h.stock.price * h.shares, 0),
  historial: [
    { mes: 'Ene', monto: 142.10, estado: 'pagado' },
    { mes: 'Feb', monto: 38.40, estado: 'pagado' },
    { mes: 'Mar', monto: 167.90, estado: 'pagado' },
    { mes: 'Abr', monto: 41.20, estado: 'pagado' },
    { mes: 'May', monto: 174.60, estado: 'pagado' },
    { mes: 'Jun', monto: 44.80, estado: 'proyectado' },
    { mes: 'Jul', monto: 181.30, estado: 'proyectado' },
    { mes: 'Ago', monto: 46.10, estado: 'proyectado' },
  ],
  proximos: [
    { t: 'KO', fecha: '14 Jun', monto: 61.20, tipo: 'Trimestral' },
    { t: 'JPM', fecha: '28 Jun', monto: 28.85, tipo: 'Trimestral' },
    { t: 'AAPL', fecha: '12 Jul', monto: 10.21, tipo: 'Trimestral' },
    { t: 'MSFT', fecha: '09 Ago', monto: 13.65, tipo: 'Trimestral' },
  ],
};

// Noticias por ticker (con fallback general).
const NEWS = {
  AAPL: [
    { src: 'REUTERS', t: '24 min', h: 'Apple acelera pedidos de chips para su nueva línea de IA.', tone: 'a' },
    { src: 'BLOOMBERG', t: '1 h', h: 'Servicios mantiene margen alto pese a menor venta de hardware.', tone: 'b' },
    { src: 'CNBC', t: '3 h', h: 'Analistas revisan precio objetivo tras datos de inventario.', tone: 'c' },
  ],
  NVDA: [
    { src: 'BLOOMBERG', t: '12 min', h: 'NVIDIA amplía capacidad de data centers ante demanda récord.', tone: 'b' },
    { src: 'REUTERS', t: '2 h', h: 'Nuevos clientes en la nube impulsan la cartera de pedidos.', tone: 'a' },
    { src: 'WSJ', t: '5 h', h: 'Competencia en aceleradores presiona los precios a futuro.', tone: 'c' },
  ],
  _: [
    { src: 'REUTERS', t: '40 min', h: 'Los índices abren mixtos a la espera de datos de inflación.', tone: 'a' },
    { src: 'BLOOMBERG', t: '2 h', h: 'El sector tecnológico lidera las ganancias de la jornada.', tone: 'b' },
    { src: 'CNBC', t: '4 h', h: 'Inversores rotan hacia valores defensivos ante volatilidad.', tone: 'c' },
  ],
};

function newsFor(ticker) { return NEWS[ticker] || NEWS._; }

// --- Helpers de formato ---
function fmtUSD(n, dec = 2) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}
function fmtNum(n, dec = 2) {
  return n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}
function fmtPct(n, withSign = true) {
  const s = withSign && n > 0 ? '+' : '';
  return s + n.toFixed(2) + '%';
}
function fmtSignedUSD(n) {
  return (n >= 0 ? '+' : '−') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

window.MC = {
  STOCKS, BY_TICKER, HOLDINGS, PORTFOLIO, ALLOCATION, DIVIDENDS,
  newsFor, genSeries, mulberry32,
};
Object.assign(window, { fmtUSD, fmtNum, fmtPct, fmtSignedUSD });
