import { useEffect, useRef, useState } from 'react';
import { cuentaDe, useArda } from '../datos';
import { colgar } from './muroDatos';

// Lo que se ve encima de la escena cuando «Explorar» mete la cámara a una sala.
// Arte y Neón: paleta para pintar TU bastidor (el motor pinta con el puntero).
// Mirador: cambiar las luces de la Estrella. Taller y Privada: qué incluye.

const PALETAS = {
  arte: ['#1E2350', '#5B3A8C', '#E0507A', '#F28C38', '#F6C453', '#F4EFE6'],
  neon: ['#39FF88', '#FF3DCB', '#3DE7FF', '#FFE53D', '#B266FF', '#FFFFFF'],
};
const LUCES = { sol: 'Sol', hielo: 'Hielo', arcoiris: 'Arcoíris', latido: 'Latido' };

// ── Sala 04: el ronqueo lo haces tú (ronqueo.js en el motor) ──
// Sin recuadro: el texto flota junto a lo que explica (anclado al 3D) y abajo
// van las flechas. En cada corte, → = «Cortar por mí».
const PASOS = [
  { ancla: 'cabeza', n: 'Ronqueo de atún', t: 'Despertar sentidos', d: 'No venimos a enseñar recetas. Un atún entero, despiezado frente a ti en fechas especiales; hoy el cuchillo lo tienes tú.', sig: 'Tomar el cuchillo' },
  { corte: 0, n: 'Primer corte', antes: 'Detrás de la cabeza. Desliza el cuchillo sobre la línea de luz.', ancla2: 'lomo0', t: 'Akami', d: 'El lomo: rojo intenso, magro, sabe a mar.' },
  { corte: 1, n: 'Segundo corte', antes: 'Ahora a lo largo del lomo, de la cabeza a la cola.', ancla2: 'lomo1', t: 'Chutoro', d: 'Entre el lomo y la panza: mitad carne, mitad grasa.' },
  { corte: 2, n: 'Tercer corte', antes: 'Y por último, la panza.', ancla2: 'lomo2', t: 'Otoro', d: 'La panza: la parte más grasosa y la más pedida.' },
  { ancla: 'plato', n: 'Emplatar', t: 'Te comes lo que hiciste', d: 'Cocinas con un chef invitado: sashimi de tus tres cortes.', sig: 'Emplatar' },
  { ancla: 'plato', n: 'Buen provecho', t: 'La historia de cada corte', d: 'Y de cada platillo, contada en la mesa.', sig: 'Volver a cortar' },
];

function Ronqueo({ motor, listo }) {
  const ron = motor.current?.ronqueo;
  const [paso, setPaso] = useState(0);
  const [est, setEst] = useState({ hechos: [false, false, false], emplatado: false });
  const nota = useRef(null); const linea = useRef(null); const punto = useRef(null);
  useEffect(() => {
    if (!ron) return undefined;
    ron.alCambio((e) => setEst(e));
    return () => ron.alCambio(null);
  }, [ron]);
  const P = PASOS[paso];
  const hecho = P.corte !== undefined && est.hechos[P.corte];
  const anclaDe = P.corte !== undefined ? (hecho ? P.ancla2 : `linea${P.corte}`) : P.ancla;
  // el texto sigue a su ancla en pantalla
  useEffect(() => {
    let raf = 0;
    const mover = () => {
      const a = ron?.ancla(anclaDe); const el = nota.current;
      if (el && a && linea.current) {
        // el texto se queda del lado contrario al ancla, a media altura; la línea los une
        const W = window.innerWidth; const H = window.innerHeight;
        const izq = a.x > W * 0.5;
        el.classList.toggle('izq', izq);
        const r = el.getBoundingClientRect();
        const lx = Math.max(0, Math.min(W, a.x)); const ly = Math.max(0, Math.min(H, a.y));
        // la línea sale de la orilla del texto, nunca lo cruza; si el ancla queda debajo, baja derecho
        const ex = izq ? r.left - 12 : r.right + 12; const ey = r.top + Math.min(r.height, 44);
        const debajo = lx > r.left - 12 && lx < r.right + 12;
        linea.current.setAttribute('d', debajo ? `M${lx},${Math.min(ly, r.bottom + 12)} L${lx},${(r.bottom + ly) / 2} L${lx},${ly}` : `M${ex},${ey} L${(ex + lx) / 2},${ey} L${lx},${ly}`);
        punto.current.setAttribute('cx', lx); punto.current.setAttribute('cy', ly);
      }
      raf = requestAnimationFrame(mover);
    };
    raf = requestAnimationFrame(mover);
    return () => cancelAnimationFrame(raf);
  }, [ron, anclaDe]);
  const ir = (n) => { setPaso(n); ron?.irA(n); };
  const siguiente = () => {
    if (P.corte !== undefined && !hecho) { ron?.cortarSolo(); return; }
    if (paso === 4 && !est.emplatado) { ron?.emplatar(); setTimeout(() => ir(5), 1500); return; }
    if (paso === 5) { ron?.reiniciar(); setPaso(0); return; }
    ir(paso + 1);
  };
  const textoSig = P.corte !== undefined ? (hecho ? 'Siguiente corte' : 'Cortar por mí') : P.sig;
  const titulo = P.corte !== undefined ? (hecho ? P.t : P.n) : P.t;
  const cuerpo = P.corte !== undefined ? (hecho ? P.d : P.antes) : P.d;
  if (!ron) return null;
  return (
    <>
      <svg className={`c-ron-guia ${listo ? 'on' : ''}`} aria-hidden="true" key={`g${paso}-${hecho}`}>
        <path ref={linea} pathLength="1" />
        <circle ref={punto} r="5" />
      </svg>
      <div ref={nota} className={`c-ron-nota ${listo ? 'on' : ''} ${P.corte !== undefined && !hecho ? 'corta' : ''}`} key={`${paso}-${hecho}`}>
        <div className="c-ron-texto">
          <p className="c-ron-n">{String(paso + 1).padStart(2, '0')} · {P.corte !== undefined && hecho ? P.n : P.n}</p>
          <p className="c-ron-t">{titulo}</p>
          <p className="c-ron-d">{cuerpo}</p>
        </div>
      </div>
      <nav className={`c-ron-nav ${listo ? 'on' : ''}`} aria-label="Pasos del ronqueo">
        <button type="button" className="flecha" onClick={() => ir(paso - 1)} disabled={paso === 0} aria-label="Anterior">←</button>
        <span className="cuenta">
          {PASOS.map((x, k) => <i key={x.n} className={k === paso ? 'on' : k < paso ? 'ya' : ''} />)}
        </span>
        <button type="button" className="sig" onClick={siguiente}><span>{textoSig}</span> →</button>
      </nav>
    </>
  );
}

export default function Foco({ i, sala, motor, alVolver, alFicha, alReservar, alMuro }) {
  const cuenta = cuentaDe(useArda());
  const paleta = PALETAS[sala.tipo];
  const [color, setColor] = useState(paleta?.[0]);
  const [grueso, setGrueso] = useState(false);
  const [firmada, setFirmada] = useState(false);
  const [luz, setLuz] = useState(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setListo(true), 1500); // cuando la cámara ya llegó
    const k = (e) => e.key === 'Escape' && alVolver();
    window.addEventListener('keydown', k);
    return () => { clearTimeout(t); window.removeEventListener('keydown', k); };
  }, [alVolver]);
  useEffect(() => { if (paleta) motor.current?.pincel({ color: paleta[0], tam: 1 }); }, [paleta, motor]);
  // al primer brochazo se quita la ayuda, para que el lienzo quede libre
  const [empezo, setEmpezo] = useState(false);
  useEffect(() => {
    if (!paleta) return undefined;
    const toca = (e) => { if (e.target.tagName === 'CANVAS') setEmpezo(true); };
    window.addEventListener('pointerdown', toca);
    return () => window.removeEventListener('pointerdown', toca);
  }, [paleta]);

  const elegir = (c) => { setColor(c); motor.current?.pincel({ color: c }); };
  const tam = (g) => { setGrueso(g); motor.current?.pincel({ tam: g ? 2 : 1 }); };
  // firmar = tu nombre en la esquina + colgarla en el muro de la familia (muro.js)
  const [firmando, setFirmando] = useState(false);
  const [nombre, setNombre] = useState(() => cuenta?.nombre?.split(' ')[0] || '');
  const [colgada, setColgada] = useState(null);
  const firmar = (ev) => {
    ev?.preventDefault();
    const n = nombre.trim() || 'Anónimo';
    motor.current?.firmar(i, n); setFirmada(true); setFirmando(false);
    const src = motor.current?.foto(i);
    if (src) setColgada(colgar({ tipo: sala.tipo, src, nombre: n, telefono: cuenta?.telefono }));
  };
  const borrar = () => { motor.current?.limpiar(i); setFirmada(false); setColgada(null); };

  return (
    <div className={`c-foco ${sala.tipo} ${listo ? 'listo' : ''}`}>
      <div className="c-foco-arriba">
        <button type="button" className="c-foco-volver" onClick={alVolver}>← Volver<span> al pabellón</span></button>
        <p className="c-n"><span>Sala 0{i + 1} · </span>{sala.titulo.join(' ')}</p>
      </div>

      {paleta && (
        <div className="c-foco-pinta">
          <p className={`c-foco-ayuda ${empezo && !colgada ? 'fuera' : ''}`}>{colgada ? 'Ya está colgada en el muro de la Familia Arda. La de verdad la pintas en la terraza y te la llevas a casa.' : 'Pinta con el ratón o con el dedo: el boceto ya está, tú le pones el color.'}</p>
          {firmando && (
            <form className="c-firma" onSubmit={firmar}>
              <label><span>Firma con tu nombre</span>
                <input autoFocus value={nombre} maxLength={22} onChange={(ev) => setNombre(ev.target.value)} placeholder="Tu nombre" />
              </label>
              <button type="submit" className="c-trazo fuerte">Firmar y colgar</button>
              <button type="button" className="c-trazo" onClick={() => setFirmando(false)}>Seguir pintando</button>
            </form>
          )}
          <div className="c-paleta" role="group" aria-label="Colores">
            {paleta.map((c) => (
              <button key={c} type="button" className={c === color ? 'on' : ''} style={{ '--c': c }} onClick={() => elegir(c)} aria-label={`Color ${c}`} />
            ))}
            <span className="c-paleta-sep" />
            <button type="button" className={`c-trazo ${!grueso ? 'on' : ''}`} onClick={() => tam(false)}>Fino</button>
            <button type="button" className={`c-trazo ${grueso ? 'on' : ''}`} onClick={() => tam(true)}>Grueso</button>
            <span className="c-paleta-sep" />
            <button type="button" className="c-trazo" onClick={borrar}>Borrar</button>
            {!firmada && !firmando && <button type="button" className="c-trazo fuerte" onClick={() => setFirmando(true)}>Firmar</button>}
            {colgada && <button type="button" className="c-trazo fuerte" onClick={() => alMuro?.(colgada.id)}>Ver en el muro</button>}
            {!colgada && alMuro && <button type="button" className="c-trazo" onClick={() => alMuro()}>El muro</button>}
          </div>
        </div>
      )}

      {sala.tipo === 'mirador' && (
        <div className="c-foco-luz">
          <p className="c-foco-ayuda">Toca la Estrella para cambiarle las luces.</p>
          <button type="button" className="c-trazo fuerte" onClick={() => setLuz(motor.current?.siguienteLuz())}>Cambiar luces{luz ? ` · ${LUCES[luz] || luz}` : ''}</button>
        </div>
      )}

      {sala.tipo === 'taller' && <Ronqueo motor={motor} listo={listo} />}

      {!paleta && sala.tipo !== 'mirador' && sala.tipo !== 'taller' && (
        <div className="c-foco-tarjeta">
          <ul>{sala.incluye?.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}

      <div className="c-foco-acciones">
        <button type="button" className="c-trazo" onClick={alFicha}>Fechas y paquetes</button>
        <button type="button" className="c-trazo fuerte" onClick={alReservar}>{sala.tipo === 'privada' ? 'Cotizar mi noche' : firmada ? 'Apartar mi caballete' : 'Reservar'}</button>
      </div>
    </div>
  );
}
