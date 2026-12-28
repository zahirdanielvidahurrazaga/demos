import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { ARTICULOS } from './paginas';
import { apartaTexto, lugaresTexto, useClases, useSinMovimiento, useTipos } from './usos';
import { campana } from './sonido';
import { Carga } from './comun';
import { KaizenWordmark } from '../../kaizen/marca';
import './adentro.css';

// I · ADENTRO — el lenguaje editorial de H (titulares condensados, folios, enlaces
// entre corchetes) pero con FOTOS COMPLETAS, con su luz y su fondo: nada recortado,
// nada dibujado encima de ellas y ningún texto encima de una persona.
// La inmersión es sencilla: (1) la ventana de la entrada se abre hasta ser la pantalla,
// (2) al bajar caminas de lado por las cinco salas del estudio, (3) el reformer se
// explica punto por punto sobre una foto real, (4) al final la foto se vuelve a cerrar.
// La barra de arriba se esconde al bajar y vuelve al subir.

// Fotos de stock (Pexels, licencia libre, una sesión de alumnas ADULTAS en reformer).
// Las que tienen versión de 2600 px usan `e-`; las demás la de 1400 (`f-`).
const GRANDES = ['8769161', '8769163', '8769177'];
const src = (id) => (GRANDES.includes(id) ? `/alma/revista/e-${id}-2600.webp` : `/alma/revista/f-${id}.webp`);
const srcSet = (id) => (GRANDES.includes(id) ? `/alma/revista/e-${id}-1200.webp 1200w, /alma/revista/e-${id}-2600.webp 2600w` : undefined);

const ENTRADA = { foto: '8769161', fx: '68%' };
// Cada sala: su foto, en qué parte de la foto está ella (fx = encuadre en celular) y el papel de su tarjeta.
const SALAS = [
  { foto: '8769177', fx: '62%', papel: '#dccbb0', tinta: '#2b2312' },
  { foto: '8769173', fx: '52%', papel: '#2f3a1e', tinta: '#f6ead6' },
  { foto: '8769171', fx: '30%', papel: '#cf9a78', tinta: '#2b2312' },
  { foto: '8769168', fx: '70%', papel: '#8b9166', tinta: '#231c0e' },
  { foto: '8769163', fx: '62%', papel: '#3f1c11', tinta: '#f6ead6' },
];
const NOMBRES = ARTICULOS.map((a) => a.tipo);
const CORTOS = ARTICULOS.map((a) => a.corto);
const FOTO_DE = Object.fromEntries(NOMBRES.map((n, i) => [n, SALAS[i].foto]));

// El reformer explicado sobre la foto 8769176 (1400 × 934). x, y = dónde está la pieza en la foto (0 a 1).
const PIEZAS = [
  { x: 0.37, y: 0.745, nombre: 'El carro', texto: 'Es donde te acuestas. Corre sobre rieles y tú lo mueves con piernas o brazos.' },
  { x: 0.6, y: 0.785, nombre: 'Los resortes', texto: 'Jalan el carro de regreso. Con más resortes pesa más; con menos, te sostienes tú.' },
  { x: 0.6, y: 0.435, nombre: 'Las correas', texto: 'Para trabajar con brazos o con pies en el aire, como ella.' },
  { x: 0.755, y: 0.62, nombre: 'La barra', texto: 'Donde apoyas los pies para empujar. Se sube o se baja según tu estatura.' },
];

const limita = (v) => Math.max(0, Math.min(1, v));
const Folio = ({ n, children }) => <p className="ad-folio">{String(n).padStart(2, '0')}. {children}</p>;
const Enlace = ({ children, className = '', ...p }) => <button type="button" className={`ad-enlace ${className}`} {...p}>[ {children} ]</button>;
const Foto = ({ id, alt = '', fx = '50%', className = '', ...p }) => <img className={className} src={src(id)} srcSet={srcSet(id)} sizes="100vw" alt={alt} draggable={false} style={{ '--fx': fx }} {...p} />;

/** Las letras que van de Google Fonts: League Gothic (titulares) e Instrument Serif (el acento en cursiva). */
function useLetras() {
  const [listas, setListas] = useState(false);
  useEffect(() => {
    const id = 'ad-letras';
    if (!document.getElementById(id)) { const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=League+Gothic&family=Instrument+Serif:ital@0;1&display=swap'; document.head.appendChild(l); }
    let vivo = true; const corte = setTimeout(() => vivo && setListas(true), 4000);
    Promise.all([document.fonts.load('400 80px "League Gothic"'), document.fonts.load('italic 400 40px "Instrument Serif"')]).then(() => vivo && setListas(true)).catch(() => vivo && setListas(true));
    return () => { vivo = false; clearTimeout(corte); };
  }, []);
  return listas;
}

export default function Adentro({ alApp }) {
  const rollo = useRef(null); const quieto = useSinMovimiento(); const letras = useLetras();
  const tipos = useTipos(NOMBRES); const semana = useClases(6); const { coaches, plans } = useAuth();
  const [carga, setCarga] = useState(0); const [abierto, setAbierto] = useState(false); const primera = useRef(false);
  const [cab, setCab] = useState({ ve: true, claro: false, arriba: true }); const [sala, setSala] = useState(0); const [pieza, setPieza] = useState(-1); const [reservar, setReservar] = useState(false);
  const [elegidas, setElegidas] = useState({}); const [dia, setDia] = useState(null); const [vista, setVista] = useState(null);

  // la carga espera las letras y la primera foto (mínimo 0.9 s)
  useEffect(() => {
    let c = 0; let fin = 0; const t0 = performance.now();
    const corre = (t) => { const real = (letras ? 0.5 : 0) + (primera.current ? 0.5 : 0); const v = Math.min((t - t0) / (quieto ? 150 : 900), t - t0 > 6000 ? 1 : 0.12 + real * 0.88, 1); setCarga((q) => Math.max(q, v)); if (v < 1) c = requestAnimationFrame(corre); else fin = setTimeout(() => setAbierto(true), 200); };
    c = requestAnimationFrame(corre); return () => { cancelAnimationFrame(c); clearTimeout(fin); };
  }, [letras, quieto]);

  // UN solo ciclo lee el scroll y reparte el avance (--p, de 0 a 1) a cada tramo pegado.
  useEffect(() => {
    const el = rollo.current; let c = 0; let antes = performance.now(); let y = el.scrollTop; let ve = true; const vals = new Map(); let fueSala = -1; let fuePieza = -2;
    const corre = (t) => {
      const dt = Math.min(60, t - antes); antes = t; const caja = el.getBoundingClientRect(); const alto = caja.height;
      el.querySelectorAll('[data-tramo]').forEach((b) => {
        const r = b.getBoundingClientRect(); const meta = limita((caja.top - r.top) / Math.max(1, r.height - alto));
        const antes2 = vals.get(b) ?? meta; const p = quieto ? meta : antes2 + (meta - antes2) * (1 - Math.exp(-dt / 90)); vals.set(b, p);
        b.style.setProperty('--p', p.toFixed(4));
        if (b.dataset.tramo === 'pasillo') { const k = p * (SALAS.length - 1); b.style.setProperty('--k', k.toFixed(4)); const s = Math.round(k); if (s !== fueSala) { fueSala = s; setSala(s); if (r.top <= caja.top + 2) campana(s); } }
        if (b.dataset.tramo === 'reformer') { const s = meta < 0.12 ? -1 : Math.min(PIEZAS.length - 1, Math.floor((meta - 0.12) / (0.84 / PIEZAS.length))); if (s !== fuePieza) { fuePieza = s; setPieza(s); } }
        if (b.dataset.tramo === 'entrada') b.dataset.listo = p > 0.62;
        if (b.dataset.tramo === 'cierre') b.dataset.tono = p < 0.45 ? 'claro' : 'oscuro';
      });
      c = requestAnimationFrame(corre);
    };
    // el encabezado se esconde al bajar, vuelve al subir y toma el tono de lo que tiene abajo
    const mira = () => {
      const d = el.scrollTop - y; if (Math.abs(d) > 6 || el.scrollTop < 40) { ve = d < 0 || el.scrollTop < 40; y = el.scrollTop; }
      const caja = el.getBoundingClientRect(); const linea = caja.top + 40; let claro = false; let enHorario = false;
      el.querySelectorAll('[data-tono]').forEach((b) => { const r = b.getBoundingClientRect(); if (r.top <= linea && r.bottom > linea) claro = b.dataset.tono === 'claro'; if (b.classList.contains('ad-horario') || b.classList.contains('ad-pie') || b.dataset.tramo === 'cierre') { if (r.top < caja.bottom * 0.7 && r.bottom > caja.top) enHorario = true; } });
      const arriba = el.scrollTop < 40; setCab((q) => (q.ve === ve && q.claro === claro && q.arriba === arriba ? q : { ve, claro, arriba })); setReservar(el.scrollTop > caja.height * 1.6 && !enHorario);
    };
    c = requestAnimationFrame(corre); const t = setInterval(mira, 150); el.addEventListener('scroll', mira, { passive: true });
    return () => { cancelAnimationFrame(c); clearInterval(t); el.removeEventListener('scroll', mira); };
  }, [quieto]);

  // en el pasillo, si dejas de mover la rueda a medio camino, te acomoda en la sala más cercana
  useEffect(() => {
    if (quieto) return undefined; const el = rollo.current; let t = 0; let tocando = false;
    const acomoda = () => {
      if (tocando) return; const b = el.querySelector('[data-tramo="pasillo"]'); if (!b) return; const caja = el.getBoundingClientRect(); const r = b.getBoundingClientRect(); const largo = r.height - caja.height;
      const recorrido = caja.top - r.top; if (recorrido <= 4 || recorrido >= largo - 4) return; const paso = largo / (SALAS.length - 1); const meta = Math.round(recorrido / paso) * paso;
      if (Math.abs(meta - recorrido) > 8) el.scrollTo({ top: el.scrollTop + (meta - recorrido), behavior: 'smooth' });
    };
    const f = () => { clearTimeout(t); t = setTimeout(acomoda, 160); }; const abajo = () => { tocando = true; }; const arriba = () => { tocando = false; f(); };
    el.addEventListener('scroll', f, { passive: true }); el.addEventListener('touchstart', abajo, { passive: true }); el.addEventListener('touchend', arriba, { passive: true });
    return () => { clearTimeout(t); el.removeEventListener('scroll', f); el.removeEventListener('touchstart', abajo); el.removeEventListener('touchend', arriba); };
  }, [quieto]);

  // lo que entra a la pantalla aparece (una vez)
  useEffect(() => { const io = new IntersectionObserver((xs) => xs.forEach((q) => { if (q.isIntersecting) { q.target.classList.add('visto'); io.unobserve(q.target); } }), { root: rollo.current, threshold: 0.2 }); rollo.current.querySelectorAll('.ad-ve:not(.visto)').forEach((q) => io.observe(q)); return () => io.disconnect(); }, [coaches, plans, semana]);
  // flechas y espacio pasan de pantalla
  useEffect(() => { const f = (e) => { const d = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0; if (!d || e.target.closest?.('button, a, input')) return; e.preventDefault(); rollo.current.scrollBy({ top: d * rollo.current.clientHeight * 0.85, behavior: quieto ? 'auto' : 'smooth' }); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [quieto]);

  // adentro no estorba nada: la barra de KaiZen y el cambiador se van al bajar y vuelven al subir o al acercar el cursor a la orilla
  const [orilla, setOrilla] = useState(false); const solo = abierto && !cab.ve && !orilla;
  useEffect(() => { const f = (e) => { if (e.pointerType === 'mouse') setOrilla(e.clientY < 70 || e.clientY > window.innerHeight - 70); }; window.addEventListener('pointermove', f, { passive: true }); return () => window.removeEventListener('pointermove', f); }, []);
  useEffect(() => { document.documentElement.classList.toggle('ad-solo', solo); return () => document.documentElement.classList.remove('ad-solo'); }, [solo]);

  const irA = (q, extra = 0) => { const el = rollo.current; const b = el.querySelector(q); if (b) el.scrollTo({ top: b.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop + extra, behavior: quieto ? 'auto' : 'smooth' }); };
  const irASala = (i) => { const el = rollo.current; const b = el.querySelector('[data-tramo="pasillo"]'); if (!b) return; const largo = b.offsetHeight - el.clientHeight; irA('[data-tramo="pasillo"]', (largo / (SALAS.length - 1)) * i + 2); };
  const irAPieza = (i) => { const el = rollo.current; const b = el.querySelector('[data-tramo="reformer"]'); if (!b) return; const largo = b.offsetHeight - el.clientHeight; irA('[data-tramo="reformer"]', largo * (0.12 + (0.84 / PIEZAS.length) * (i + 0.5))); };

  const dias = useMemo(() => semana.map((d) => ({ ...d, clases: d.clases.filter((c) => c.estado !== 'paso') })).filter((d) => d.clases.length), [semana]); const hoy = dias.find((d) => d.fecha === dia) || dias[0];
  const gente = useMemo(() => (coaches || []).filter((c) => c.full_name).slice(0, 4), [coaches]);
  const primeraClase = dias[0]?.clases[0];
  const p = PIEZAS[pieza];

  return (
    <section className="ad" data-abierto={abierto}>
      <header className="ad-cab" data-ve={cab.ve && abierto} data-claro={cab.claro} data-arriba={cab.arriba}>
        <button type="button" className="ad-logo" onClick={() => irA('.ad-entrada')}>Alma</button>
        <nav aria-label="Secciones">{[['Clases', ''], ['Reformer', '.ad-reformer'], ['Horario', '.ad-horario'], ['Coaches', '.ad-coaches'], ['Planes', '.ad-planes']].map(([t, q]) => <button key={t} type="button" onClick={() => (q ? irA(q) : irASala(0))}>{t}</button>)}</nav>
        <Enlace onClick={() => alApp()}>Entrar a la app</Enlace>
      </header>

      <div className="ad-rollo" ref={rollo} tabIndex={-1}>
        <h1 className="as-oculto">Alma, estudio de pilates</h1>

        {/* 1 · LA ENTRADA: una ventana en el papel que se abre hasta ser la pantalla */}
        <div className="ad-tramo ad-entrada" data-tramo="entrada" data-tono="oscuro" style={{ height: '260vh' }}>
          <div className="ad-fija">
            <p className="ad-marca-grande" aria-hidden="true">{'ALMA'.split('').map((l, i) => <span key={i} style={{ '--i': i }}>{l}</span>)}</p>
            <div className="ad-entrada-lados"><p>Estudio de pilates<br />en Puebla</p><p>Baja para entrar</p></div>
            <div className="ad-ventana"><Foto id={ENTRADA.foto} fx={ENTRADA.fx} alt="Una alumna en la torre de pilates, junto a la ventana" fetchPriority="high" onLoad={() => { primera.current = true; }} /><i className="ad-grano" /></div>
            <div className="ad-lema"><p>Reformer, barre y un rato<br />para soltar.</p><Enlace onClick={() => irASala(0)}>Ver las clases</Enlace></div>
          </div>
        </div>

        {/* 2 · EL ESTUDIO */}
        <div className="ad-hoja ad-estudio" data-tono="oscuro">
          <Folio n={1}>El estudio</Folio>
          <p className="ad-frase ad-ve">Diez lugares por clase, para que cada corrección sea <em>para&nbsp;ti</em> y no para el grupo.</p>
          <ul className="ad-cifras">{[['10', 'lugares por clase'], ['5', 'maneras de empezar'], ['50', 'minutos cada clase']].map(([n, t], i) => <li key={t} className="ad-ve" style={{ '--i': i }}><b>{n}</b><span>{t}</span></li>)}</ul>
        </div>

        {/* 3 · EL PASILLO: al bajar caminas de lado por las cinco salas */}
        <div className="ad-tramo ad-pasillo" data-tramo="pasillo" data-tono="oscuro" style={{ height: `${SALAS.length * 100 + 40}vh` }}>
          <div className="ad-fija">
            <div className="ad-tira">
              {SALAS.map((s, i) => {
                const tipo = tipos[i]; const c = tipo.clases.find((q) => q.id === elegidas[i]) || tipo.clases[0];
                return (
                  <article key={s.foto} className="ad-sala" style={{ '--i': i, '--papel': s.papel, '--tinta': s.tinta }} aria-hidden={sala !== i}>
                    <div className="ad-sala-foto"><Foto id={s.foto} fx={s.fx} alt={ARTICULOS[i].pie || tipo.titulo} loading={i < 2 ? 'eager' : 'lazy'} /><i className="ad-grano" /></div>
                    <div className="ad-sala-txt">
                      <Folio n={i + 2}>{tipo.titulo}</Folio>
                      <h2 className="ad-titulo">{CORTOS[i]}</h2>
                      <p className="ad-cuerpo">{tipo.texto}</p>
                      {c ? (
                        <div className="ad-funcion">
                          <div className="ad-horas" role="group" aria-label={`Próximas fechas de ${tipo.titulo}`}>{tipo.clases.map((q) => <button key={q.id} type="button" aria-pressed={q === c} tabIndex={sala === i ? 0 : -1} onClick={() => setElegidas((o) => ({ ...o, [i]: q.id }))}><b>{q.hora}<em>{q.sufijo}</em></b><span>{q.dia}</span></button>)}</div>
                          <p>Con {c.coach}. {lugaresTexto(c)}.</p>
                          <Enlace tabIndex={sala === i ? 0 : -1} onClick={() => alApp(c)}>{apartaTexto(c)}</Enlace>
                        </div>
                      ) : <p className="ad-funcion">Esta semana no hay fecha para esta clase.</p>}
                    </div>
                  </article>
                );
              })}
            </div>
            <nav className="ad-salas" aria-label="Clases" style={{ color: SALAS[sala]?.tinta }}>{SALAS.map((s, i) => <button key={s.foto} type="button" aria-current={sala === i} onClick={() => irASala(i)}><i /><span>{CORTOS[i]}</span></button>)}</nav>
          </div>
        </div>

        {/* 4 · EL REFORMER, pieza por pieza sobre una foto real */}
        <div className="ad-tramo ad-reformer" data-tramo="reformer" data-tono="claro" style={{ height: '320vh' }}>
          <div className="ad-fija">
            <div className="ad-cubre" style={{ '--foco': p ? p.x : 0.5 }}><Foto id="8769176" fx="45%" alt="Dos alumnas acostadas en sus reformers, con los pies en las correas" loading="lazy" />
              {PIEZAS.map((q, i) => <button key={q.nombre} type="button" className="ad-punto" data-activo={pieza === i} data-visto={pieza >= i} style={{ left: `${q.x * 100}%`, top: `${q.y * 100}%` }} onClick={() => irAPieza(i)} aria-label={q.nombre}><span>{i + 1}</span></button>)}
              <i className="ad-grano" />
            </div>
            <div className="ad-reformer-txt">
              <Folio n={7}>El reformer</Folio>
              {pieza < 0 ? <h2 className="ad-titulo ad-chico" key="intro">El carro se mueve. Tú decides cuánto</h2> : (
                <div className="ad-pieza" key={pieza}><b>{pieza + 1} de {PIEZAS.length}</b><h3>{p.nombre}</h3><p>{p.texto}</p></div>
              )}
            </div>
          </div>
        </div>

        {/* 5 · HORARIO */}
        <div className="ad-hoja ad-horario" data-tono="claro" onPointerLeave={() => setVista(null)}>
          <div className="ad-sec"><Folio n={8}>Horario</Folio><h2 className="ad-titulo ad-ve">Tu lugar esta semana</h2></div>
          <div className="ad-dias" role="group" aria-label="Día">{dias.map((d) => <button key={d.fecha} type="button" aria-pressed={d === hoy} onClick={() => setDia(d.fecha)}>{d.clases[0].dia}</button>)}</div>
          {dias.length === 0 && <p className="ad-vacio">Cargando las clases de la semana…</p>}
          <ol key={hoy?.fecha}>
            {hoy?.clases.map((c, i) => (
              <li key={c.id} style={{ '--i': i }}>
                <button type="button" onClick={() => alApp(c)} onPointerEnter={(e) => e.pointerType === 'mouse' && setVista({ foto: FOTO_DE[c.titulo] || SALAS[0].foto, x: e.clientX, y: e.clientY })} onPointerMove={(e) => e.pointerType === 'mouse' && setVista((v) => (v ? { ...v, x: e.clientX, y: e.clientY } : v))}>
                  <i style={{ backgroundImage: `url(/alma/revista/f-${FOTO_DE[c.titulo] || SALAS[0].foto}.webp)` }} />
                  <b>{c.hora}<em>{c.sufijo}</em></b><strong>{c.titulo}</strong><span>{c.coach}. {lugaresTexto(c)}</span><u>[ {c.estado === 'mia' ? 'Verla' : c.lugares === 0 ? 'Formarme' : 'Apartar'} ]</u>
                </button>
              </li>
            ))}
          </ol>
          <div className="ad-vista" data-ve={!!vista} style={vista ? { transform: `translate(${vista.x}px, ${vista.y}px)` } : undefined} aria-hidden="true">{vista && <img src={`/alma/revista/f-${vista.foto}.webp`} alt="" />}</div>
        </div>

        {/* 6 · COACHES */}
        {gente.length > 0 && (
          <div className="ad-hoja ad-coaches" data-tono="oscuro">
            <div className="ad-sec"><Folio n={9}>Coaches</Folio><h2 className="ad-titulo ad-ve">Quién te corrige</h2></div>
            <ul>{gente.map((c, i) => <li key={c.full_name} className="ad-ve" style={{ '--i': i }}><div className="ad-retrato"><img src={c.avatar_url || '/alma/estudio/coach.webp'} alt="" loading="lazy" draggable={false} /></div><h3>{c.full_name.split(' ')[0]}</h3>{(c.bio || c.experience) && <p>{c.experience || c.bio}</p>}</li>)}</ul>
          </div>
        )}

        {/* 7 · PLANES, como una carta */}
        {plans?.length > 0 && (
          <div className="ad-hoja ad-planes" data-tono="oscuro">
            <div className="ad-sec"><Folio n={10}>Planes</Folio><h2 className="ad-titulo ad-ve">Ven una vez o todos los días</h2></div>
            <ul>{plans.map((q, i) => <li key={q.name} className="ad-ve" style={{ '--i': i }}><strong>{q.title || q.name}</strong><i /><b>{q.price}</b><span>{q.subtitle}</span></li>)}</ul>
            <Enlace onClick={() => alApp()}>Comprar en la app</Enlace>
          </div>
        )}

        {/* 8 · EL CIERRE: la foto se vuelve a cerrar en su ventana */}
        <div className="ad-tramo ad-cierre" data-tramo="cierre" data-tono="claro" style={{ height: '220vh' }}>
          <div className="ad-fija">
            <div className="ad-ventana"><Foto id="8769163" fx="62%" alt="Tres alumnas de pie en sus reformers, con los brazos arriba" loading="lazy" /><i className="ad-grano" /></div>
            <div className="ad-cierre-txt">
              <h2 className="ad-titulo">Nos vemos</h2>
              <p>Tu primera clase puede ser {primeraClase ? <>{primeraClase.dia.toLowerCase()} a las {primeraClase.hora} {primeraClase.sufijo}</> : 'esta semana'}.</p>
              <div><Enlace onClick={() => irA('.ad-horario')}>Escoger mi clase</Enlace><Enlace onClick={() => alApp()}>Entrar a la app</Enlace></div>
            </div>
          </div>
        </div>

        <footer className="ad-pie" data-tono="claro">
          <p className="ad-marca" aria-hidden="true">{'ALMA'.split('').map((l, i) => <span key={i}>{l}</span>)}</p>
          <div><span>Alma, estudio de pilates. Demostración con datos de ejemplo.</span><a href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={11} /></a><Enlace onClick={() => irA('.ad-entrada')}>Volver arriba</Enlace></div>
        </footer>
      </div>

      <button type="button" className="ad-reservar" data-ve={reservar && abierto} onClick={() => irA('.ad-horario')} tabIndex={reservar ? 0 : -1}>Reservar clase</button>
      <Carga v={carga} />
    </section>
  );
}
