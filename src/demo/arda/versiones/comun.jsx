import { useEffect, useState } from 'react';
import { EXPERIENCIAS, fechaCorta, horario, libres, proximas, useArda } from '../datos';
import { Flama } from '../marca';
import { prender } from './sonido';
import { useSonido, VERSIONES } from './textos';

// ─────────────────────────────────────────────────────────────────────────────
// Piezas que comparten las versiones A–E: el cambiador de versiones, la
// entrada con sonido, el botón de sonido, la lista de fechas y la firma.
// ─────────────────────────────────────────────────────────────────────────────



export function Cambiador({ actual }) {
  const ir = (id) => {
    const u = new URL(window.location.href);
    u.searchParams.set('sitio', id); u.searchParams.set('rol', 'sitio');
    window.location.assign(u.toString());
  };
  return (
    <nav className="av-cambiador" aria-label="Versiones">
      {VERSIONES.map((v) => (
        <button key={v.id} type="button" className={v.id === actual ? 'activa' : ''} onClick={() => ir(v.id)} title={`${v.nombre} · como ${v.ref}`}>
          <b>{v.id.toUpperCase()}</b><span>{v.nombre}</span>
        </button>
      ))}
      <button type="button" onClick={() => ir('lienzo')} title="La que ya habías visto"><b>·</b><span>Anterior</span></button>
    </nav>
  );
}


// pantalla completa: esconde la barra de KaiZen y la guía (clase `av-grande` en <html>)
export function BotonGrande() {
  const [activa, setActiva] = useState(() => !!document.fullscreenElement);
  useEffect(() => {
    const f = () => setActiva(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  useEffect(() => {
    if (!activa) return undefined;
    const raiz = document.documentElement; raiz.classList.add('av-grande');
    return () => raiz.classList.remove('av-grande');
  }, [activa]);
  if (!document.documentElement.requestFullscreen) return null;
  const alternar = () => { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  return <button type="button" className="av-grande-boton" onClick={alternar} aria-pressed={activa}>{activa ? 'Salir' : 'Pantalla completa'}</button>;
}

export function BotonSonido({ className = '' }) {
  const [on, cambiar] = useSonido();
  return (
    <button type="button" className={`av-sonido ${on ? 'on' : ''} ${className}`} onClick={cambiar} aria-pressed={on}>
      Sonido <span className="av-ondas" aria-hidden="true"><i /><i /><i /><i /></span>
    </button>
  );
}

// pantalla de entrada: tocar para entrar (y prender el sonido). Con `carga`
// primero cuenta 0→100 % (como Cartier) mientras la escena 3D arma su primer
// cuadro (evento 'arda-listo'), y la flama se va llenando de abajo hacia arriba.
export function Entrada({ estilo, titulo, boton = 'Entrar', alEntrar, carga = false }) {
  const [sale, setSale] = useState(false);
  const [pct, setPct] = useState(carga ? 0 : 100);
  useEffect(() => {
    if (!carga) return undefined;
    let listo = false; let v = 0; let raf = 0; const t0 = performance.now();
    const ya = () => { listo = true; };
    window.addEventListener('arda-listo', ya);
    const paso = () => {
      const t = (performance.now() - t0) / 1000;
      const tope = listo || t > 7 ? 100 : Math.min(92, 30 + t * 22);
      v += (tope - v) * (t < 1.4 ? 0.025 : 0.06);
      if (t > 1.4 && tope === 100 && v > 99.4) v = 100;
      setPct(Math.floor(v));
      if (v < 100) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('arda-listo', ya); };
  }, [carga]);
  const entrar = (conSonido) => {
    if (conSonido) prender();
    setSale(true);
    setTimeout(alEntrar, 900);
  };
  const lista = pct >= 100;
  return (
    <div className={`av-entrada ${estilo} ${sale ? 'sale' : ''} ${lista ? 'lista' : 'cargando'}`} style={{ '--pct': pct / 100 }}>
      <button type="button" className="av-entrada-boton" onClick={() => entrar(true)} disabled={!lista}>
        <span className="av-entrada-anillo"><Flama alto={34} /><Flama alto={34} className="llena" /></span>
        <span className="av-entrada-texto">{lista ? boton : `${pct}%`}</span>
      </button>
      {titulo && <p className="av-entrada-titulo">{titulo}</p>}
      <button type="button" className="av-entrada-mudo" onClick={() => entrar(false)} disabled={!lista}>Entrar sin sonido</button>
    </div>
  );
}

export function Fechas({ alReservar, cuantas = 5, tipo }) {
  const e = useArda();
  const lista = proximas(e).filter((n) => !tipo || n.tipo === tipo).slice(0, cuantas);
  return (
    <ul className="av-fechas">
      {lista.map((n) => {
        const quedan = libres(e, n);
        return (
          <li key={n.id}>
            <span className="d">{fechaCorta(n.fecha)}</span>
            <span className="q"><b>{n.obra?.nombre || EXPERIENCIAS[n.tipo].nombre}</b><small>{EXPERIENCIAS[n.tipo].nombre} · {horario(EXPERIENCIAS[n.tipo])}</small></span>
            <button type="button" onClick={() => alReservar(n.id)}>{quedan > 0 ? 'Apartar' : 'Anotarme'}</button>
          </li>
        );
      })}
    </ul>
  );
}

export function Firma() {
  return (
    <a className="av-firma" href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer">Developed by ΚΛΙΖΣΝ</a>
  );
}
