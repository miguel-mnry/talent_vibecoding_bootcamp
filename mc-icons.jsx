// mc-icons.jsx — Iconos geométricos simples (stroke). Exporta Icon a window.
function Icon({ name, size = 18, stroke = 2, style }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round', style };
  switch (name) {
    case 'search': return (<svg {...p}><circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="21" y2="21" /></svg>);
    case 'plus': return (<svg {...p}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>);
    case 'check': return (<svg {...p}><polyline points="4 12 10 18 20 6" /></svg>);
    case 'x': return (<svg {...p}><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>);
    case 'bars': return (<svg {...p}><line x1="5" y1="20" x2="5" y2="11" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="19" y1="20" x2="19" y2="14" /></svg>);
    case 'list': return (<svg {...p}><line x1="8" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="20" y2="12" /><line x1="8" y1="18" x2="20" y2="18" /><circle cx="4" cy="6" r="0.6" /><circle cx="4" cy="12" r="0.6" /><circle cx="4" cy="18" r="0.6" /></svg>);
    case 'arrow-left': return (<svg {...p}><line x1="20" y1="12" x2="5" y2="12" /><polyline points="11 5 4 12 11 19" /></svg>);
    case 'arrow-up-right': return (<svg {...p}><line x1="7" y1="17" x2="17" y2="7" /><polyline points="8 7 17 7 17 16" /></svg>);
    case 'trend-up': return (<svg {...p}><polyline points="3 16 9 10 13 14 21 6" /><polyline points="15 6 21 6 21 12" /></svg>);
    case 'trend-down': return (<svg {...p}><polyline points="3 8 9 14 13 10 21 18" /><polyline points="15 18 21 18 21 12" /></svg>);
    case 'wallet': return (<svg {...p}><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10h18" /><circle cx="16.5" cy="13.5" r="1" /></svg>);
    case 'coins': return (<svg {...p}><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" /><path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" /></svg>);
    case 'star': return (<svg {...p}><polygon points="12 3 14.6 9 21 9.5 16 13.8 17.6 20 12 16.5 6.4 20 8 13.8 3 9.5 9.4 9" /></svg>);
    case 'bell': return (<svg {...p}><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>);
    case 'chevron-down': return (<svg {...p}><polyline points="6 9 12 15 18 9" /></svg>);
    case 'dot': return (<svg {...p}><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" /></svg>);
    default: return null;
  }
}
Object.assign(window, { Icon });
