// mc-watchlist.jsx — Pantalla Mercado / Watchlist con filtro por sector
const INDICES = [
  { name: 'S&P 500', val: '5,318.42', chg: 0.62, seed: 201 },
  { name: 'Nasdaq', val: '16,742.39', chg: 1.04, seed: 202 },
  { name: 'Dow Jones', val: '38,996.10', chg: -0.18, seed: 203 },
];

function IndexStrip() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 30 }} className="idx-strip">
      {INDICES.map((ix) => {
        const up = ix.chg >= 0;
        const ser = MC.genSeries({ seed: ix.seed, points: 30, start: 100, end: up ? 103 : 98, vol: 0.006 });
        return (
          <div className="mc-card" key={ix.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <div className="eyebrow">{ix.name}</div>
              <div className="num serif" style={{ fontSize: 22, fontWeight: 600, marginTop: 4 }}>{ix.val}</div>
              <div className={`num ${up ? 'pos' : 'neg'}`} style={{ fontSize: 13, fontWeight: 600 }}>{fmtPct(ix.chg)}</div>
            </div>
            <Sparkline data={ser} width={90} height={42} color={up ? 'var(--pos)' : 'var(--neg)'} />
          </div>
        );
      })}
    </div>
  );
}

function Watchlist({ onSelect, watch, onToggleWatch }) {
  const sectors = ['Todos', ...Array.from(new Set(MC.STOCKS.map((s) => s.sector)))];
  const [filter, setFilter] = React.useState('Todos');
  const list = MC.STOCKS.filter((s) => filter === 'Todos' || s.sector === filter);

  return (
    <div className="fade-in">
      <div className="eyebrow">Mercado Claro · En vivo</div>
      <h1 className="serif" style={{ fontSize: 'clamp(40px,4.4vw,60px)', fontWeight: 500, letterSpacing: '-0.02em', margin: '8px 0 26px' }}>Mercado</h1>
      <IndexStrip />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {sectors.map((sx) => (
            <button key={sx} onClick={() => setFilter(sx)}
              className="mc-badge" style={{
                borderColor: filter === sx ? 'var(--ink)' : 'var(--line)',
                background: filter === sx ? 'var(--btn-bg)' : 'transparent',
                color: filter === sx ? 'var(--btn-fg)' : 'var(--ink-2)',
                fontWeight: 600, fontSize: 12.5, letterSpacing: '.01em', cursor: 'pointer',
              }}>{sx}</button>
          ))}
        </div>
        <span className="eyebrow">{list.length} empresas</span>
      </div>

      <div className="mc-card" style={{ padding: '6px 16px' }}>
        <div className="mc-watch-row mc-pos-head" style={{ cursor: 'default' }}>
          <span>Empresa</span>
          <span>Tendencia</span>
          <span style={{ textAlign: 'right' }}>Precio</span>
          <span style={{ textAlign: 'right' }}>Cambio</span>
          <span style={{ textAlign: 'right' }}>Seguir</span>
        </div>
        {list.map((s) => {
          const up = s.chg >= 0;
          const watched = watch.has(s.t);
          return (
            <div className="mc-watch-row" key={s.t} onClick={() => onSelect(s.t)}>
              <div className="mc-pos-tk">
                <span className="mc-pos-mark" style={{ background: (SECTOR_COLOR[s.sector] || '#888') + '22', color: SECTOR_COLOR[s.sector] || 'var(--ink-2)' }}>{s.t.slice(0, 2)}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{s.t}</div>
                  <div style={{ color: 'var(--ink-3)', fontSize: 12.5 }}>{s.name}</div>
                </div>
              </div>
              <Sparkline data={s.series['1D']} width={100} height={34} color={up ? 'var(--pos)' : 'var(--neg)'} />
              <div className="num" style={{ textAlign: 'right', fontWeight: 600, fontSize: 14.5 }}>{fmtUSD(s.price)}</div>
              <div style={{ textAlign: 'right' }}>
                <span className={`mc-pill ${up ? 'up' : 'down'}`} style={{ float: 'right' }}>
                  <Icon name={up ? 'trend-up' : 'trend-down'} size={12} />{fmtPct(s.chg)}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <button onClick={(e) => { e.stopPropagation(); onToggleWatch(s.t); }}
                  title={watched ? 'Quitar de seguidos' : 'Seguir'}
                  style={{ color: watched ? 'var(--accent)' : 'var(--ink-3)', padding: 6, borderRadius: 8, display: 'inline-grid', placeItems: 'center' }}>
                  <Icon name="star" size={18} stroke={watched ? 0 : 2} style={watched ? { fill: 'var(--accent)' } : {}} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
Object.assign(window, { Watchlist, IndexStrip, INDICES });
