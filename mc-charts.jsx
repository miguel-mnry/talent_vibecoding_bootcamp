// mc-charts.jsx — Gráficos SVG reutilizables (área, sparkline, donut, barras)
// Exporta a window: ChartArea, Sparkline, Donut, Bars, smoothPath

// Catmull-Rom -> Bézier para una curva suave.
function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function extent(data) {
  let mn = Infinity, mx = -Infinity;
  for (const v of data) { if (v < mn) mn = v; if (v > mx) mx = v; }
  if (mn === mx) { mn -= 1; mx += 1; }
  return [mn, mx];
}

// --- Gráfico de área principal, con grid y hover (tooltip + punto + guía) ---
function ChartArea({ data, height = 440, color = 'var(--pos)', grid = true, hover = true, pad = 22, vGrid = 6, hGrid = 5, formatVal }) {
  const W = 1000;
  const ref = React.useRef(null);
  const [hi, setHi] = React.useState(null);
  const [mn, mx] = React.useMemo(() => extent(data), [data]);
  const n = data.length;

  const pts = React.useMemo(() => data.map((v, i) => ({
    x: (i / (n - 1)) * W,
    y: pad + (1 - (v - mn) / (mx - mn)) * (height - 2 * pad),
  })), [data, height, mn, mx, pad]);

  const linePath = React.useMemo(() => smoothPath(pts), [pts]);
  const areaPath = React.useMemo(() => `${linePath} L ${W} ${height} L 0 ${height} Z`, [linePath, height]);
  const fmt = formatVal || ((v) => fmtUSD(v));

  function onMove(e) {
    if (!hover) return;
    const r = ref.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setHi(Math.round(ratio * (n - 1)));
  }
  const gid = React.useId().replace(/:/g, '');

  return (
    <div ref={ref} className="mc-chart" style={{ position: 'relative', height }}
      onMouseMove={onMove} onMouseLeave={() => setHi(null)}>
      <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none"
        width="100%" height={height} style={{ display: 'block' }}>
        <defs>
          <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.26" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {grid && (
          <g vectorEffect="non-scaling-stroke">
            {Array.from({ length: hGrid + 1 }).map((_, i) => {
              const y = pad + (i / hGrid) * (height - 2 * pad);
              return <line key={'h' + i} x1="0" x2={W} y1={y} y2={y} className="mc-grid" vectorEffect="non-scaling-stroke" />;
            })}
            {Array.from({ length: vGrid + 1 }).map((_, i) => {
              const x = (i / vGrid) * W;
              return <line key={'v' + i} x1={x} x2={x} y1={pad} y2={height - pad} className="mc-grid" vectorEffect="non-scaling-stroke" />;
            })}
          </g>
        )}
        <path d={areaPath} fill={`url(#fill-${gid})`} />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2.5"
          strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {hover && hi != null && pts[hi] && (
        <React.Fragment>
          <div className="mc-chart-guide" style={{ left: `${(hi / (n - 1)) * 100}%` }} />
          <div className="mc-chart-dot" style={{
            left: `${(hi / (n - 1)) * 100}%`, top: pts[hi].y, '--dot': color,
          }} />
          <div className="mc-chart-tip" style={{
            left: `${(hi / (n - 1)) * 100}%`, top: pts[hi].y,
          }}>{fmt(data[hi])}</div>
        </React.Fragment>
      )}
    </div>
  );
}

// --- Sparkline compacto para filas de listas ---
function Sparkline({ data, width = 96, height = 30, color = 'var(--pos)', strokeWidth = 1.6 }) {
  const [mn, mx] = extent(data);
  const n = data.length;
  const pts = data.map((v, i) => ({
    x: (i / (n - 1)) * width,
    y: 2 + (1 - (v - mn) / (mx - mn)) * (height - 4),
  }));
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block' }}>
      <path d={smoothPath(pts)} fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// --- Donut de distribución ---
function Donut({ segments, size = 168, thickness = 26, colors }) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const cx = size / 2, cy = size / 2;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--line)" strokeWidth={thickness} opacity="0.5" />
      {segments.map((s, i) => {
        const frac = s.pct / 100;
        const dash = `${(frac * c).toFixed(2)} ${(c - frac * c).toFixed(2)}`;
        const offset = -acc * c;
        acc += frac;
        return (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={colors[i % colors.length]} strokeWidth={thickness}
            strokeDasharray={dash} strokeDashoffset={offset}
            transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="butt" />
        );
      })}
    </svg>
  );
}

// --- Barras (dividendos por mes) ---
function Bars({ data, height = 130, gap = 6, formatVal }) {
  const mx = Math.max(...data.map((d) => d.monto));
  const fmt = formatVal || ((v) => fmtUSD(v, 0));
  return (
    <div className="mc-bars" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="mc-bar-col" title={`${d.mes}: ${fmt(d.monto)}`}>
          <div className="mc-bar-val">{fmt(d.monto)}</div>
          <div className={`mc-bar ${d.estado === 'proyectado' ? 'proj' : ''}`}
            style={{ height: `${(d.monto / mx) * 100}%` }} />
          <div className="mc-bar-label">{d.mes}</div>
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { ChartArea, Sparkline, Donut, Bars, smoothPath });
