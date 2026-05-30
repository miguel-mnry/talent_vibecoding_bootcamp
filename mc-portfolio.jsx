// mc-portfolio.jsx — Pantalla de portafolio con 3 variaciones de layout.
const ALLOC_COLORS = ['#2f8f5a', '#c8923f', '#3f6f9e', '#a8584a', '#7a6f9e', '#5f8f7a'];
const SECTOR_COLOR = {};
(function () {
  let i = 0;
  for (const a of MC.ALLOCATION) { SECTOR_COLOR[a.sector] = ALLOC_COLORS[i % ALLOC_COLORS.length]; i++; }
})();

function pctOver(series) {
  const a = series[0], b = series[series.length - 1];
  return ((b - a) / a) * 100;
}

/* ---------- Gráfico de rendimiento del portafolio ---------- */
function PerfChart({ accent, height = 300, compact }) {
  const [range, setRange] = React.useState('3M');
  const ranges = ['1M', '3M', '1A', 'TODO'];
  const series = MC.PORTFOLIO.hist[range];
  const chg = pctOver(series);
  const up = chg >= 0;
  const delta = series[series.length - 1] - series[0];
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">Rendimiento</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 6 }}>
            <span className="serif num" style={{ fontSize: compact ? 24 : 28, fontWeight: 600 }}>{fmtSignedUSD(delta)}</span>
            <span className={`mc-pill ${up ? 'up' : 'down'}`}>
              <Icon name={up ? 'trend-up' : 'trend-down'} size={13} />{fmtPct(chg)}
            </span>
            <span style={{ color: 'var(--ink-3)', fontSize: 13 }}>en {range === 'TODO' ? 'todo el período' : range}</span>
          </div>
        </div>
        <div className="mc-seg">
          {ranges.map((r) => (
            <button key={r} className={r === range ? 'on' : ''} onClick={() => setRange(r)}>{r}</button>
          ))}
        </div>
      </div>
      <ChartArea data={series} height={height} color={accent} formatVal={(v) => fmtUSD(v, 0)} />
    </div>
  );
}

/* ---------- Tabla de posiciones ---------- */
function PositionsTable({ onSelect, showSpark = true }) {
  return (
    <div>
      <div className="mc-pos-row mc-pos-head">
        <span>Posición</span>
        <span style={{ textAlign: 'right' }}>Precio</span>
        <span style={{ textAlign: 'right' }}>Hoy</span>
        <span style={{ textAlign: 'right' }}>Tenencia</span>
        <span style={{ textAlign: 'right' }}>Valor</span>
        <span style={{ textAlign: 'right', minWidth: 120 }}>Ganancia</span>
      </div>
      {MC.HOLDINGS.map((h) => {
        const s = h.stock;
        const up = s.chg >= 0;
        const gUp = h.gain >= 0;
        return (
          <div className="mc-pos-row" key={h.t} onClick={() => onSelect(s.t)}>
            <div className="mc-pos-tk">
              <span className="mc-pos-mark" style={{ background: (SECTOR_COLOR[s.sector] || '#888') + '22', color: SECTOR_COLOR[s.sector] }}>{s.t.slice(0, 2)}</span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{s.t}</div>
                <div style={{ color: 'var(--ink-3)', fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
              </div>
            </div>
            <div className="num" style={{ textAlign: 'right', fontWeight: 600 }}>{fmtUSD(s.price)}</div>
            <div className={`num ${up ? 'pos' : 'neg'}`} style={{ textAlign: 'right', fontWeight: 600 }}>{fmtPct(s.chg)}</div>
            <div className="num" style={{ textAlign: 'right', color: 'var(--ink-2)' }}>{h.shares} <span style={{ fontSize: 11 }}>acc</span></div>
            <div className="num" style={{ textAlign: 'right', fontWeight: 600 }}>{fmtUSD(h.value, 0)}</div>
            <div style={{ textAlign: 'right', minWidth: 120 }}>
              <div className={`num ${gUp ? 'pos' : 'neg'}`} style={{ fontWeight: 600, fontSize: 14 }}>{fmtSignedUSD(h.gain)}</div>
              <div className={`num ${gUp ? 'pos' : 'neg'}`} style={{ fontSize: 12, opacity: .8 }}>{fmtPct(h.gainPct)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Distribución (donut + leyenda) ---------- */
function AllocationCard() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <Donut segments={MC.ALLOCATION} colors={ALLOC_COLORS} size={168} thickness={24} />
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
          <div>
            <div className="eyebrow" style={{ fontSize: 10 }}>Sectores</div>
            <div className="serif" style={{ fontSize: 26, fontWeight: 600 }}>{MC.ALLOCATION.length}</div>
          </div>
        </div>
      </div>
      <div className="mc-legend" style={{ flex: 1, minWidth: 150 }}>
        {MC.ALLOCATION.map((a, i) => (
          <div className="mc-legend-row" key={a.sector}>
            <span className="mc-legend-dot" style={{ background: ALLOC_COLORS[i % ALLOC_COLORS.length] }} />
            <span style={{ flex: 1 }}>{a.sector}</span>
            <span className="num" style={{ fontWeight: 600 }}>{a.pct.toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Dividendos ---------- */
function DividendsCard() {
  const d = MC.DIVIDENDS;
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 6 }}>
        <div>
          <div className="serif num" style={{ fontSize: 26, fontWeight: 600 }}>{fmtUSD(d.recibidoAnual, 0)}</div>
          <div className="eyebrow">Dividendos · proyección anual</div>
        </div>
        <div style={{ display: 'flex', gap: 14, fontSize: 11.5, color: 'var(--ink-2)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--accent)' }} />Pagado</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: 'repeating-linear-gradient(135deg,var(--accent) 0 4px,transparent 4px 8px)', border: '1px solid var(--accent)' }} />Proyectado</span>
        </div>
      </div>
      <Bars data={d.historial} height={120} />
      <div style={{ marginTop: 18 }}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>Próximos pagos</div>
        {d.proximos.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0', borderTop: '1px solid var(--line-2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontWeight: 700, fontSize: 13, width: 46 }}>{p.t}</span>
              <span style={{ color: 'var(--ink-3)', fontSize: 12.5 }}>{p.fecha} · {p.tipo}</span>
            </div>
            <span className="num pos" style={{ fontWeight: 600, fontSize: 13.5 }}>+{fmtUSD(p.monto)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- KPIs ---------- */
function KpiCards() {
  const p = MC.PORTFOLIO;
  const items = [
    { k: 'Valor total', v: fmtUSD(p.value, 0), pill: p.dayPct, pillTxt: fmtPct(p.dayPct) + ' hoy' },
    { k: 'Resultado hoy', v: fmtSignedUSD(p.dayGain), pill: p.dayPct, pillTxt: fmtPct(p.dayPct) },
    { k: 'Ganancia total', v: fmtSignedUSD(p.gain), pill: p.gainPct, pillTxt: fmtPct(p.gainPct) },
    { k: 'Dividendos (12m)', v: fmtUSD(MC.DIVIDENDS.recibidoAnual, 0), pill: 1, pillTxt: 'proyección' },
  ];
  return (
    <div className="kpi-grid">
      {items.map((it, i) => {
        const up = it.pill >= 0;
        return (
          <div className="mc-card mc-kpi" key={i}>
            <span className="eyebrow">{it.k}</span>
            <span className="mc-kpi-v num">{it.v}</span>
            <span className={`mc-pill ${up ? 'up' : 'down'}`}>{up && it.pill > 0 ? <Icon name="trend-up" size={13} /> : null}{it.pillTxt}</span>
          </div>
        );
      })}
    </div>
  );
}

function PortfolioHeader({ small }) {
  const today = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div style={{ marginBottom: small ? 22 : 30 }}>
      <div className="eyebrow">Mercado Claro · Resumen</div>
      <h1 className="serif" style={{ fontSize: small ? 38 : 'clamp(40px,4.4vw,60px)', fontWeight: 500, letterSpacing: '-0.02em', margin: '8px 0 0' }}>Tu portafolio</h1>
      <div style={{ color: 'var(--ink-3)', fontSize: 14, marginTop: 8, textTransform: 'capitalize' }}>{today}</div>
    </div>
  );
}

/* ================= LAYOUTS ================= */
function Portfolio({ layout, accent, onSelect }) {
  const p = MC.PORTFOLIO;
  const dayUp = p.dayGain >= 0;

  if (layout === 'denso') {
    return (
      <div className="fade-in">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 22, gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">Valor total del portafolio</div>
            <div className="serif num" style={{ fontSize: 'clamp(40px,4.6vw,58px)', fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1, marginTop: 6 }}>{fmtUSD(p.value, 2)}</div>
          </div>
          <div style={{ display: 'flex', gap: 28, paddingBottom: 6 }}>
            <div style={{ textAlign: 'right' }}>
              <div className="eyebrow">Hoy</div>
              <div className={`num ${dayUp ? 'pos' : 'neg'}`} style={{ fontWeight: 600, fontSize: 19, marginTop: 4 }}>{fmtSignedUSD(p.dayGain)} · {fmtPct(p.dayPct)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="eyebrow">Ganancia total</div>
              <div className={`num ${p.gain >= 0 ? 'pos' : 'neg'}`} style={{ fontWeight: 600, fontSize: 19, marginTop: 4 }}>{fmtSignedUSD(p.gain)} · {fmtPct(p.gainPct)}</div>
            </div>
          </div>
        </div>
        <hr className="mc-rule" style={{ marginBottom: 22 }} />
        <div className="grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="mc-card"><PerfChart accent={accent} height={280} compact /></div>
            <div className="mc-card">
              <div className="eyebrow" style={{ marginBottom: 6 }}>Posiciones · {MC.HOLDINGS.length}</div>
              <PositionsTable onSelect={onSelect} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="mc-card"><div className="eyebrow" style={{ marginBottom: 16 }}>Distribución por sector</div><AllocationCard /></div>
            <div className="mc-card"><DividendsCard /></div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'tarjetas') {
    return (
      <div className="fade-in">
        <PortfolioHeader small />
        <KpiCards />
        <div className="cards-grid" style={{ marginTop: 16 }}>
          <div className="mc-card" style={{ gridColumn: 'span 2' }}><PerfChart accent={accent} height={260} compact /></div>
          <div className="mc-card"><div className="eyebrow" style={{ marginBottom: 16 }}>Distribución</div><AllocationCard /></div>
        </div>
        <div className="cards-grid" style={{ marginTop: 16 }}>
          <div className="mc-card" style={{ gridColumn: 'span 2' }}>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Posiciones</div>
            <PositionsTable onSelect={onSelect} />
          </div>
          <div className="mc-card"><DividendsCard /></div>
        </div>
      </div>
    );
  }

  // ---- 'resumen' (editorial, por defecto) ----
  return (
    <div className="fade-in">
      <PortfolioHeader />
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1px 1fr 1px 1fr', gap: 30, alignItems: 'center', marginBottom: 30, flexWrap: 'wrap' }} className="mc-hero-stats">
        <div>
          <div className="eyebrow">Valor total</div>
          <div className="serif num" style={{ fontSize: 'clamp(38px,4.4vw,56px)', fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1, marginTop: 6 }}>{fmtUSD(p.value, 2)}</div>
        </div>
        <div style={{ width: 1, height: 54, background: 'var(--line)' }} />
        <div>
          <div className="eyebrow">Resultado de hoy</div>
          <div className={`serif num ${dayUp ? 'pos' : 'neg'}`} style={{ fontSize: 30, fontWeight: 600, marginTop: 8 }}>{fmtSignedUSD(p.dayGain)}</div>
          <div className={`num ${dayUp ? 'pos' : 'neg'}`} style={{ fontSize: 13.5 }}>{fmtPct(p.dayPct)} hoy</div>
        </div>
        <div style={{ width: 1, height: 54, background: 'var(--line)' }} />
        <div>
          <div className="eyebrow">Ganancia total</div>
          <div className={`serif num ${p.gain >= 0 ? 'pos' : 'neg'}`} style={{ fontSize: 30, fontWeight: 600, marginTop: 8 }}>{fmtSignedUSD(p.gain)}</div>
          <div className={`num ${p.gain >= 0 ? 'pos' : 'neg'}`} style={{ fontSize: 13.5 }}>{fmtPct(p.gainPct)} total</div>
        </div>
      </div>
      <hr className="mc-rule" style={{ marginBottom: 30 }} />
      <div className="mc-card" style={{ marginBottom: 22 }}><PerfChart accent={accent} height={320} /></div>
      <div className="grid-2">
        <div className="mc-card">
          <div className="eyebrow" style={{ marginBottom: 10 }}>Posiciones · {MC.HOLDINGS.length}</div>
          <PositionsTable onSelect={onSelect} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div className="mc-card"><div className="eyebrow" style={{ marginBottom: 16 }}>Distribución por sector</div><AllocationCard /></div>
          <div className="mc-card"><DividendsCard /></div>
        </div>
      </div>
    </div>
  );
}
Object.assign(window, { Portfolio, PerfChart, PositionsTable, AllocationCard, DividendsCard, KpiCards, ALLOC_COLORS, SECTOR_COLOR });
