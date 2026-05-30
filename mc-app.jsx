// mc-app.jsx — Shell: header, búsqueda, routing, toast y tweaks.
const { useState, useEffect, useRef } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "dark": false,
  "portfolioLayout": "Denso",
  "accent": "#1f9d57",
  "density": "Cómoda",
  "font": "Spectral"
}/*EDITMODE-END*/;

function hexA(hex, a) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

/* ---------- Búsqueda en el header ---------- */
function SearchBox({ onSelect }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef(null);
  const results = q.trim()
    ? MC.STOCKS.filter((s) => s.t.toLowerCase().includes(q.toLowerCase()) || s.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6)
    : [];

  useEffect(() => {
    function h(e) { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  function pick(s) { onSelect(s.t); setQ(''); setOpen(false); }
  function onKey(e) {
    if (!results.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % results.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + results.length) % results.length); }
    else if (e.key === 'Enter') { pick(results[active] || results[0]); }
    else if (e.key === 'Escape') { setOpen(false); }
  }

  return (
    <div className="mc-search-wrap" ref={wrap}>
      <span className="mc-search-ico"><Icon name="search" size={18} /></span>
      <input className="mc-search" placeholder="Buscar empresa o ticker, ej. AAPL"
        value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)} onKeyDown={onKey} />
      {q && <button className="mc-search-clear" onClick={() => { setQ(''); }}><Icon name="x" size={16} /></button>}
      {open && q.trim() && (
        <div className="mc-search-pop">
          {results.length === 0 && <div className="mc-sr-empty">Sin resultados para "{q}"</div>}
          {results.map((s, i) => (
            <div className={`mc-sr ${i === active ? 'active' : ''}`} key={s.t}
              onMouseEnter={() => setActive(i)} onClick={() => pick(s)}>
              <span className="mc-sr-tk">{s.t}</span>
              <span className="mc-sr-nm">{s.name}</span>
              <span className="mc-sr-px num">{fmtUSD(s.price)}</span>
              <span className={`num ${s.chg >= 0 ? 'pos' : 'neg'}`} style={{ fontSize: 13, fontWeight: 600, width: 64, textAlign: 'right' }}>{fmtPct(s.chg)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = useState({ name: 'portafolio', ticker: 'AAPL' });
  const [prev, setPrev] = useState(null);
  const [owned, setOwned] = useState(() => new Set(MC.HOLDINGS.map((h) => h.t)));
  const [watch, setWatch] = useState(() => new Set(['AAPL', 'NVDA', 'TSLA', 'GOOGL']));
  const [toast, setToast] = useState(null);

  // Aplicar tweaks al :root
  useEffect(() => {
    const r = document.documentElement;
    r.setAttribute('data-theme', t.dark ? 'dark' : 'light');
    r.setAttribute('data-density', t.density === 'Compacta' ? 'compact' : 'normal');
    r.style.setProperty('--accent', t.accent);
    r.style.setProperty('--accent-soft', hexA(t.accent, t.dark ? 0.16 : 0.12));
    r.style.setProperty('--display', t.font === 'Source Serif' ? "'Source Serif 4', Georgia, serif" : "'Spectral', Georgia, serif");
  }, [t]);

  function go(name, ticker) { setPrev(route); setRoute({ name, ticker: ticker || route.ticker }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function selectStock(ticker) { go('detalle', ticker); }
  function back() { if (prev) { setRoute(prev); setPrev(null); } else go('mercado'); }

  function toggleOwned(stock) {
    setOwned((prevS) => {
      const n = new Set(prevS);
      if (n.has(stock.t)) { n.delete(stock.t); setToast({ msg: `${stock.t} quitado del portafolio` }); }
      else { n.add(stock.t); setToast({ msg: `${stock.t} añadido al portafolio` }); }
      return n;
    });
  }
  function toggleWatch(ticker) {
    setWatch((prevS) => { const n = new Set(prevS); n.has(ticker) ? n.delete(ticker) : n.add(ticker); return n; });
  }

  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 2200); return () => clearTimeout(id); }, [toast]);

  const stock = MC.BY_TICKER[route.ticker];
  const onPortfolio = route.name === 'portafolio';

  return (
    <div className="mc-app">
      <header className="mc-header">
        <div className="mc-header-in">
          <div className="mc-brand" style={{ cursor: 'pointer' }} onClick={() => go('mercado')}>
            <div className="mc-logo">M</div>
            <span className="mc-brand-name">Mercado Claro</span>
          </div>
          <SearchBox onSelect={selectStock} />
          <button className="mc-nav-btn" onClick={() => go(onPortfolio ? 'mercado' : 'portafolio')}>
            <Icon name={onPortfolio ? 'list' : 'bars'} size={17} />
            {onPortfolio ? 'Mercado' : 'Portafolio'}
          </button>
        </div>
      </header>

      <main className="mc-main">
        {route.name === 'detalle' && (
          <React.Fragment>
            <button className="mc-back" onClick={back}><Icon name="arrow-left" size={16} /> Volver</button>
            <Detail stock={stock} inPortfolio={owned.has(stock.t)} onAdd={toggleOwned} onSelect={selectStock} />
          </React.Fragment>
        )}
        {route.name === 'portafolio' && (
          <Portfolio layout={t.portfolioLayout.toLowerCase()} accent={'var(--accent)'} onSelect={selectStock} />
        )}
        {route.name === 'mercado' && (
          <Watchlist onSelect={selectStock} watch={watch} onToggleWatch={toggleWatch} />
        )}
      </main>

      {toast && <div className="mc-toast"><Icon name="check" size={17} /> {toast.msg}</div>}

      <TweaksPanel>
        <TweakSection label="Tema" />
        <TweakToggle label="Modo oscuro" value={t.dark} onChange={(v) => setTweak('dark', v)} />
        <TweakColor label="Acento" value={t.accent}
          options={['#1f9d57', '#3f6f9e', '#c0763a', '#7a6f9e']}
          onChange={(v) => setTweak('accent', v)} />
        <TweakSection label="Portafolio" />
        <TweakRadio label="Layout" value={t.portfolioLayout}
          options={['Resumen', 'Denso', 'Tarjetas']}
          onChange={(v) => setTweak('portfolioLayout', v)} />
        <TweakSection label="Estilo" />
        <TweakRadio label="Densidad" value={t.density} options={['Cómoda', 'Compacta']}
          onChange={(v) => setTweak('density', v)} />
        <TweakRadio label="Serif" value={t.font} options={['Spectral', 'Source Serif']}
          onChange={(v) => setTweak('font', v)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
