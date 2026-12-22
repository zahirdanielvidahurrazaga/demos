import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  EXPERIENCIAS, PAQUETES, cuentaDe, fechaLarga, horario, libres, pesos, proximas, useArda,
} from './datos';
import { FLAMA } from './logo';
import { ConFlama, Flama, Palabra } from './marca';
import Rueda from './Rueda';
import Lienzo from './Lienzo';
import Reserva from './Reserva';
import Regalo from './Regalo';
import Privada from './Privada';
import Entrar from './Entrar';
import { Hoja } from './piezas';

gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────────────────────────────────────
// SITIO — «Enciende el momento» (su hashtag #EnciendeElMomento).
// Cada sección dispara algo con el scroll, no solo aparece:
//   Portada   la flama del logo se vuelve ventana a la terraza y crece hasta llenar la pantalla
//   Manifiesto su frase se enciende palabra por palabra, como velas
//   Lienzo    pintas con el cursor y descubres la noche
//   Temporada sus "capítulos", editorial
//   Neón      el sitio entero apaga la luz y se vuelve luz negra
//   La rueda  la Estrella de Puebla hecha calendario: el scroll la gira
//   Secreto   un sobre lacrado que se abre con la dirección tachada
// ─────────────────────────────────────────────────────────────────────────────

// progreso 0..1 de una sección alta con un hijo sticky → --p
function useProgreso(ref, alCambiar) {
  const cb = useRef(alCambiar);
  useEffect(() => { cb.current = alCambiar; });
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => { el.style.setProperty('--p', s.progress.toFixed(4)); cb.current?.(s.progress); },
    });
    el.style.setProperty('--p', '0');
    return () => st.kill();
  }, [ref]);
}

// la flama como máscara (data URI) + el punto más "adentro" de la figura,
// para que al acercarse la pantalla quede dentro de la flama y no en un hueco
const FLAMA_SVG = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${FLAMA.viewBox}'><g transform='${FLAMA.transform}'>${FLAMA.d.map((d) => `<path d='${d}'/>`).join('')}</g></svg>`;
const FLAMA_URL = `url("data:image/svg+xml,${encodeURIComponent(FLAMA_SVG)}")`;
const [FW, FH] = FLAMA.viewBox.split(' ').slice(2).map(Number);
function centroFlama() {
  const c = document.createElement('canvas'); c.width = FW; c.height = FH;
  const ctx = c.getContext('2d');
  ctx.setTransform(0.1, 0, 0, -0.1, 0, FH);
  FLAMA.d.forEach((d) => ctx.fill(new Path2D(d)));
  const px = ctx.getImageData(0, 0, FW, FH).data;
  const dentro = (x, y) => x >= 0 && y >= 0 && x < FW && y < FH && px[(y * FW + x) * 4 + 3] > 128;
  const fuera = [];
  for (let y = 0; y < FH; y += 5) for (let x = 0; x < FW; x += 5) if (!dentro(x, y)) fuera.push([x, y]);
  let mejor = [FW * 0.3, FH * 0.85]; let dist = 0;
  for (let y = FH * 0.55; y < FH; y += 4) {
    for (let x = 0; x < FW; x += 4) {
      if (!dentro(Math.round(x), Math.round(y))) continue;
      let m = 1e9;
      for (const [fx, fy] of fuera) { const dd = (fx - x) ** 2 + (fy - y) ** 2; if (dd < m) m = dd; }
      if (m > dist) { dist = m; mejor = [x, y]; }
    }
  }
  return [mejor[0] / FW, mejor[1] / FH];
}

export default function Sitio({ alInvitacion, alCuenta }) {
  const e = useArda();
  const [reserva, setReserva] = useState(null); // null | { noche }
  const [hoja, setHoja] = useState(null); // regalo | privada | entrar
  const [uv, setUv] = useState(false);
  const raiz = useRef(null);

  // luz que sigue al cursor (una vela en la mano)
  useEffect(() => {
    const el = raiz.current;
    const mover = (ev) => { el.style.setProperty('--mx', `${ev.clientX}px`); el.style.setProperty('--my', `${ev.clientY}px`); };
    window.addEventListener('pointermove', mover);
    return () => window.removeEventListener('pointermove', mover);
  }, []);
  useEffect(() => () => ScrollTrigger.getAll().forEach((s) => s.kill()), []);

  const reservar = useCallback((noche) => setReserva({ noche: noche || null }), []);

  return (
    <div ref={raiz} className={`ar ar-sitio ${uv ? 'ar-uv' : ''}`}>
      <div className="ar-vela-cursor" aria-hidden="true" />
      <Cabecera alReservar={() => reservar()} cuenta={cuentaDe(e)} alCuenta={() => (cuentaDe(e) ? alCuenta() : setHoja('entrar'))} />
      <Portada />
      <Manifiesto />
      <SeccionLienzo />
      <Temporada e={e} alReservar={reservar} />
      <Neon alUv={setUv} alReservar={reservar} e={e} />
      <LaRueda e={e} alReservar={reservar} />
      <Secreto />
      <Pasos />
      <Regala alAbrir={() => setHoja('regalo')} />
      <TerrazaPrivada alAbrir={() => setHoja('privada')} />
      <Cierre alReservar={() => reservar()} />
      {hoja === 'regalo' && <Regalo alCerrar={() => setHoja(null)} />}
      {hoja === 'privada' && <Privada alCerrar={() => setHoja(null)} />}
      {hoja === 'entrar' && <Hoja titulo="Entrar" alCerrar={() => setHoja(null)} ancho={460}><Entrar alListo={() => { setHoja(null); alCuenta(); }} /></Hoja>}
      {reserva && (
        <Reserva nocheInicial={reserva.noche} alCerrar={() => setReserva(null)}
          alListo={() => { setReserva(null); alInvitacion(); }} />
      )}
    </div>
  );
}

function Cabecera({ alReservar, cuenta, alCuenta }) {
  const ir = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  return (
    <header className="ar-cab">
      <button type="button" className="ar-cab-logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Inicio">
        <Flama alto={24} /><Palabra alto={12} />
      </button>
      <nav>
        <button type="button" onClick={() => ir('ar-temporada')}>Temporada</button>
        <button type="button" onClick={() => ir('ar-rueda')}>Elige tu noche</button>
        <button type="button" onClick={() => ir('ar-secreto')}>¿Dónde?</button>
        <button type="button" onClick={alCuenta}>{cuenta ? `Hola, ${cuenta.nombre.split(' ')[0]}` : 'Entrar'}</button>
        <button type="button" className="ar-cab-res" onClick={alReservar}>Reservar</button>
      </nav>
    </header>
  );
}

// ── 1. PORTADA ──────────────────────────────────────────────────────────────
function Portada() {
  const ref = useRef(null);
  const ventana = useRef(null);
  const centro = useMemo(() => (typeof document !== 'undefined' ? centroFlama() : [0.3, 0.85]), []);

  const pintar = useCallback((p) => {
    const v = ventana.current; if (!v) return;
    const vw = window.innerWidth; const vh = window.innerHeight;
    const base = Math.min(vh * 0.34, vw * 0.5);
    // crece despacio y luego se dispara (ease-in cúbico)
    const k = p < 0.06 ? 0 : (p - 0.06) / 0.86;
    const h = base * (1 + Math.min(1, k) ** 3 * 70);
    const w = h * (FW / FH);
    // en reposo la flama va centrada; al crecer, su punto interior viaja al centro
    const fx = 0.5 + (centro[0] - 0.5) * Math.min(1, k * 1.6);
    const fy = 0.5 + (centro[1] - 0.5) * Math.min(1, k * 1.6);
    const x = vw / 2 - w * fx; const y = vh * 0.44 - h * fy + (vh * 0.06) * Math.min(1, k * 2);
    const s = `${w}px ${h}px`; const pos = `${x}px ${y}px`;
    v.style.maskSize = s; v.style.webkitMaskSize = s;
    v.style.maskPosition = pos; v.style.webkitMaskPosition = pos;
  }, [centro]);

  useProgreso(ref, pintar);
  useEffect(() => {
    pintar(0);
    const r = () => pintar(Number(ref.current?.style.getPropertyValue('--p') || 0));
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, [pintar]);

  return (
    <section ref={ref} className="ar-portada">
      <div className="ar-pegado">
        <div ref={ventana} className="ar-flama-ventana" style={{ maskImage: FLAMA_URL, WebkitMaskImage: FLAMA_URL }}>
          <img src="/arda/mesa-velas.jpg" alt="" />
          <span className="ar-flama-blanca" />
        </div>
        <div className="ar-portada-txt">
          <Palabra alto={30} className="ar-portada-nombre" />
          <p className="ar-portada-lema">Arte · Cocina · Experiencias</p>
        </div>
        <p className="ar-portada-esq izq">Mar – sáb<br />8 pm a 12 am</p>
        <p className="ar-portada-esq der">Desliza para<br />encender</p>
        <div className="ar-portada-final">
          <p className="ar-mano">Nos vemos en la terraza</p>
          <h1>Las mejores <ConFlama texto="citas" /><br />de Puebla</h1>
        </div>
      </div>
    </section>
  );
}

// ── 2. MANIFIESTO ───────────────────────────────────────────────────────────
const FRASE = 'Aquí no vienes a consumir. Vienes a sentir, crear y conectar.'.split(' ');
function Manifiesto() {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useProgreso(ref, (p) => setN(Math.floor(Math.min(1, p / 0.8) * (FRASE.length + 0.99))));
  return (
    <section ref={ref} className="ar-manif">
      <div className="ar-pegado">
        <p className="ar-manif-frase">
          {FRASE.map((w, i) => <span key={`${w}${i}`} className={i < n ? 'on' : ''}>{w} </span>)}
        </p>
        <p className={`ar-manif-pie ${n > FRASE.length ? 'on' : ''}`}>— sin prisas, sin ruido, con intención.</p>
      </div>
    </section>
  );
}

// ── 3. LIENZO ───────────────────────────────────────────────────────────────
function SeccionLienzo() {
  const [lista, setLista] = useState(false);
  return (
    <section className="ar-sec-lienzo">
      <div className="ar-lienzo-txt">
        <p className="ar-et">01 · Pintas</p>
        <h2>Tú eliges qué crear. <em>Nosotros ponemos el resto.</em></h2>
        <p>Materiales, guía, cena, vino y la mejor vista de Puebla. No necesitas saber pintar: aquí nadie compite por quién pinta mejor.</p>
        <p className="ar-mano">{lista ? 'y te la llevas a casa ♡' : 'el talento es opcional. disfrutarlo, no.'}</p>
      </div>
      <Lienzo foto="/arda/pinta-vino.jpg" alTerminar={() => setLista(true)} />
    </section>
  );
}

// ── 4. TEMPORADA ────────────────────────────────────────────────────────────
function Temporada({ e, alReservar }) {
  const talleres = e.noches.filter((n) => n.tipo === 'taller' && n.temporada === 12);
  const hoy = new Date().toISOString().slice(0, 10);
  const filas = [
    { exp: EXPERIENCIAS.arte, num: '01', cuando: 'Martes a sábado' },
    { exp: EXPERIENCIAS.neon, num: '02', cuando: 'Todos los jueves' },
    { exp: EXPERIENCIAS.taller, num: '03', cuando: 'Sábados' },
  ];
  return (
    <section id="ar-temporada" className="ar-temp">
      <header className="ar-temp-cab">
        <p className="ar-et">02 · Universo Arda</p>
        <h2><ConFlama texto="Temporada" /> 12</h2>
        <p>Cada mes es un universo. Cada evento, un capítulo.</p>
      </header>
      <ol className="ar-temp-filas">
        {filas.map(({ exp, num, cuando }) => (
          <li key={exp.id} className={`ar-temp-fila t-${exp.id}`}>
            <div className="ar-temp-foto" style={{ backgroundImage: `url(${exp.foto})` }} />
            <span className="ar-temp-num">{num}</span>
            <h3>{exp.nombre}</h3>
            <p className="ar-temp-cuando">{cuando} · {horario(exp)}</p>
            <p className="ar-temp-frase">{exp.frase}</p>
            {exp.id === 'taller' && (
              <ul className="ar-capitulos">
                {talleres.map((t) => (
                  <li key={t.id} className={t.fecha < hoy ? 'paso' : ''}>
                    <span>Cap. {t.capitulo}</span><b>{t.obra.nombre}</b><i>{fechaLarga(t.fecha)}</i>
                    {t.fecha >= hoy && <button type="button" onClick={() => alReservar(t.id)}>Apartar</button>}
                  </li>
                ))}
              </ul>
            )}
            <span className="ar-temp-desde">desde {pesos(exp.id === 'taller' ? PAQUETES.taller.precio : PAQUETES.lienzo.precio)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ── 5. NEÓN ─────────────────────────────────────────────────────────────────
function Neon({ alUv, alReservar, e }) {
  const ref = useRef(null);
  const [fase, setFase] = useState(0); // 0 luz · 1 apagón · 2 neón
  useProgreso(ref, (p) => {
    const f = p < 0.12 ? 0 : p < 0.26 ? 1 : 2;
    setFase(f); alUv(f === 2 && p < 0.97);
  });
  const jueves = proximas(e).find((n) => n.tipo === 'neon');
  return (
    <section ref={ref} className={`ar-neon f-${fase}`}>
      <div className="ar-pegado">
        <p className="ar-neon-apaga">{fase === 1 ? 'click.' : ''}</p>
        <img className="ar-neon-foto" src="/arda/neon-pintura.jpg" alt="" />
        <div className="ar-neon-txt">
          <p className="ar-et">03 · Noche Neón</p>
          <h2><span className="tubo">Los jueves</span><br /><span className="tubo b">apagamos la luz.</span></h2>
          <p>Pintura fluorescente, luz negra y otra clase de inspiración.</p>
          {jueves && <button type="button" className="ar-boton neon" onClick={() => alReservar(jueves.id)}>Apartar el {fechaLarga(jueves.fecha).split(' ').slice(0, 2).join(' ')}</button>}
        </div>
      </div>
    </section>
  );
}

// ── 6. LA RUEDA ─────────────────────────────────────────────────────────────
function LaRueda({ e, alReservar }) {
  const ref = useRef(null);
  const noches = useMemo(() => proximas(e).slice(0, 16), [e]);
  const [giro, setGiro] = useState(0);
  useProgreso(ref, (p) => setGiro(Math.min(1, p / 0.92) * (noches.length - 1)));
  // arrastrar o tocar una cabina = mover el scroll a esa noche (todo queda en sincronía)
  const irA = useCallback((g, inmediato) => {
    const el = ref.current; if (!el) return;
    const rango = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + (g / (noches.length - 1)) * 0.92 * rango;
    window.scrollTo({ top, behavior: inmediato ? 'auto' : 'smooth' });
  }, [noches.length]);
  const i = Math.round(giro);
  const n = noches[i];
  const l = n ? libres(e, n) : 0;

  return (
    <section id="ar-rueda" ref={ref} className="ar-sec-rueda">
      <div className="ar-pegado">
        <Rueda noches={noches} e={e} giro={giro} alGirar={irA} alTocar={(k) => irA(k)} />
        <div className="ar-rueda-info">
          <p className="ar-et">04 · Elige tu noche</p>
          {n && (
            <div key={n.id} className={`ar-rueda-noche t-${n.tipo}`}>
              <p className="ar-rueda-fecha">{fechaLarga(n.fecha)}</p>
              <h2>{EXPERIENCIAS[n.tipo].nombre}</h2>
              <p className="ar-rueda-obra"><span>{n.tipo === 'taller' ? `Capítulo ${n.capitulo}` : 'La obra'}</span>{n.obra.nombre}
                <i>{n.obra.colores.map((c) => <em key={c} style={{ background: c }} />)}</i>
              </p>
              <p className="ar-rueda-lugares">{l ? (l <= 6 ? `Quedan ${l} lugares` : `${l} lugares libres`) : 'Esta noche ya se llenó'} · {horario(EXPERIENCIAS[n.tipo])}</p>
              <button type="button" className="ar-boton" disabled={!l} onClick={() => alReservar(n.id)}>Subir a esta noche</button>
            </div>
          )}
          <p className="ar-rueda-pista">Baja para girarla · arrástrala · toca una cabina</p>
        </div>
      </div>
    </section>
  );
}

// ── 7. EL SECRETO ───────────────────────────────────────────────────────────
function Secreto() {
  const ref = useRef(null);
  useProgreso(ref);
  return (
    <section id="ar-secreto" ref={ref} className="ar-secreto">
      <div className="ar-pegado">
        <p className="ar-et">05 · ¿Dónde?</p>
        <div className="ar-sobre-grande">
          <div className="ar-sg-carta">
            <Flama alto={30} />
            <p className="t">Casa Arda</p>
            <p className="l">Cerca de la Estrella</p>
            <p className="tachado">████████ ██</p>
            <p className="tachado">Piso █ · ███████</p>
          </div>
          <div className="ar-sg-frente" />
          <div className="ar-sg-solapa"><span className="ar-sello grande"><Flama alto={40} /><i /><i /></span></div>
        </div>
        <h2 className="ar-secreto-txt">La dirección no está en internet.<br /><em>Te llega con tu invitación.</em></h2>
      </div>
    </section>
  );
}

// ── 8. ASÍ FUNCIONA (escenas del resultado, no íconos) ──────────────────────
function Pasos() {
  return (
    <section className="ar-pasos">
      <article>
        <div className="ar-mini-tel">
          <p className="m-et">Noche de Arte · vie 18 dic</p>
          <p className="m-t">Cita Arda</p>
          <div className="m-modos"><span className="on">Apartar con 50%<b>$645</b></span><span>Pagar todo<b>$1,290</b></span></div>
          <span className="m-boton">Pagar $645</span>
        </div>
        <h3><span>1</span>Apartas en dos minutos</h3>
        <p>Eliges noche y paquete, y pagas la mitad o todo. Sin esperar respuesta por DM.</p>
      </article>
      <article>
        <div className="ar-mini-tel">
          <div className="m-wa"><b>Casa Arda</b>Hola Andrea ✨ Ya tienes tu lugar. Aquí está tu invitación.<i>casaarda.mx/i/7kq2</i></div>
          <div className="m-sobre"><span className="ar-sello"><Flama alto={16} /></span></div>
        </div>
        <h3><span>2</span>Te llega tu invitación</h3>
        <p>Por WhatsApp: tu mesa, la obra de esa noche y, ahora sí, la dirección.</p>
      </article>
      <article>
        <div className="ar-mini-tel">
          <p className="m-et">La puerta</p>
          <div className="m-anillo"><span>Ya llegué</span></div>
          <p className="m-abierta">La puerta está abierta</p>
        </div>
        <h3><span>3</span>Tu invitación abre la puerta</h3>
        <p>Abajo nadie te recibe: llegas, mantienes presionado «Ya llegué» y la puerta del edificio se abre.</p>
      </article>
    </section>
  );
}

// ── REGALA: el sobre se dirige solo a alguien distinto ──────────────────
const DESTINOS = ['tu mamá', 'Mariana', 'mi amor', 'las amigas', 'tu hermana', 'quien siempre dice “yo no sé pintar”'];
function Regala({ alAbrir }) {
  const [i, setI] = useState(0);
  const [letras, setLetras] = useState(0);
  const caja = useRef(null);
  useEffect(() => {
    const destino = DESTINOS[i];
    if (letras < destino.length) { const a = setTimeout(() => setLetras((x) => x + 1), 70); return () => clearTimeout(a); }
    const b = setTimeout(() => { setI((x) => (x + 1) % DESTINOS.length); setLetras(0); }, 1800);
    return () => clearTimeout(b);
  }, [i, letras]);
  useEffect(() => {
    const el = caja.current; if (!el) return undefined;
    const st = ScrollTrigger.create({ trigger: el, start: 'top 85%', end: 'center center', scrub: true, onUpdate: (x) => el.style.setProperty('--p', x.progress.toFixed(3)) });
    return () => st.kill();
  }, []);
  return (
    <section className="ar-regala" ref={caja}>
      <div className="ar-regala-sobre" aria-hidden="true">
        <span className="ar-regala-para">Para {DESTINOS[i].slice(0, letras)}<i>|</i></span>
        <span className="ar-sello grande"><Flama alto={38} /></span>
        <span className="ar-regala-de">una noche en Casa Arda</span>
      </div>
      <div className="ar-regala-txt">
        <p className="ar-et">06 · Regala una noche</p>
        <h2>El mejor regalo <em>no se envuelve.</em></h2>
        <p>Una noche de Lienzo, una Cita Arda o saldo libre, en un sobre lacrado que le llega por WhatsApp con tu mensaje. Elige su noche cuando quiera.</p>
        <button type="button" className="ar-boton" onClick={alAbrir}>Regalar una noche</button>
      </div>
    </section>
  );
}

// ── LA TERRAZA PARA TI: la foto se abre como si te hicieran espacio ─────
function TerrazaPrivada({ alAbrir }) {
  const caja = useRef(null);
  useProgreso(caja);
  return (
    <section className="ar-privada" ref={caja}>
      <div className="ar-pegado">
        <div className="ar-privada-foto"><img src="/arda/mesa-larga.jpg" alt="" /></div>
        <div className="ar-privada-txt">
          <p className="ar-et">07 · Solo para ustedes</p>
          <h2>Toda la terraza.<br /><em>Nadie más.</em></h2>
          <p className="ar-privada-tipos">Cumpleaños · Posadas de empresa · Pedidas de mano · Despedidas</p>
          <p>Hasta 40 personas, la obra que ustedes elijan y la cena a su gusto. Arma tu noche y ve el precio al momento.</p>
          <button type="button" className="ar-boton" onClick={alAbrir}>Cotizar nuestra noche</button>
        </div>
      </div>
    </section>
  );
}

function Cierre({ alReservar }) {
  return (
    <section className="ar-cierre">
      <Flama alto={70} className="ar-cierre-flama" />
      <h2>¿List@ para vivirlo?</h2>
      <button type="button" className="ar-boton grande" onClick={alReservar}>Reservar mi noche</button>
      <p className="ar-mano">Nos vemos en la terraza.</p>
      <footer className="ar-pie">
        <span>Martes a sábado · 8 pm a 12 am · Talleres sábados 2 a 6 pm</span>
        <span>@casa.arda · Arte en Puebla</span>
        <a href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer" className="ar-firma">Developed by <b>ΚΛΙΖΣΝ</b></a>
      </footer>
    </section>
  );
}
