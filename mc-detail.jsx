// mc-detail.jsx — Pantalla de detalle de una acción (recrea la captura)
function NewsThumb({ tone }) {
  const grads = {
    a: 'linear-gradient(135deg, #d9d9d9, #8f8f8f 55%, #cfcfcf)',
    b: 'linear-gradient(135deg, #6ea0d6, #2f5f9e 60%, #8fb6e0)',
    c: 'linear-gradient(135deg, #e6d49a, #b8923f 60%, #ead9a2)',
  };
  return <div className="mc-news-thumb" style={{ background: grads[tone] || grads.a }} />;
}

function StatRow({ k, v }) {
  return (
    <div className="mc-stat">
      <span className="mc-stat-k">{k}</span>
      <span className="mc-stat-v num">{v}</span>
    </div>
  );
}

function Detail({ stock, inPortfolio, onAdd, onSelect }) {
  const [range, setRange] = React.useState('1H');
  const up = stock.chg >= 0;
  const color = up ? 'var(--pos)' : 'var(--neg)';
  const series = stock.series[range];
  const news = MC.newsFor(stock.t);
  const ranges = ['1H', '4H', '1D', '1W'];

  return (
    <div className="grid-2 fade-in" key={stock.t}>
      {/* -------- Columna principal -------- */}
      <div>
        <div style={{ minHeight: 132 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <span className="mc-badge">{stock.t}</span>
            <span className="eyebrow">{stock.ex} · {stock.sector}</span>
          </div>
          <h1 className="serif" style={{ fontSize: 'clamp(44px, 5vw, 72px)', fontWeight: 500, letterSpacing: '-0.02em', margin: 0, lineHeight: 0.98 }}>
            {stock.name}
          </h1>
        </div>
        <hr className="mc-rule" style={{ margin: '26px 0 0' }} />

        <div className="mc-card" style={{ marginTop: 26, padding: '24px 24px 14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <span style={{ fontWeight: 700, fontSize: 14.5 }}>Precio intradía</span>
            <div className="mc-seg">
              {ranges.map((r) => (
                <button key={r} className={r === range ? 'on' : ''} onClick={() => setRange(r)}>{r}</button>
              ))}
            </div>
          </div>
          <ChartArea data={series} height={392} color={color} formatVal={(v) => fmtUSD(v)} />
        </div>
      </div>

      {/* -------- Columna lateral -------- */}
      <div>
        <div style={{ minHeight: 132, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', textAlign: 'right', paddingBottom: 4 }}>
          <div className="serif num" style={{ fontSize: 52, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1 }}>
            {fmtUSD(stock.price)}
          </div>
          <div className="num" style={{ color, fontWeight: 600, fontSize: 16, marginTop: 8 }}>
            {fmtPct(stock.chg)} hoy
          </div>
        </div>
        <hr className="mc-rule-soft" style={{ margin: '26px 0 0' }} />

        <button className={`mc-btn-cta ${inPortfolio ? 'added' : ''}`} style={{ marginTop: 26 }} onClick={() => onAdd(stock)}>
          <Icon name={inPortfolio ? 'check' : 'plus'} size={18} />
          {inPortfolio ? 'En tu portafolio' : 'Añadir al portafolio'}
        </button>

        <div className="mc-stats" style={{ marginTop: 22 }}>
          <StatRow k="Capitalización" v={'$' + stock.mcap} />
          <StatRow k="Volumen" v={stock.vol} />
          <StatRow k="Dividendos" v={stock.div.toFixed(2) + '%'} />
          <StatRow k="P/E" v={fmtNum(stock.pe, 1)} />
          <StatRow k="Beta" v={fmtNum(stock.beta, 2)} />
        </div>

        <h2 className="serif" style={{ fontSize: 30, fontWeight: 500, margin: '34px 0 6px', letterSpacing: '-0.01em' }}>Noticias</h2>
        <div>
          {news.map((nw, i) => (
            <div className="mc-news-item" key={i} style={{ cursor: 'pointer' }}>
              <NewsThumb tone={nw.tone} />
              <div>
                <div className="mc-news-h">{nw.h}</div>
                <div className="mc-news-src eyebrow">{nw.src} · {nw.t}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
Object.assign(window, { Detail, StatRow, NewsThumb });
