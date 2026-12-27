import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { crearToma, curva, mano, mueveMano } from './motorCuarto';
import { ARTICULOS, abreLetra, palabra } from './paginas';
import { apartaTexto, lugaresTexto, useClases, useSinMovimiento, useTipos } from './usos';
import { campana, sopla } from './sonido';
import { KaizenWordmark } from '../../kaizen/marca';
import './editorial.css';

// H · EDITORIAL — el lenguaje de KADE (video de cortes secos, titulares enormes,
// folios, enlaces entre corchetes) en la paleta de Alma y con su propio recurso:
// LA FRANJA. Cada foto empieza como una ventana en la página y al bajar se abre
// hasta ser un cuarto: el nombre pasa de tinta impresa a estar en el muro, detrás de
// ella; la luz sigue tu mano y para pasar a la que sigue se atraviesa la palabra.
const LETRAS_ED = {
  league: { nombre: 'League Gothic', css: '"League Gothic"', url: 'League+Gothic', peso: 400, tr: 0 },
  shoulders: { nombre: 'Big Shoulders', css: '"Big Shoulders Display"', url: 'Big+Shoulders+Display:wght@800', peso: 800, tr: 0 },
  antonio: { nombre: 'Antonio', css: 'Antonio', url: 'Antonio:wght@500', peso: 500, tr: -0.02 },
  bodoni: { nombre: 'Bodoni', css: '"Bodoni Moda"', url: 'Bodoni+Moda:opsz,wght@6..96,500', peso: 500, tr: -0.02 },
};
const IDS = Object.keys(LETRAS_ED); const inicial = () => { const q = new URLSearchParams(window.location.search).get('letra'); return IDS.includes(q) ? q : 'league'; };
const HUESO = '#eee4d4'; const NOIR = '#2b2312'; const CLARA = '#f6ead6';

// muro = el color del cuarto · cuerpo/cuerpoAlto (compu/celular): x = centro de ella, ancho = qué tanto de la
// pantalla ocupa su recuadro, piso = dónde pega abajo, mira = qué parte de ella se asoma en la ventana cerrada · suelo = altura a la que el muro se vuelve piso.
// desde/desdeAlto: la ventana cerrada [x, y, ancho, alto], desde abajo a la izquierda.
const PORTADA = { video: 'hero', papel: HUESO, tinta: NOIR, muro: '#a98d63', cuerpo: { x: 0.5, ancho: 0.94, piso: 0 }, cuerpoAlto: { x: 0.5, ancho: 4.2, piso: 0 }, desde: [0.44, 0, 0.51, 0.34], desdeAlto: [0.05, 0.32, 0.9, 0.24], abierta: { ancho: 0.92, tope: 0.7, y: 0.22 }, abiertaAlto: { ancho: 0.92, tope: 0.5, y: 0.5 }, pie: 0.35, suelta: 0.47, y: 0.37, suelo: 0.2,
  // cortes secos: cada uno cambia de cuarto; alto = su encuadre en celular (lo que sale cortado del original llega hasta la orilla)
  cortes: [{ t: 0, muro: '#a98d63', alto: { x: 0.45 } }, { t: 3.2, muro: '#59672f' }, { t: 5.6, muro: '#a05a38', alto: { x: 1.42, mira: 0.28 } }, { t: 7.8, muro: '#8e7a4f', alto: { ancho: 1.5, piso: 0.3, x: 0.34 } }, { t: 10.2, muro: '#6f7d58', alto: { ancho: 3.1 } }, { t: 12.6, muro: '#7b3a24', alto: { ancho: 1.42, piso: 0.32, x: 0.42 } }] };
const TOMAS = [
  { video: 'basics', corto: 'Basics', papel: '#dccbb0', tinta: NOIR, muro: '#a98a5e', cineAlto: 0.44, cuerpo: { x: 0.63, ancho: 0.6, piso: 0.08, pisoPapel: -0.38 }, cuerpoAlto: { x: 0.5, ancho: 1.06, piso: 0.3 }, desde: [0.4, 0, 0.6, 0.35], desdeAlto: [0, 0.34, 1, 0.2] },
  { video: 'flow', corto: 'Flow', papel: '#2f3a1e', tinta: CLARA, oscuro: true, muro: '#59672f', cineAlto: 0.5, cuerpo: { x: 0.6, ancho: 0.64, piso: 0.06, mira: 0.3 }, cuerpoAlto: { x: 0.5, ancho: 1.1, piso: 0.3, mira: 0.26 }, desde: [0.62, 0, 0.3, 1], desdeAlto: [0.5, 0.3, 0.45, 0.4] },
  { video: 'barre', corto: 'Barre', papel: '#cf9a78', tinta: NOIR, muro: '#a05a38', cineAlto: 0.5, cuerpo: { x: 0.58, ancho: 0.66, piso: 0.06, mira: 0.35 }, cuerpoAlto: { x: 0.5, ancho: 1.06, piso: 0.3, mira: 0.35 }, desde: [0.39, 0.06, 0.22, 0.74], desdeAlto: [0.28, 0.3, 0.44, 0.36] },
  { video: 'restore', corto: 'Restore', papel: '#8b9166', tinta: '#231c0e', lado: 'der', muro: '#6f7d58', cineAlto: 0.42, cuerpo: { x: 0.34, ancho: 0.46, piso: 0.08 }, cuerpoAlto: { x: 0.5, ancho: 0.94, piso: 0.3 }, desde: [0, 0.07, 0.62, 0.3], desdeAlto: [0, 0.34, 1, 0.18] },
  { video: 'power', corto: 'Power', papel: '#3f1c11', tinta: CLARA, oscuro: true, lado: 'der', muro: '#7b3a24', cineAlto: 0.5, cuerpo: { x: 0.36, ancho: 0.5, piso: 0.07 }, cuerpoAlto: { x: 0.5, ancho: 1, piso: 0.3, mira: 0.3 }, desde: [0.05, 0, 0.3, 0.86], desdeAlto: [0.05, 0.3, 0.45, 0.4] },
].map((t, i, a) => ({ ...t, sigue: a[i + 1]?.papel || '#14100a', sigueOscuro: a[i + 1] ? !!a[i + 1].oscuro : true })); // al atravesar la palabra se llega al papel de la que sigue
const CIERRE = { video: 'cierre', papel: HUESO, tinta: NOIR, muro: '#a98d63', cineAlto: 0.56, cuerpo: { x: 0.52, ancho: 0.42, piso: 0 }, cuerpoAlto: { x: 0.52, ancho: 1.45, piso: 0 }, desde: [0.3, 0.12, 0.4, 0.16], desdeAlto: [0.1, 0.36, 0.8, 0.12], centro: true, pie: 0.8 };
const NOMBRES = ARTICULOS.map((a) => a.tipo); const TOMA_DE = Object.fromEntries(NOMBRES.map((n, i) => [n, TOMAS[i].video]));

// en compu, ALMA va con las letras sueltas para que ella quede en medio y se siga leyendo
const anchea = (toma, L) => (toma.suelta && L.css !== '"Bodoni Moda"' && window.innerWidth > window.innerHeight ? { ...L, tr: toma.suelta } : L);
/** Una toma pegada a la pantalla mientras se recorre su tramo. `ritmo(p)` dice qué tan abierta va. */
function Toma({ toma, texto, letra, tramo = 400, ritmo, paso, entra = true, alListo, alPaso, className = '', children }) {
  const raiz = useRef(null); const caja = useRef(null); const motor = useRef(null); const quieto = useSinMovimiento(); const [cerca, setCerca] = useState(false); const vals = useRef({}); useEffect(() => { vals.current = { letra, texto, ritmo, paso, alListo, alPaso, entra }; });
  useEffect(() => { const io = new IntersectionObserver(([q]) => setCerca(q.isIntersecting), { root: raiz.current.closest('.ed-rollo'), rootMargin: '70% 0px' }); io.observe(raiz.current); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!cerca) return undefined; let x; let cuadro = 0; let antes = performance.now(); let p = null; let sale = 0; let fue = ''; const rollo = raiz.current.closest('.ed-rollo');
    try { x = crearToma(caja.current, { ...toma, techo: (parseFloat(getComputedStyle(rollo).getPropertyValue('--arriba')) || 60) + 52, alListo: () => vals.current.alListo?.() }); } catch { queueMicrotask(() => vals.current.alListo?.()); return undefined; } motor.current = x; if (vals.current.letra) x.palabra(palabra(vals.current.texto, anchea(toma, vals.current.letra)));
    const corre = (t) => {
      const dt = Math.min(50, t - antes); antes = t; const r = raiz.current.getBoundingClientRect(); const c = rollo.getBoundingClientRect(); const meta = Math.max(0, Math.min(1, (c.top - r.top) / Math.max(1, r.height - c.height))); const seVe = r.top < c.bottom && r.bottom > c.top;
      p = p === null || quieto ? meta : p + (meta - p) * (1 - Math.exp(-dt / 110)); const k = vals.current.ritmo(p); const pasa = quieto ? 0 : vals.current.paso?.(p) || 0; sale = quieto ? +!!vals.current.entra : sale + ((vals.current.entra && r.top < c.top + c.height * 0.72 ? 1 : 0) - sale) * (1 - Math.exp(-dt / 260));
      if (seVe) x.pinta(t / 1000, { abre: k, sale, pasa, anda: !quieto && !document.hidden }); else x.pinta(t / 1000, { abre: k, sale, anda: false });
      const q = pasa > 0.03 ? 'pasa' : k > 0.94 ? 'cine' : k < 0.08 ? 'papel' : 'abre'; if (q !== fue) { fue = q; raiz.current.dataset.fase = q; vals.current.alPaso?.(q); } raiz.current.style.setProperty('--k', curva(k).toFixed(3)); cuadro = requestAnimationFrame(corre);
    };
    cuadro = requestAnimationFrame(corre); return () => { cancelAnimationFrame(cuadro); motor.current = null; x.cierra(); };
  }, [cerca, toma, quieto]);
  useEffect(() => { if (letra) motor.current?.palabra(palabra(texto, anchea(toma, letra))); }, [letra, texto, cerca, toma]);
  return <div ref={raiz} className={`ed-toma ${className}`} data-oscuro={!!toma.oscuro} data-sigue={!!toma.sigueOscuro} data-lado={toma.lado || 'izq'} style={{ height: `${tramo}vh`, '--papel': toma.papel, '--tinta': toma.tinta }}><div className="ed-fija"><div ref={caja} className="ed-lienzo" aria-hidden="true" />{children}</div></div>;
}

const abrirse = (p) => Math.max(0, Math.min(1, (p - 0.12) / 0.32)); const pasarse = (p) => Math.max(0, Math.min(1, (p - 0.76) / 0.23)); const cerrarse = (p) => 1 - Math.max(0, Math.min(1, (p - 0.08) / 0.56));
const Folio = ({ n, children }) => <p className="ed-folio">{String(n).padStart(2, '0')}. {children}</p>;
const Enlace = ({ children, ...p }) => <button type="button" className="ed-enlace" {...p}>[ {children} ]</button>;
const Foto = ({ id, alt, className = '' }) => <div className={`ed-foto ed-ve ${className}`}><div><img src={`/alma/revista/e-${id}-2600.webp`} srcSet={`/alma/revista/e-${id}-1200.webp 1200w, /alma/revista/e-${id}-2600.webp 2600w`} sizes="100vw" alt={alt} loading="lazy" draggable={false} /></div></div>;

export default function Editorial({ alApp }) {
  const rollo = useRef(null); const tipos = useTipos(NOMBRES); const semana = useClases(6); const { coaches, plans } = useAuth(); const [id, setId] = useState(inicial); const [letra, setLetra] = useState(null); const [carga, setCarga] = useState(0); const [abierto, setAbierto] = useState(false); const [cab, setCab] = useState({ ve: true, claro: true, fondo: '' }); const [elegidas, setElegidas] = useState({}); const [dia, setDia] = useState(null); const listo = useRef(false); const quieto = useSinMovimiento();
  useEffect(() => { let vivo = true; abreLetra(id, LETRAS_ED).then((L) => { if (vivo) setLetra(L); }); return () => { vivo = false; }; }, [id]);
  const hayLetra = !!letra;
  // la carga cuenta lo que de verdad falta: la letra y el primer cuadro de la entrada (mínimo 1.4 s)
  useEffect(() => { let c = 0; const t0 = performance.now(); let fin = 0; const corre = (t) => { const real = (hayLetra ? 0.5 : 0) + (listo.current ? 0.5 : 0); const v = Math.min((t - t0) / (quieto ? 200 : 1400), t - t0 > 7000 ? 1 : 0.15 + real * 0.85, 1); setCarga((q) => Math.max(q, v)); if (v < 1) c = requestAnimationFrame(corre); else fin = setTimeout(() => setAbierto(true), 260); }; c = requestAnimationFrame(corre); return () => { cancelAnimationFrame(c); clearTimeout(fin); }; }, [hayLetra, quieto]);
  // el encabezado se esconde al bajar, vuelve al subir y toma el color de lo que tiene abajo
  useEffect(() => {
    const el = rollo.current; let y = el.scrollTop; let ve = true; const mira = () => { const d = el.scrollTop - y; if (Math.abs(d) > 6 || el.scrollTop < 40) { ve = d < 0 || el.scrollTop < 40; y = el.scrollTop; } const c = el.getBoundingClientRect(); const linea = c.top + 100; let claro = true; let fondo = ''; el.querySelectorAll('[data-oscuro]').forEach((b) => { const r = b.getBoundingClientRect(); if (r.top <= linea && r.bottom > linea) claro = b.dataset.fase === 'pasa' ? b.dataset.sigue === 'true' : b.dataset.oscuro === 'true' || (!!b.dataset.fase && b.dataset.fase !== 'papel'); if (r.top <= linea && r.bottom > linea) fondo = b.dataset.fase ? '' : getComputedStyle(b).backgroundColor; }); setCab((q) => (q.ve === ve && q.claro === claro && q.fondo === fondo ? q : { ve, claro, fondo })); };
    const t = setInterval(mira, 160); el.addEventListener('scroll', mira, { passive: true }); return () => { clearInterval(t); el.removeEventListener('scroll', mira); };
  }, []);
  useEffect(() => { const io = new IntersectionObserver((xs) => xs.forEach((q) => { if (q.isIntersecting) { q.target.classList.add('visto'); io.unobserve(q.target); } }), { root: rollo.current, threshold: 0.18 }); rollo.current.querySelectorAll('.ed-ve:not(.visto)').forEach((q) => io.observe(q)); return () => io.disconnect(); }, [coaches, plans]);
  useEffect(() => { const f = (e) => { const d = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0; if (!d || e.target.closest?.('button, a')) return; e.preventDefault(); rollo.current.scrollBy({ top: d * rollo.current.clientHeight * 0.8, behavior: 'smooth' }); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);
  // la luz: sigue al cursor o al dedo; si nadie la mueve, se pasea sola
  useEffect(() => {
    const el = rollo.current; const calmado = window.matchMedia('(prefers-reduced-motion: reduce)').matches; let c = 0; let antes = performance.now(); const mueve = (e) => { const q = e.touches?.[0] || e; const r = el.getBoundingClientRect(); mueveMano((q.clientX - r.left) / r.width, 1 - (q.clientY - r.top) / r.height); };
    const corre = (t) => { const dt = Math.min(50, t - antes); antes = t; const sola = t - mano.ultima > 5000 && !calmado; const x = sola ? 0.5 + Math.sin(t / 4200) * 0.3 : mano.mx; const y = sola ? 0.74 + Math.cos(t / 5600) * 0.12 : mano.my; const f = 1 - Math.exp(-dt / (sola ? 900 : 190)); mano.x += (x - mano.x) * f; mano.y += (y - mano.y) * f; c = requestAnimationFrame(corre); };
    el.addEventListener('pointermove', mueve, { passive: true }); el.addEventListener('touchmove', mueve, { passive: true }); c = requestAnimationFrame(corre); return () => { cancelAnimationFrame(c); el.removeEventListener('pointermove', mueve); el.removeEventListener('touchmove', mueve); sopla(0, true); };
  }, []);
  // adentro no estorba nada: la barra de KaiZen y los botones se van al bajar y vuelven al subir o al acercar el cursor a la orilla
  const [orilla, setOrilla] = useState(false); const solo = abierto && !cab.ve && !orilla;
  useEffect(() => { const f = (e) => { if (e.pointerType === 'mouse') setOrilla(e.clientY < 70 || e.clientY > window.innerHeight - 70); }; window.addEventListener('pointermove', f, { passive: true }); return () => window.removeEventListener('pointermove', f); }, []);
  useEffect(() => { document.documentElement.classList.toggle('ed-solo', solo); return () => document.documentElement.classList.remove('ed-solo'); }, [solo]);
  const irA = (q) => { const el = rollo.current; const b = el.querySelector(q); if (b) el.scrollTo({ top: b.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop, behavior: quieto ? 'auto' : 'smooth' }); };
  const dias = useMemo(() => semana.map((d) => ({ ...d, clases: d.clases.filter((c) => c.estado !== 'paso') })).filter((d) => d.clases.length), [semana]); const hoy = dias.find((d) => d.fecha === dia) || dias[0];
  const gente = useMemo(() => (coaches || []).filter((c) => c.full_name).slice(0, 4), [coaches]);
  return (
    <section className="ed" data-abierto={abierto} style={{ '--ed-letra': LETRAS_ED[id].css, '--ed-peso': LETRAS_ED[id].peso, '--ed-ancha': id === 'bodoni' ? 0.55 : 1 }}>
      <header className="ed-cab" data-ve={cab.ve && abierto} data-claro={cab.claro} data-lisa={!!cab.fondo} style={{ '--cab': cab.fondo || 'transparent' }}><button type="button" className="ed-logo" onClick={() => irA('.ed-entrada')}>Alma</button><nav aria-label="Secciones">{[['Clases', '.ed-t0'], ['Horario', '.ed-horario'], ['Coaches', '.ed-coaches'], ['Planes', '.ed-planes']].map(([t, q]) => <button key={t} type="button" onClick={() => irA(q)}>{t}</button>)}</nav><Enlace onClick={() => alApp()}>Entrar a la app</Enlace></header>
      <div className="ed-rollo" ref={rollo} tabIndex={-1}>
        <h1 className="as-oculto">Alma, estudio de pilates</h1>
        <Toma toma={PORTADA} texto="ALMA" letra={letra} tramo={250} ritmo={cerrarse} entra={abierto} alListo={() => { listo.current = true; }} className="ed-entrada">
          <div className="ed-lema"><p>Reformer, barre y un rato para soltar.</p><Enlace onClick={() => irA('.ed-t0')}>Ver las clases</Enlace></div>
          <div className="ed-impreso"><Folio n={1}>El estudio</Folio><p>Clases de máximo diez, para que las correcciones sean para ti y no para el grupo. Hay cinco maneras de empezar.</p></div>
        </Toma>
        {TOMAS.map((t, i) => {
          const tipo = tipos[i]; const c = tipo.clases.find((q) => q.id === elegidas[i]) || tipo.clases[0];
          return (
            <Toma key={t.video} toma={t} texto={t.corto.toUpperCase()} letra={letra} ritmo={abrirse} paso={pasarse} alPaso={(q) => { if (q === 'cine') campana(i); sopla(q === 'pasa' ? 0.9 : 0, true); }} className={`ed-t${i}`}>
              <div className="ed-impreso"><Folio n={i + 2}>{tipo.titulo}</Folio><p>{ARTICULOS[i].cuerpo}</p></div>
              <div className="ed-funcion"><h2 className="as-oculto">{tipo.titulo}</h2>{c ? <><div className="ed-horas">{tipo.clases.map((q) => <button key={q.id} type="button" aria-pressed={q === c} onClick={() => setElegidas((o) => ({ ...o, [i]: q.id }))}><b>{q.hora}<em>{q.sufijo}</em></b><span>{q.dia}</span></button>)}</div><p>Con {c.coach}. {lugaresTexto(c)}.</p><Enlace onClick={() => alApp(c)}>{apartaTexto(c)}</Enlace></> : <p>Esta semana no hay fecha para esta clase.</p>}</div>
            </Toma>
          );
        })}
        <div className="ed-reformer" data-oscuro="true"><Foto id="8769177" alt="Tres alumnas de perfil, cada una en su reformer" /><div className="ed-reformer-txt"><Folio n={7}>El reformer</Folio><h2 className="ed-titulo">El carro se mueve. Tú decides cuánto</h2></div></div>
        <div className="ed-hoja ed-doble" data-oscuro="false"><Foto id="8769161" alt="Una alumna estira los brazos sobre la barra del reformer" className="chica" /><p className="ed-ve">Es una cama con un carro que corre sobre rieles y unos resortes que lo jalan de regreso. Con más resorte pesa más; con menos, la que se tiene que sostener eres tú.</p><Foto id="8769163" alt="Tres alumnas con los brazos arriba, sosteniendo un aro" className="grande" /></div>
        <div className="ed-hoja ed-horario" data-oscuro="true">
          <div className="ed-sec"><Folio n={8}>Horario</Folio><h2 className="ed-titulo ed-ve">Tu lugar esta semana</h2></div>
          <div className="ed-dias" role="group" aria-label="Día">{dias.map((d) => <button key={d.fecha} type="button" aria-pressed={d === hoy} onClick={() => setDia(d.fecha)}>{d.clases[0].dia}</button>)}</div>
          <ol key={hoy?.fecha}>{hoy?.clases.map((c, i) => <li key={c.id} style={{ '--i': i }}><button type="button" onClick={() => alApp(c)}><i style={{ backgroundImage: `url(/alma/estudio/tira-${TOMA_DE[c.titulo] || 'basics'}.webp)` }} /><b>{c.hora}<em>{c.sufijo}</em></b><strong>{c.titulo}</strong><span>{c.coach}. {lugaresTexto(c)}</span><u>[ {c.estado === 'mia' ? 'Verla' : c.lugares === 0 ? 'Formarme' : 'Apartar'} ]</u></button></li>)}</ol>
        </div>
        {gente.length > 0 && <div className="ed-hoja ed-coaches" data-oscuro="false"><div className="ed-sec"><Folio n={9}>Coaches</Folio><h2 className="ed-titulo ed-ve">Quién te corrige</h2></div><ul>{gente.map((c, i) => <li key={c.full_name} className="ed-ve" style={{ '--i': i }}><div className="ed-retrato"><img src={c.avatar_url || '/alma/estudio/coach.webp'} alt="" loading="lazy" draggable={false} /></div><h3>{c.full_name.split(' ')[0]}</h3>{c.specialty && <p>{c.specialty}</p>}</li>)}</ul></div>}
        {plans?.length > 0 && <div className="ed-hoja ed-planes" data-oscuro="false"><div className="ed-sec"><Folio n={10}>Planes</Folio><h2 className="ed-titulo ed-ve">Ven una vez o todos los días</h2></div><ul>{plans.map((p) => <li key={p.name}><strong>{p.title || p.name}</strong><span>{p.subtitle}</span><b>{p.price}</b></li>)}</ul></div>}
        <Toma toma={CIERRE} texto="NOS VEMOS" letra={letra} tramo={260} ritmo={abrirse} className="ed-cierre"><div className="ed-funcion"><p>Tu primera clase puede ser {dias[0]?.clases[0] ? `${dias[0].clases[0].dia.toLowerCase()} a las ${dias[0].clases[0].hora} ${dias[0].clases[0].sufijo}` : 'esta semana'}.</p><Enlace onClick={() => irA('.ed-horario')}>Escoger mi clase</Enlace></div></Toma>
        <footer className="ed-pie" data-oscuro="true"><p className="ed-marca" aria-hidden="true">Alma</p><div><span>Alma, estudio de pilates. Demostración con datos de ejemplo.</span><a href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={11} /></a><Enlace onClick={() => irA('.ed-entrada')}>Volver arriba</Enlace></div></footer>
      </div>
      <div className="ed-carga" data-fuera={abierto} style={{ '--v': carga }} aria-hidden={abierto}><i /><i /><span>{Math.round(carga * 100)}</span></div>
      <button type="button" className="ed-letra" data-ve={cab.ve} onClick={() => setId(IDS[(IDS.indexOf(id) + 1) % IDS.length])}>Letra {IDS.indexOf(id) + 1} de {IDS.length}: {LETRAS_ED[id].nombre}</button>
    </section>
  );
}
