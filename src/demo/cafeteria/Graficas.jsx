import { useEffect, useRef, useState } from 'react';
import { fechaCorta, inicioDia } from './datos';
import './equipo.css';

// Gráficas del equipo en SVG (recharts no corre con Vite 8). Paleta validada: teal #00897B, mostaza #C9850F.
export function Barras({ xs, tope }) {
  const m = tope || Math.max(...xs.map((x) => Math.abs(x.v)), 1);
  return <div className="be-barras">{xs.map((x) => <div key={x.n} className={x.baja ? 'baja' : ''}><em style={{ fontStyle: 'normal' }}>{x.n}</em><span>{!!x.v && <i style={{ width: `${(Math.abs(x.v) / m) * 100}%` }} />}</span><b>{x.t}</b></div>)}{!xs.length && <p className="be-vacio">Sin datos todavía.</p>}</div>;
}

// el ancho de verdad de la gráfica: así las letras miden lo mismo en un panel grande que en uno chico
function useAnchoReal(inicial) {
  const caja = useRef(null); const [W, setW] = useState(inicial);
  useEffect(() => { const o = new ResizeObserver(([x]) => setW(Math.max(260, Math.round(x.contentRect.width)))); o.observe(caja.current); return () => o.disconnect(); }, []);
  return [caja, W];
}

// columnas por hora, día o mes, con el valor al pasar el cursor
export function Columnas({ serie, formato, detalle, alto = 216, etiqueta }) {
  const [caja, W] = useAnchoReal(620); const [h, setH] = useState(null); const L = 50; const B = 26; const T = 14;
  const max = Math.max(...serie.map((d) => d.v), 1); const p = 10 ** Math.floor(Math.log10(max)); const tope = Math.ceil(max / (p / 2)) * (p / 2);
  const a = (W - L) / serie.length; const y = (v) => T + (alto - T - B) * (1 - v / tope);
  const letra = Math.max(...serie.map((d) => String(d.etiqueta).length)) * 6.6 + 12; const cada = Math.max(1, Math.ceil(letra / a)); const toca = (i) => (serie.length > 14 ? serie.length - 1 - i : i) % cada === 0; // las etiquetas que caben; en series largas siempre sale la última
  return (
    <div className="be-graf" ref={caja}>
      <svg className="be-svg" viewBox={`0 0 ${W} ${alto}`} role="img" aria-label={etiqueta}>
        {[0, 0.5, 1].map((k) => <g key={k}><line x1={L} x2={W} y1={y(tope * k)} y2={y(tope * k)} stroke="#E6DDCB" /><text x={L - 8} y={y(tope * k) + 4} textAnchor="end">{formato(tope * k)}</text></g>)}
        {serie.map((d, i) => { const w = Math.min(a * 0.66, 36); const x = L + i * a + (a - w) / 2; const hh = y(0) - y(d.v); const r = Math.min(4, hh); return (
          <g key={d.k ?? i} onMouseEnter={() => setH(i)} onMouseLeave={() => setH(null)} opacity={h === null || h === i ? 1 : 0.45}>
            <rect x={L + i * a} y={0} width={a} height={alto} fill="transparent" />
            {hh > 0 && <path d={`M${x},${y(0)}V${y(d.v) + r}Q${x},${y(d.v)} ${x + r},${y(d.v)}H${x + w - r}Q${x + w},${y(d.v)} ${x + w},${y(d.v) + r}V${y(0)}Z`} fill="#00897B" />}
            {toca(i) && <text x={Math.min(W - letra / 2 + 6, L + i * a + a / 2)} y={alto - 6} textAnchor="middle">{d.etiqueta}</text>}
          </g>
        ); })}
      </svg>
      {h !== null && <div className="be-tip" style={{ left: `clamp(70px, ${((L + h * a + a / 2) / W) * 100}%, calc(100% - 70px))` }}><b>{detalle(serie[h]).v}</b>{[serie[h].etiqueta, detalle(serie[h]).d].filter(Boolean).join(', ')}</div>}
    </div>
  );
}

// lecturas contra su límite (temperatura, cloro): cada día lleva su lugar, los domingos quedan en
// blanco y la línea se corta. El cursor (o ← →) brinca a la lectura más cercana.
export function Lecturas({ xs, dias = 14, min, max, tope, unidad, detalle, alto = 250, etiqueta }) {
  const [caja, W] = useAnchoReal(760); const [h, setH] = useState(null);
  const L = 34; const R = 6; const T = 16; const B = 42; const a = (W - L - R) / dias; const y = (v) => T + (alto - T - B) * (1 - Math.min(v, tope) / tope);
  const D = Array.from({ length: dias }, (_, i) => inicioDia(i - dias + 1));
  const P = xs.map((r) => { let i = D.length - 1; while (i > 0 && r.t < D[i]) i -= 1; const hora = (r.t - D[i]) / 3600000; return { r, i, x: L + (i + Math.min(0.94, Math.max(0.06, (hora - 5.5) / 17.5))) * a, y: y(r.v) }; });
  const tramos = P.reduce((T1, p, i) => { if (i && p.i - P[i - 1].i <= 1) T1.at(-1).push(p); else T1.push([p]); return T1; }, []);
  const cerca = (px) => P.reduce((b, p, i) => (Math.abs(p.x - px) < Math.abs(P[b].x - px) ? i : b), 0);
  const cada = a >= 25 ? 1 : 2; const ult = P.at(-1); const S = h != null ? P[h] : null;
  const limites = [[max, `Máximo ${max} ${unidad}`, -7], ...(min != null ? [[min, `Mínimo ${min} ${unidad}`, -7]] : [])];
  const alFinal = P.some((p) => p.x < L + 110 && p.y < y(max) + 4) && !P.some((p) => p.x > W - R - 110 && p.y < y(max) + 4); // el letrero del límite, donde no pase la línea
  const tapa = S && P.some((p) => Math.abs(p.x - S.x) < 125 && p.y < 72); // si arriba hay un pico, el globo se va abajo
  if (!P.length) return <div ref={caja} className="be-graf"><p className="be-vacio">Todavía no hay lecturas.</p></div>;
  return (
    <div className="be-graf" ref={caja}>
      <svg className="be-svg be-lecturas" viewBox={`0 0 ${W} ${alto}`} role="img" aria-label={etiqueta} tabIndex={0}
        onPointerMove={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); setH(cerca(((ev.clientX - r.left) / r.width) * W)); }} onPointerLeave={() => setH(null)}
        onFocus={(ev) => { if (ev.currentTarget.matches(':focus-visible')) setH(P.length - 1); }} onBlur={() => setH(null)}
        onKeyDown={(ev) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (d) { ev.preventDefault(); setH((x) => Math.min(P.length - 1, Math.max(0, (x ?? P.length) + d))); } }}>
        <rect x={L} y={y(max)} width={W - L - R} height={y(min || 0) - y(max)} fill="#00897B" opacity=".07" />
        {[0, tope / 2, tope].map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#E6DDCB" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
        {D.map((d, i) => { const f = new Date(d); return i % cada === (D.length - 1) % cada ? <text key={d} x={L + (i + 0.5) * a} y={alto - 22} textAnchor="middle" className={i === D.length - 1 ? 'hoy' : ''}>{'DLMMJVS'[f.getDay()]}<tspan x={L + (i + 0.5) * a} dy="15">{f.getDate()}</tspan></text> : null; })}
        {limites.map(([v, t, dy]) => <g key={t}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#67604F" strokeWidth="1.5" strokeDasharray="6 4" /><text x={alFinal ? W - R - 4 : L + 6} y={y(v) + dy} textAnchor={alFinal ? 'end' : 'start'} className="limite">{t}</text></g>)}
        {tramos.map((q) => <polyline key={q[0].r.t} points={q.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="none" stroke="#00897B" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />)}
        {S && <line x1={S.x} x2={S.x} y1={T - 6} y2={alto - B} stroke="#151413" strokeWidth="1" opacity=".45" />}
        {P.filter((p) => p.r.fuera).map((p) => <g key={p.r.t}><circle cx={p.x} cy={p.y} r="6" fill="#C2410C" stroke="#fff" strokeWidth="2" /><text x={p.x + (p.x > W - 90 ? -11 : 11)} y={p.y + 4} textAnchor={p.x > W - 90 ? 'end' : 'start'} className="valor">{p.r.v} {unidad}</text></g>)}
        {!ult.r.fuera && <circle cx={ult.x} cy={ult.y} r="4.5" fill="#00897B" stroke="#fff" strokeWidth="2" />}
        {S && !S.r.fuera && <circle cx={S.x} cy={S.y} r="5.5" fill="#00897B" stroke="#fff" strokeWidth="2" />}
      </svg>
      {S && <div className="be-tip ancho" style={{ left: `clamp(${S.r.accion ? 142 : 96}px, ${(S.x / W) * 100}%, calc(100% - ${S.r.accion ? 142 : 96}px))`, ...(tapa ? { top: 'auto', bottom: B + 8 } : {}) }}><b>{S.r.v} {unidad}</b>{detalle(S.r)}{S.r.accion && <><br />{S.r.accion}</>}</div>}
    </div>
  );
}

// dos cosas que se suman, apiladas por día. claves = [[campo, nombre, color]], la primera va abajo
export function Apiladas({ dias, claves, alto = 236, etiqueta }) {
  const [caja, W] = useAnchoReal(620); const [h, setH] = useState(null);
  const L = 28; const T = 12; const B = 26; const a = (W - L) / dias.length; const w = Math.min(a - 2, 24); const suma = (d) => claves.reduce((n, [k]) => n + d[k], 0);
  const tope = Math.ceil(Math.max(1, ...dias.map(suma)) / 10) * 10; const y = (v) => T + (alto - T - B) * (1 - v / tope); const cada = Math.ceil(dias.length / (W < 460 ? 4 : 7));
  const tramos = (d) => claves.reduce((R, [k, , c]) => (d[k] > 0 ? [...R, { k, c, de: R.at(-1)?.a || 0, a: (R.at(-1)?.a || 0) + d[k] }] : R), []);
  return (
    <div className="be-graf" ref={caja}>
      <svg className="be-svg" viewBox={`0 0 ${W} ${alto}`} role="img" aria-label={etiqueta} onPointerLeave={() => setH(null)}
        onPointerMove={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); const i = Math.floor((((ev.clientX - r.left) / r.width) * W - L) / a); setH(i >= 0 && i < dias.length && suma(dias[i]) ? i : null); }}>
        {[0, tope / 2, tope].map((v) => <g key={v}><line x1={L} x2={W} y1={y(v)} y2={y(v)} stroke="#E6DDCB" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
        {dias.map((d, i) => { const x = L + i * a + (a - w) / 2; const xs = tramos(d); return (
          <g key={d.dia} opacity={h === null || h === i ? 1 : 0.45}>
            {xs.map((s, j) => { const y1 = y(s.de) - (j ? 2 : 0); const y2 = y(s.a); const r = j === xs.length - 1 ? Math.min(4, w / 2, Math.max(0, y1 - y2)) : 0; return <path key={s.k} d={`M${x},${y1}V${y2 + r}Q${x},${y2} ${x + r},${y2}H${x + w - r}Q${x + w},${y2} ${x + w},${y2 + r}V${y1}Z`} fill={s.c} />; })}
            {(dias.length - 1 - i) % cada === 0 && <text x={Math.min(W - 18, L + (i + 0.5) * a)} y={alto - 5} textAnchor="middle">{fechaCorta(d.dia)}</text>}
          </g>
        ); })}
      </svg>
      {h !== null && <div className="be-tip" style={{ left: `clamp(86px, ${((L + (h + 0.5) * a) / W) * 100}%, calc(100% - 86px))` }}><b>{suma(dias[h])}, {fechaCorta(dias[h].dia)}</b>{claves.map(([k, n]) => `${dias[h][k]} ${n.toLowerCase()}`).join(', ')}</div>}
    </div>
  );
}

export function Linea({ xs, ancho = 120, alto = 34 }) {
  const a = Math.min(...xs); const b = Math.max(...xs); const P = xs.map((v, i) => [3 + (i / Math.max(1, xs.length - 1)) * (ancho - 6), 3 + (1 - (v - a) / (b - a || 1)) * (alto - 6)]);
  return <svg width={ancho} height={alto} aria-hidden="true"><polyline points={P.map((p) => p.join(',')).join(' ')} fill="none" stroke="#00897B" strokeWidth="2" strokeLinejoin="round" /><circle cx={P.at(-1)[0]} cy={P.at(-1)[1]} r="3" fill="#00897B" /></svg>;
}
