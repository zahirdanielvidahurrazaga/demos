import { useEffect, useState } from 'react';
import { ChevronLeft, Wallet, Watch } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { toque } from '../../../arda/app/nativo';
import { hora } from '../../sucursales';
import { Logo, Marca, useAhora } from '../../sitio/piezas';
import { COACHES, EJERCICIOS, TECNICA } from '../datos';
import { Video } from '../Video';
import { APP } from '../cuentasApp';
import { guardaSesion, leiAvisos, marcaGrupo, marcaSerie, pideConsulta, useSeguimiento } from '../almacen';
import { useMembresia } from '../membresia';
import { kgTxt, mideTxt, sesion } from '../cuentas';
import { dice, hoyK, masDias } from '../dia';
import { asistencia } from './asistencia';
import { Hoja, Paginas, Pase } from '../Nativo';
import Mensajes from '../Mensajes';
import { Clases, HoyClase, HoyCoach, SemanaCoach } from './Hoy';
import { Avance, Bascula } from './Avance';
import Comunidad from './Comunidad';
import { Foto, HojaPago, PantallasPerfil, Perfil } from './Perfil';
import Entrena from './Entrena';
import Biblioteca, { Ficha } from './Biblioteca';
import Nutricion from './Nutricion';
import Salud from './Salud';
import Tienda from './Tienda';
import Icono from './Iconos';
import Contraste from './Contraste';
import Billetera from './Billetera';
import { useRutina } from './rutina';
import { RelojDemo } from '../reloj/AppReloj';
import '../app.css'; // antes que cliente.css: esa cara manda sobre la base
import './cliente.css';

// LA APP DEL CLIENTE. La misma en las tres sucursales, con la cara y las pestañas de cada una: Elite gira alrededor de su coach, Santuario de las clases y el reto, Cancún de las clases y el Hyrox.
// Se dibuja a 393 puntos dentro del teléfono y, en un celular de verdad, a pantalla completa. De Studio Alma: pestañas que siguen al dedo, pantallas que entran por la derecha, hojas que suben y el pase que se voltea. De Be Fit: la membresía que se cobra sola.
// En la barra solo va a dónde se va; el pase tiene su propio botón al lado. El perfil no está en la barra: es la última hoja y se abre con la foto de arriba. En Elite, la comunidad se abre desde Hoy.
const TABS = {
  santuario: [['hoy', 'Hoy'], ['clases', 'Clases'], ['avances', 'Avances'], ['comunidad', 'Comunidad']],
  elite: [['hoy', 'Hoy'], ['semana', 'Semana'], ['avances', 'Avances'], ['coach', 'Coach']],
  cancun: [['hoy', 'Hoy'], ['clases', 'Clases'], ['avances', 'Avances'], ['comunidad', 'Comunidad']],
};
const HOJAS = { avisos: 'Avisos', bascula: 'Medirme', tarjeta: 'Forma de pago', pausar: 'Pausar tu membresía', cancelar: 'Cancelar tu membresía', recibo: 'Recibo', consulta: 'Agendar una consulta', invita: 'Invita a alguien' };

function Descanso({ hasta, alAcabar }) {
  const [t, setT] = useState(() => Math.max(0, Math.ceil((hasta - Date.now()) / 1000)));
  useEffect(() => { const i = setInterval(() => { const v = Math.max(0, Math.ceil((hasta - Date.now()) / 1000)); setT(v); if (!v) alAcabar(); }, 250); return () => clearInterval(i); }, [hasta, alAcabar]);
  return <div className="sc-descanso" role="timer"><span>Descansa</span><b>{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</b><button type="button" onClick={alAcabar}>Terminar</button></div>;
}
function Consulta({ yo, coach, alListo }) {
  const s = useSeguimiento(); const mia = s.consultas.find((q) => q.id === yo.id); const dias = [1, 2, 3, 4, 5, 6].map((n) => masDias(hoyK(), n)).filter((k) => ![0, 6].includes(new Date(`${k}T12:00:00`).getDay())).slice(0, 3); const [k, setK] = useState(dias[0]); const [h, setH] = useState(null);
  if (mia) return <div className="cp-hoja"><p><b>{dice(mia.k)}, {hora(mia.h)}.</b> {mia.estado === 'va' ? `${coach} ya la confirmó.` : `${coach} te la confirma por mensaje.`}</p><button type="button" className="sc-boton" onClick={alListo}>Listo</button></div>;
  return <div className="cp-hoja"><p>Quince minutos con {coach} para revisar tu programa, en el gimnasio o por videollamada.</p><div className="cc-ops">{dias.map((d) => <button key={d} type="button" aria-pressed={k === d} onClick={() => setK(d)}>{dice(d, 'corto')}</button>)}</div><div className="cc-ops">{['10:30', '11:00', '11:30', '12:00'].map((x) => <button key={x} type="button" aria-pressed={h === x} onClick={() => setH(x)}>{hora(x)}</button>)}</div><button type="button" className="sc-boton" disabled={!h} onClick={() => { toque(); pideConsulta(yo.id, { k, h }); }}>Agendar</button></div>;
}

// «Llegó del reloj»: baja, se lee y se va
function Llego() {
  const [x, setX] = useState(null); useEffect(() => { let n = 0; const f = (e) => setX({ n: (n += 1), t: e.detail }); window.addEventListener('sn-reloj', f); return () => window.removeEventListener('sn-reloj', f); }, []);
  return x && <p key={x.n} className="sc-llego" role="status"><Watch size={17} />{x.t}</p>;
}
// En el celular, el reloj de ejemplo se ve dentro de la app; en compu va junto al teléfono (PantallaCliente.jsx).
function PantallaReloj({ suc, alCerrar }) {
  return <section className="cr" role="dialog" aria-modal="true" aria-label="App para el reloj"><header><button type="button" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button></header><h1>Tu entrenamiento en el reloj</h1><p>Marca la serie sin sacar el teléfono. Llega sola a tu app{suc === 'elite' ? ' y a tu coach' : ''}.</p><RelojDemo suc={suc} /><footer><b>Vista de ejemplo</b><span>Así se vería la app para el reloj. Todavía no está en ninguna tienda.</span></footer></section>;
}

export default function App({ suc = 'elite', empieza = 'hoy', conReloj = false, alSalir, alSuc }) {
  const s = useSeguimiento(); const t = useAhora(); const yo = APP[suc]; const barra = TABS[suc]; const tabs = [...barra, ...(barra.some(([k]) => k === 'comunidad') ? [] : [['comunidad', 'Comunidad']]), ['perfil', 'Perfil']]; const MI = COACHES.find((c) => c.id === yo.coach); const m = useMembresia(yo.id); const en = (k) => Math.max(0, tabs.findIndex(([x]) => x === (k === 'reto' ? 'comunidad' : k)));
  const [i, setI] = useState(() => en(empieza === 'membresia' ? 'perfil' : empieza)); const [pase, setPase] = useState(empieza === 'pase'); const [hoja, setHoja] = useState(null); const [ultima, setUltima] = useState({}); const [pausa, setPausa] = useState(null); const [vuelve] = useState(() => () => setPausa(null)); const [pant, setPant] = useState(empieza === 'membresia' ? 'membresia' : null); const [planes, setPlanes] = useState(false); const rut = useRutina(suc); const [ent, setEnt] = useState(() => (conReloj ? rut?.ent : null)); const [bill, setBill] = useState(empieza === 'billetera'); const [rel, setRel] = useState(empieza === 'reloj' && !conReloj); const [agua, setAgua] = useState(false); const [bib, setBib] = useState(empieza === 'videos'); const [duda, setDuda] = useState(''); const [come, setCome] = useState(empieza === 'nutricion'); const [sal, setSal] = useState(empieza === 'salud'); const [tie, setTie] = useState(empieza === 'tienda' ? 'lista' : empieza === 'cupones' ? 'cupones' : null); const [ver, setVer] = useState(null);
  const abre = (que, dato = null) => { setUltima({ que, dato }); setHoja(que); }; const cierra = () => setHoja(null); const mio = (x) => x.para === 'todas' || x.para === suc; const avisos = s.avisos.filter(mio); const nuevos = avisos.filter((a) => !s.leidos.includes(a.id)).length; const fechas = s.fechas.filter((f) => mio(f) && f.k >= hoyK()).slice(0, 4);
  const q = ultima.que === 'ej' ? ultima.dato : null; const pregunta = (k) => { setDuda(`Sobre ${EJERCICIOS[k].nombre.toLowerCase()}: `); cierra(); setBib(false); setI(en('coach')); }; const x = suc === 'elite' ? sesion(s, yo.id, t.dia) : null;
  // lo que se entrena: en Elite, la rutina del coach; en las clases, la versión que escogió de cada ejercicio
  const lista = !ent ? [] : ent.lista ? ent.lista.map((e, j) => { const g = s.grupo[yo.id]?.[ent.k]; return { id: e.como, nombre: e.nombre, series: e.series, meta: e.meta, peso: e.versiones[g?.v[j] ?? 1], pesoDice: 'Tu versión', hechas: g?.n[j] || 0, descanso: 60, nota: e.como && TECNICA[e.como]?.[1] }; }) : x?.ejs.map((e, j) => ({ id: e.ej, nombre: EJERCICIOS[e.ej].nombre, series: e.series, meta: mideTxt(e), peso: e.kg ? kgTxt(e) : null, hechas: Math.min(x.h[j]?.n || 0, e.series), descanso: e.descanso, nota: e.nota || TECNICA[e.ej][1], de: e.nota ? MI?.nombre : null })) || [];
  const hojas = {
    hoy: suc === 'elite' ? <HoyCoach yo={yo} s={s} t={t} alSemana={() => setI(1)} alEj={(e) => abre('ej', e)} alPausa={setPausa} alEntrena={() => setEnt({ titulo: x.titulo })} alContraste={() => setAgua(true)} alComida={() => setCome(true)} alSalud={() => setSal(true)} alVideos={() => setBib(true)} alTienda={setTie} alComunidad={() => setI(en('comunidad'))} fechas={fechas} /> : <HoyClase yo={yo} s={s} t={t} alClases={() => setI(1)} alEntrena={(e) => setEnt({ ...e, titulo: e.toca })} alEj={(e) => abre('ej', e)} alSalud={() => setSal(true)} alVideos={() => setBib(true)} alTienda={setTie} />,
    clases: <Clases yo={yo} s={s} t={t} />, semana: <SemanaCoach yo={yo} s={s} dia={t.dia} />, avances: <Avance yo={yo} s={s} dia={t.dia} alPesar={() => abre('bascula')} />, comunidad: <Comunidad yo={yo} s={s} t={t} fechas={fechas} alInvita={() => setTie('cupones')} />,
    coach: MI && <><header className="sc-alto"><h1>{MI.nombre}</h1><p>Tu coach, {MI.dias.toLowerCase()}. Mándale video de tus series para que las corrija.</p></header><Mensajes key={duda} c={yo} s={s} soy="cliente" borrador={duda} /></>,
    perfil: <Perfil yo={yo} dia={t.dia} abre={(k) => (k === 'billetera' ? setBill(true) : k === 'reloj' ? setRel(true) : k === 'videos' ? setBib(true) : k === 'nutricion' ? setCome(true) : k === 'salud' ? setSal(true) : k === 'tienda' ? setTie('lista') : k === 'cupones' ? setTie('cupones') : setPant(k))} alHoja={abre} alSalir={alSalir} alSuc={alSuc} />,
  };
  return (
    <div className="sc" data-suc={suc}>
      <div className="sc-mundo">
        <header className="sc-cab"><Marca de={suc === 'elite' ? 'elite' : 'santuario'} /><b aria-hidden="true">{i > 0 && tabs[i][1]}</b><button type="button" aria-label={nuevos ? `Avisos, ${nuevos} nuevos` : 'Avisos'} onClick={() => { abre('avisos'); setTimeout(leiAvisos, 900); }}><Icono de="aviso" />{nuevos > 0 && <em />}</button><button type="button" className="yo" aria-label="Tu perfil" aria-current={tabs[i][0] === 'perfil'} onClick={() => { toque(); setI(i === tabs.length - 1 ? 0 : tabs.length - 1); }}><Foto yo={yo} chica /></button></header>
        <Paginas i={i} alIr={setI} botones={barra} alPase={() => setPase(true)}>{tabs.map(([k]) => <div key={k} className={`sc-hoja ${k === 'coach' ? 'llena' : k === 'hoy' ? 'hoy' : ''}`}>{hojas[k]}</div>)}</Paginas>
        {pausa && <Descanso key={pausa} hasta={pausa} alAcabar={vuelve} />}
      </div>
      <PantallasPerfil yo={yo} cual={pant} planes={planes} abre={(k) => (k === 'planes' ? setPlanes(true) : setPant(k))} cierra={() => setPant(null)} cierraPlanes={() => setPlanes(false)} alHoja={abre} />
      <Hoja abierta={!!hoja} titulo={q ? q.nombre : HOJAS[ultima.que] || ''} alCerrar={cierra}>
        {ultima.que === 'avisos' ? <>{avisos.map((a) => <article key={a.id} className="sc-nota"><b>{a.titulo}</b><p>{a.texto}</p><time>{a.cuando}</time></article>)}{!avisos.length && <p>No hay avisos.</p>}</>
          : q ? <><Video id={q.id} /><p>{q.linea}</p><Ficha id={q.id} nota={q.nota} quien={MI?.nombre} />{MI && <button type="button" className="sc-boton" onClick={() => pregunta(q.id)}>Preguntarle a {MI.nombre}</button>}</>
            : ultima.que === 'bascula' ? <Bascula id={yo.id} alListo={cierra} /> : ultima.que === 'consulta' ? <Consulta yo={yo} coach={MI?.nombre} alListo={cierra} /> : <HojaPago yo={yo} que={ultima.que} dato={ultima.dato} alListo={cierra} />}
      </Hoja>
      <Pase abierta={pase} alCerrar={() => setPase(false)} frente={<><Logo de={suc === 'elite' ? 'elite' : 'santuario'} /><QRCodeSVG value={`SANTUARIO:${yo.id}`} size={214} bgColor="#f4f4f2" fgColor="#0b0b0c" /><b>{yo.nombre}</b><span>Acércalo al lector de la entrada</span></>} reverso={<><h2>{m.plan}</h2><dl><div><dt>Membresía</dt><dd>{m.corto}</dd></div><div><dt>{m.auto && m.tarjeta ? 'Se renueva' : 'Vence'}</dt><dd>{dice(m.proximo, 'corto')}</dd></div>{MI && <div><dt>Coach</dt><dd>{MI.nombre}</dd></div>}<div><dt>En 4 semanas viniste</dt><dd>{asistencia(yo, s, t.dia).cuatro} días</dd></div><div><dt>Meta</dt><dd>{yo.meta}</dd></div></dl></>}>
        <button type="button" className="sc-boton" onClick={() => { setPase(false); setTimeout(() => setBill(true), 320); }}><Wallet size={19} />{s.billetera[yo.id] ? 'Ver en la billetera' : 'Agregar a la billetera'}</button><p>Toca el pase para ver tu plan. Deslízalo para guardarlo.</p>
      </Pase>
      <AnimatePresence>
        {ent && <M.div key="e" className="sc-encima" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 260, damping: 32 }}><Entrena suc={suc} titulo={ent.titulo} lista={lista} quien={MI?.nombre || 'tu coach'} alCerrar={() => setEnt(null)} alMarcar={(j, n) => (ent.lista ? marcaGrupo(yo.id, ent.k, j, n) : marcaSerie(yo.id, t.dia, j, n))} alGuardar={(r) => { guardaSesion(yo.id, { ...r, titulo: ent.titulo }); setEnt(null); }} /></M.div>}
        {tie && <M.div key="t" className="sc-encima" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }}><Tienda yo={yo} empieza={tie} alCerrar={() => setTie(null)} alPase={() => { setTie(null); setPase(true); }} alVideo={setVer} /></M.div>}
        {ver && <M.div key="w" className="sc-encima" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }}><Biblioteca semana={null} coach={MI?.nombre} abre={ver} alCerrar={() => setVer(null)} /></M.div>}
        {sal && <M.div key="s" className="sc-encima" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }}><Salud yo={yo} coach={MI?.nombre} alCerrar={() => setSal(false)} /></M.div>}
        {come && <M.div key="n" className="sc-encima" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }}><Nutricion yo={yo} coach={MI?.nombre} alCerrar={() => setCome(false)} /></M.div>}
        {bib && <M.div key="v" className="sc-encima" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }}><Biblioteca semana={suc === 'elite' ? s.semanas[yo.id] : null} coach={MI?.nombre} alPreguntar={MI ? pregunta : undefined} alCerrar={() => setBib(false)} /></M.div>}
        {agua && <M.div key="a" className="sc-encima" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}><Contraste alCerrar={() => setAgua(false)} /></M.div>}
        {bill && <M.div key="b" className="sc-encima" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 260, damping: 32 }}><Billetera yo={yo} alCerrar={() => setBill(false)} /></M.div>}
        {rel && <M.div key="r" className="sc-encima" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }}><PantallaReloj suc={suc} alCerrar={() => setRel(false)} /></M.div>}
      </AnimatePresence>
      <Llego />
    </div>
  );
}
