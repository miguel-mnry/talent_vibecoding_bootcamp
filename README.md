# Handoff: Mercado Claro — Gestión de portafolio de acciones

## Overview
**Mercado Claro** es una app para que una persona común lleve el control de sus inversiones en bolsa. Este paquete contiene un **prototipo interactivo de alta fidelidad** (HTML + React vía Babel) con 4 pantallas conectadas: Portafolio, Detalle de acción, Mercado/Watchlist y Búsqueda. Estética editorial: fondo crema, tipografía serif de display, verde de mercado, botones negros, modo claro/oscuro.

## About the Design Files
Los archivos de este bundle son **referencias de diseño hechas en HTML** — prototipos que muestran el aspecto y comportamiento deseados, **no código de producción para copiar tal cual**. La tarea es **recrear estos diseños en el entorno del codebase destino** (React/Next, Vue, etc.) usando sus patrones y librerías establecidos. Si todavía no hay un entorno, se recomienda **React + TypeScript** (Next.js o Vite) por la cantidad de estado e interacción.

El prototipo usa React 18 cargado por CDN con Babel en el navegador (solo para prototipar). En producción: compila JSX, reemplaza los datos mock por una API real, y usa CSS Modules / Tailwind / styled-components según el proyecto.

## Fidelity
**Alta fidelidad (hifi).** Colores, tipografía, espaciados e interacciones son finales. Recrear pixel-perfect usando las librerías del codebase. Los gráficos son SVG hechos a mano (sin dependencia externa); se pueden mantener así o reemplazar por una librería (Recharts/visx/Lightweight-Charts) respetando el estilo.

## Design Tokens

### Colores — Tema claro
| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#ece8df` | Fondo de página (crema cálido) |
| `--surface` | `#f8f5ee` | Fondo de tarjetas / inputs |
| `--surface-2` | `#f2eee4` | Hover de filas, segmented track |
| `--ink` | `#1a1813` | Texto principal |
| `--ink-2` | `#6c6759` | Texto secundario |
| `--ink-3` | `#9c9686` | Texto terciario / eyebrows |
| `--line` | `#dcd6c8` | Bordes y divisores |
| `--line-2` | `#e8e3d7` | Divisores suaves |
| `--pos` | `#1f9d57` | Verde (subidas / ganancias) |
| `--neg` | `#c0492f` | Rojo cálido (bajadas / pérdidas) |
| `--btn-bg` | `#16140e` | Fondo de botón sólido (negro cálido) |
| `--btn-fg` | `#f6f3eb` | Texto sobre botón sólido |
| `--accent` | `#1f9d57` | Acento (configurable: verde/azul `#3f6f9e`/cobre `#c0763a`/violeta `#7a6f9e`) |
| `--accent-soft` | `rgba(31,157,87,0.12)` | Fondo de pills positivos |

### Colores — Tema oscuro (`[data-theme="dark"]`)
| Token | Valor |
|---|---|
| `--bg` | `#14130d` |
| `--surface` | `#1d1b14` |
| `--surface-2` | `#211f16` |
| `--ink` | `#f1ede2` |
| `--ink-2` | `#a39d8d` |
| `--ink-3` | `#6f6a5b` |
| `--line` | `#2c2920` |
| `--pos` | `#41c982` |
| `--neg` | `#e0664b` |
| `--btn-bg` | `#f1ede2` (invertido) |
| `--btn-fg` | `#16140e` |

### Paleta categórica (donut / sectores)
`['#2f8f5a', '#c8923f', '#3f6f9e', '#a8584a', '#7a6f9e', '#5f8f7a']`

### Tipografía
- **Display / serif**: `Spectral` (Google Fonts), pesos 300–700. Alternativa: `Source Serif 4`. Usada en títulos, precios y números grandes. `letter-spacing: -0.01em a -0.02em` en tamaños grandes.
- **UI / sans**: `Archivo` (Google Fonts), pesos 400–700. Labels, datos, botones, navegación.
- **Mono** (opcional): `Spline Sans Mono`.
- **Eyebrow** (label pequeño): sans 11px, weight 600, `letter-spacing: .12em`, `text-transform: uppercase`, color `--ink-3`.
- Números: `font-variant-numeric: tabular-nums` siempre.

### Escala de tamaños (clave)
- Título de pantalla (serif): `clamp(40px, 4.4vw, 60px)`, weight 500
- Nombre de empresa (detalle): `clamp(44px, 5vw, 72px)`, weight 500, line-height 0.98
- Precio grande (detalle): 52px serif weight 600
- Valor total portafolio: `clamp(40px, 4.6vw, 58px)` serif weight 600
- KPI value: 30px serif weight 600
- Body / datos: 14–15px sans
- Filas de tabla: 14px

### Radios, sombras, espaciado
- `--radius: 14px` (tarjetas); pills/botones: `999px`; marks de ticker: `8px`
- `--shadow: 0 1px 2px rgba(20,18,12,0.04), 0 8px 26px -16px rgba(20,18,12,0.18)`
- Padding tarjeta: `22px` (cómoda) / `16px` (compacta, `[data-density="compact"]`)
- Padding vertical de fila: `16px` / `11px` (compacta)
- Ancho de contenido: `min(1320px, 92vw)`, centrado. Header sticky de `74px`.

## Screens / Views

### 1. Header (global, en todas las pantallas)
- **Layout**: barra sticky de 74px, `backdrop-filter: blur(14px)`, borde inferior `--line`. Flex: marca (izq) · buscador (centro, `max-width 560px`) · botón nav (der). Gap 24px.
- **Marca**: logo circular 38px con borde 1.5px `--ink` y letra "M" serif; nombre "Mercado Claro" weight 700, 17px. Click → pantalla Mercado.
- **Buscador**: input pill 46px, fondo `--surface`, borde `--line`, icono lupa a la izquierda. Placeholder "Buscar empresa o ticker, ej. AAPL". Focus: borde `--ink-2` + ring `0 0 0 4px --accent-soft`. Se oculta < 920px.
- **Botón nav** (der): pill 46px con borde `--ink`. Contextual: en Portafolio muestra "Mercado" (icono lista); en otras muestra "Portafolio" (icono barras). Hover: invierte (fondo `--ink`, texto `--bg`).

### 2. Búsqueda (dropdown del header)
- Al escribir, aparece popover (`--surface`, borde `--line`, radius 14px, sombra) con hasta 6 resultados que matchean ticker o nombre.
- **Fila de resultado**: ticker (weight 700, ancho 58px) · nombre (`--ink-2`, flex) · precio (tabular) · % cambio (verde/rojo). Hover/activo: fondo `--surface-2`.
- **Teclado**: ↑/↓ mueven selección, Enter abre el detalle, Esc cierra. Estado vacío: "Sin resultados para «…»".
- Animación de entrada `pop`: opacity + translateY(-6px), 0.16s.

### 3. Portafolio (pantalla de inicio) — 3 variaciones de layout
Variable `portfolioLayout`: `resumen` | `denso` (default) | `tarjetas`.

**Bloques comunes:**
- **Hero**: "Valor total" (eyebrow) + valor grande serif; "Resultado de hoy" y "Ganancia total" con monto firmado y % (verde/rojo). En `resumen` van separados por divisores verticales; en `denso` el valor a la izq y los dos resultados a la derecha; en `tarjetas` se usan 4 KPI cards (Valor total, Resultado hoy, Ganancia total, Dividendos 12m).
- **Gráfico de rendimiento** (`PerfChart`): eyebrow "Rendimiento" + delta firmado + pill de % + selector de rango segmentado `1M / 3M / 1A / TODO`. Área SVG con hover (guía vertical + punto + tooltip negro con el valor).
- **Posiciones** (`PositionsTable`): header de columnas (eyebrow) + filas. Columnas: Posición (mark cuadrado con iniciales tintado por sector + ticker + nombre) · Precio · Hoy (% color) · Tenencia (nº acciones) · Valor · Ganancia (monto firmado + %). Fila clicable → detalle; hover fondo `--surface-2`.
- **Distribución** (`AllocationCard`): donut SVG (centro: nº de sectores) + leyenda con dot de color, sector y %.
- **Dividendos** (`DividendsCard`): proyección anual (serif) + leyenda Pagado/Proyectado; barras por mes (las "proyectado" con relleno rayado); lista "Próximos pagos" (ticker · fecha · tipo · monto verde).

**`resumen`**: hero con divisores → regla negra → chart full-width → grid [posiciones | (distribución + dividendos)].
**`denso`** (default, el pedido "más dashboard"): hero compacto en una fila → regla → grid 2 col, izq [chart + posiciones], der [distribución + dividendos], todo en tarjetas.
**`tarjetas`**: header con título → 4 KPI cards → grid de tarjetas (chart span 2 + distribución) y (posiciones span 2 + dividendos).

### 4. Detalle de acción (recreación exacta de la captura de referencia)
- **Layout**: grid 2 columnas `1fr 372px`, gap 46px. Botón "← Volver" arriba.
- **Columna principal**: badge de ticker (pill borde 1.5px `--ink`) + eyebrow "BOLSA · SECTOR"; nombre de empresa enorme en serif; regla negra; tarjeta de gráfico con header "Precio intradía" + segmented `1H / 4H / 1D / 1W` y área SVG (color verde/rojo según el día) con hover-tooltip.
- **Columna lateral**: precio grande serif alineado a la derecha + "% hoy" (color); regla suave; **CTA** "+ Añadir al portafolio" (botón sólido `--btn-bg`, 56px, radius 14px). Si ya está en el portafolio: estado "✓ En tu portafolio" (fondo `--surface-2`, borde). Luego lista de stats (Capitalización, Volumen, Dividendos, P/E, Beta) en filas con divisor. Después título serif "Noticias" + items (thumb gradiente 52px + titular serif + fuente·tiempo en eyebrow).

### 5. Mercado / Watchlist
- Título serif "Mercado" + eyebrow "EN VIVO".
- **Tira de índices** (`IndexStrip`): 3 tarjetas (S&P 500, Nasdaq, Dow Jones) con valor serif, % y sparkline.
- **Filtros**: chips de sector (Todos + sectores). El activo usa fondo `--btn-bg`, texto `--btn-fg`.
- **Tabla** (`mc-watch-row`, grid `1.8fr 110px 1fr 1fr 110px`): Empresa (mark + ticker + nombre) · sparkline de tendencia · Precio · Cambio (pill) · botón "seguir" (★, lleno = `--accent`). Fila → detalle; el ★ hace `stopPropagation`.

## Interactions & Behavior
- **Navegación**: estado `route = { name, ticker }` con `name ∈ {portafolio, detalle, mercado}` + un `prev` para "Volver". Al navegar, `window.scrollTo({top:0})`.
- **Seleccionar acción** (cualquier fila/resultado) → `route = detalle`.
- **Añadir/quitar del portafolio** → toggle en un `Set` `owned`; muestra **toast** inferior 2.2s.
- **Seguir** (watchlist) → toggle en un `Set` `watch`; el ★ se rellena con `--accent`.
- **Rangos de gráfico** → estado local; recalcula la serie y el delta.
- **Hover en gráfico de área** → guía vertical + punto + tooltip negro con el valor formateado.
- **Animaciones**: entrada de pantalla `fadeIn` (translateY 9px, 0.34s — NO usa opacity, ver nota); popover de búsqueda `pop`; toast `toastIn`. Transición de tema en `body` 0.35s.
  - **Nota importante**: las animaciones de entrada NO deben partir de `opacity:0`. En un iframe en segundo plano el timeline de animaciones/transiciones se congela en el frame 0 y el contenido quedaría invisible. Se animó solo `transform`. Replicar este cuidado.

## State Management
Estado en el componente `App`:
- `route` `{name, ticker}` y `prev` — routing y botón Volver.
- `owned: Set<ticker>` — posiciones del portafolio (init desde HOLDINGS).
- `watch: Set<ticker>` — acciones seguidas.
- `toast` — mensaje efímero.
- `t` (tweaks) — `{ dark, portfolioLayout, accent, density, font }`, aplicados al `:root` vía atributos `data-theme`/`data-density` y CSS vars inline.

Estado local: rango del `PerfChart` y del gráfico de detalle; índice de hover del gráfico; query/foco/índice activo del buscador; filtro de sector del watchlist.

### Modelo de datos (ver `mc-data.jsx`)
- **Stock**: `{ t, name, ex, sector, price, chg, mcap, vol, div, pe, beta, series }`. `series` = `{ '1H','4H','1D','1W' }` (arrays de precios).
- **Holding**: `{ t, shares, avgCost, stock, value, cost, gain, gainPct, dayGain }`.
- **PORTFOLIO**: `{ value, cost, gain, gainPct, dayGain, dayPct, hist:{ '1M','3M','1A','TODO' } }`.
- **ALLOCATION**: `[{ sector, value, pct }]`. **DIVIDENDS**: `{ recibidoAnual, historial[], proximos[] }`.
- **NEWS**: por ticker con fallback. `newsFor(ticker)`.
- Helpers: `fmtUSD`, `fmtNum`, `fmtPct`, `fmtSignedUSD`, `genSeries` (PRNG mulberry32 + corrección lineal para terminar exactamente en `end`).

**Para datos reales**: reemplazar todo `mc-data.jsx` por llamadas a la API manteniendo las mismas formas. Es el único archivo a tocar para el data layer.

## Assets
- **Fuentes**: Google Fonts (Spectral, Source Serif 4, Archivo, Spline Sans Mono).
- **Iconos**: set propio de SVGs geométricos stroke en `mc-icons.jsx` (search, plus, check, x, bars, list, arrow-left, trend-up/down, star, etc.). Reemplazables por lucide/heroicons.
- **Thumbnails de noticias**: placeholders con gradiente (plata/azul/oro). Sustituir por imágenes reales.
- Sin imágenes de mapa de bits. Todos los gráficos son SVG generados.

## Files
- `Mercado Claro.html` — shell: estilos (todos los tokens y clases `mc-*`), carga de fuentes y scripts.
- `mc-data.jsx` — datos mock, modelo y helpers de formato. **(reemplazar por API real)**
- `mc-charts.jsx` — `ChartArea`, `Sparkline`, `Donut`, `Bars`, `smoothPath` (Catmull-Rom→Bézier).
- `mc-icons.jsx` — componente `Icon`.
- `mc-detail.jsx` — pantalla Detalle.
- `mc-portfolio.jsx` — pantalla Portafolio + sub-componentes y los 3 layouts.
- `mc-watchlist.jsx` — pantalla Mercado/Watchlist + tira de índices.
- `mc-app.jsx` — `App`, `SearchBox`, routing, toast, tweaks, montaje.
- `tweaks-panel.jsx` — panel de ajustes del prototipo (no necesario en producción).

## Recomendaciones para producción
1. Migrar a React+TS con bundler; un archivo/módulo por componente (ya están separados así).
2. Sustituir `Set` y estado local por el store del proyecto (Context/Zustand/Redux) y routing real (rutas `/portafolio`, `/accion/:ticker`, `/mercado`).
3. Tokens → CSS variables/tema o config de Tailwind. Mantener `tabular-nums` en todo dato numérico.
4. Gráficos: mantener los SVG propios o migrar a una librería conservando el estilo (línea 2.5px, relleno con gradiente, grid sutil, tooltip negro).
5. Accesibilidad: roles/labels en botones-icono (seguir, limpiar búsqueda), foco visible, `aria-pressed` en toggles.
