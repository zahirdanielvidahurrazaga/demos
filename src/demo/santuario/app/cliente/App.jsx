import Fijo from '../Fijo';
import { useEffect, useEffectEvent, useState } from 'react';
import { Check, ChevronLeft, Wallet, Watch } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { esCel, toque } from '../../../arda/app/nativo';
import { hora } from '../../sucursales';
import { Logo, Marca, useAhora } from '../../sitio/piezas';
import { COACHES, EJERCICIOS, TECNICA } from '../datos';
import { Video } from '../Video';
import { APP, EN_CLASE } from '../cuentasApp';
import { guardaSesion, leiAvisos, marcaGrupo, marcaSerie, pideConsulta, useSeguimiento } from '../almacen';
import { debe, useMembresia } from '../membresia';
import { esPersonal } from '../miApp';
import { pendiente } from '../registro';
import Historia from '../historia/Historia';
import { deClase, deSesion } from '../historia/fichas';
import { kgTxt, mideTxt, sesion } from '../cuentas';
import { dice, hoyK, masDias } from '../dia';
import { asistencia } from './asistencia';
import { Hoja, Paginas, Pase } from '../Nativo';
import { ConCapas, Encima } from '../Encima';
import { avisaIsla, ponIsla } from '../isla';
import Mensajes from '../Mensajes';
import { Clases, HoyClase, HoyCoach, SemanaCoach } from './Hoy';
import { Avance } from './Avance';
import Bascula from './Bascula';
import { EnTelefono } from './Acceso';
import { AvisoCarta, FirmarCarta, Restringida } from './Restringida';
import Comunidad from './Comunidad';
import { Foto, HojaPago, PantallasPerfil, Perfil } from './Perfil';
import Entrena from './Entrena';
import Biblioteca, { Ficha, UnEjercicio } from './Biblioteca';
import Nutricion from './Nutricion';
import Salud from './Salud';
import Tienda from './Tienda';
import Icono from './Iconos';
import Contraste from './Contraste';
import Arranque from './Arranque';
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
const HOJAS = { avisos: 'Avisos', tarjeta: 'Forma de pago', pausar: 'Pausar tu membresía', cancelar: 'Cancelar tu membresía', recibo: 'Recibo', consulta: 'Agendar una consulta', invita: 'Invita a alguien' };

// El descanso y la sesión que sigue abierta. En el teléfono de muestra van en la isla; en un celular de verdad, en una cápsula sobre la barra.
function Descanso({ hasta, alAcabar, enIsla }) {
  const [t, setT] = useState(() => Math.max(0, Math.ceil((hasta - Date.now()) / 1000)));
  useEffect(() => { const i = setInterval(() => { const v = Math.max(0, Math.ceil((hasta - Date.now()) / 1000)); setT(v); if (!v) { toque(); alAcabar(); } }, 250); return () => clearInterval(i); }, [hasta, alAcabar]);
  return enIsla ? null : <div className="sc-descanso" role="timer"><span>Descansa</span><b><Fijo t={`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`} /></b><button type="button" onClick={alAcabar}>Terminar</button></div>;
}
function Consulta({ yo, coach, alListo }) {
  const s = useSeguimiento(); const mia = s.consultas.find((q) => q.id === yo.id); const dias = [1, 2, 3, 4, 5, 6].map((n) => masDias(hoyK(), n)).filter((k) => ![0, 6].includes(new Date(`${k}T12:00:00`).getDay())).slice(0, 3); const [k, setK] = useState(dias[0]); const [h, setH] = useState(null);
  if (mia) return <div className="cp-hoja"><p><b>{dice(mia.k)}, {hora(mia.h)}</b> {mia.estado === 'va' ? `${coach} ya la confirmó.` : `${coach} te la confirma por mensaje.`}</p><button type="button" className="sc-boton" onClick={alListo}>Listo</button></div>;
  return <div className="cp-hoja"><p>Quince minutos con {coach} para revisar tu programa, en el gimnasio o por videollamada.</p><div className="cc-ops">{dias.map((d) => <button key={d} type="button" aria-pressed={k === d} onClick={() => setK(d)}>{dice(d, 'corto')}</button>)}</div><div className="cc-ops">{['10:30', '11:00', '11:30', '12:00'].map((x) => <button key={x} type="button" aria-pressed={h === x} onClick={() => setH(x)}>{hora(x)}</button>)}</div><button type="button" className="sc-boton" disabled={!h} onClick={() => { toque(); pideConsulta(yo.id, { k, h }); }}>Agendar</button></div>;
}

// Un aviso que baja, se lee y se va: «llegó del reloj» o que algo ya quedó
const avisaApp = (t) => window.dispatchEvent(new CustomEvent('sn-dice', { detail: t }));
function Llego() {
  const [x, setX] = useState(null); useEffect(() => { let n = 0; const f = (e) => setX({ n: (n += 1), t: e.detail, reloj: e.type === 'sn-reloj' }); window.addEventListener('sn-reloj', f); window.addEventListener('sn-dice', f); return () => { window.removeEventListener('sn-reloj', f); window.removeEventListener('sn-dice', f); }; }, []);
  useEffect(() => { if (x && !esCel()) avisaIsla(x.t, { tipo: x.reloj ? 'reloj' : 'bien' }); }, [x]);
  return x && esCel() && <p key={x.n} className="sc-llego" role="status">{x.reloj ? <Watch size={17} /> : <Check size={17} strokeWidth={3} />}{x.t}</p>;
}
// En el celular, el reloj de ejemplo se ve dentro de la app; en compu va junto al teléfono (PantallaCliente.jsx).
function PantallaReloj({ suc, alCerrar }) {
  return <section className="cr" role="dialog" aria-modal="true" aria-label="App para el reloj"><header><button type="button" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button></header><h1>Tu entrenamiento en el reloj</h1><p>Marca la serie sin sacar el teléfono. Llega sola a tu app{suc === 'elite' ? ' y a tu coach' : ''}.</p><RelojDemo suc={suc} /><footer><b>Vista de ejemplo</b><span>Así se vería la app para el reloj. Todavía no está en ninguna tienda.</span></footer></section>;
}

const Abierta = ({ curso, van, total, alSeguir }) => <div className="sc-descanso"><span>{curso.titulo}</span><b>{van} de {total}</b><button type="button" onClick={alSeguir}>Seguir</button></div>;

/** `yo` = de quién es la app (miApp.js). Sin eso, la persona de ejemplo de la sucursal. */
export default function App({ suc = 'elite', yo = APP[suc], empieza = 'hoy', conReloj = false, alSalir, alSuc }) {
  const s = useSeguimiento(); const t = useAhora(); const personal = suc === 'elite' && esPersonal(yo.plan); const barra = TABS[suc === 'elite' && !personal ? 'santuario' : suc]; const tabs = [...barra, ...(barra.some(([k]) => k === 'comunidad') ? [] : [['comunidad', 'Comunidad']]), ['perfil', 'Perfil']]; const MI = COACHES.find((c) => c.id === yo.coach) || (personal ? { id: '', nombre: 'Tu coach', dias: 'Por asignar' } : undefined); const m = useMembresia(yo.id); const en = (k) => Math.max(0, tabs.findIndex(([x]) => x === (k === 'reto' ? 'comunidad' : k)));
  const [i, setI] = useState(() => en(empieza === 'membresia' ? 'perfil' : empieza)); const [pase, setPase] = useState(empieza === 'pase'); const [hoja, setHoja] = useState(null); const [ultima, setUltima] = useState({}); const [pausa, ponPausa] = useState(null); const setPausa = (h) => ponPausa(h && { hasta: h, total: Math.max(1, (h - Date.now()) / 1000) }); const [vuelve] = useState(() => () => ponPausa(null)); const [curso, setCurso] = useState(null); const marco = !esCel(); const [pant, setPant] = useState(empieza === 'membresia' ? 'membresia' : null); const [planes, setPlanes] = useState(false); const rut = useRutina(suc, yo); const [finge, setFinge] = useState(empieza === 'fin'); const [ent, setEnt] = useState(() => (conReloj ? rut?.ent : finge ? rut?.ent || { k: hoyK(), toca: 'Calistenia', titulo: 'Calistenia', lista: EN_CLASE.Calistenia } : null)); const entrena = (e) => { toque(); setFinge(false); setEnt({ ...e, abrio: Date.now(), lleva: curso && curso.titulo === e.titulo ? curso.lleva + Math.round((Date.now() - curso.deja) / 1000) : 0 }); setCurso(null); }; const [bill, setBill] = useState(empieza === 'billetera'); const [rel, setRel] = useState(empieza === 'reloj' && !conReloj); const [agua, setAgua] = useState(false); const [bib, setBib] = useState(empieza === 'videos'); const [duda, setDuda] = useState(''); const [come, setCome] = useState(empieza === 'nutricion'); const [sal, setSal] = useState(empieza === 'salud'); const [tie, setTie] = useState(empieza === 'tienda' ? 'lista' : ['cupones', 'compras'].includes(empieza) ? empieza : null); const [ver, setVer] = useState(null); const [pesa, setPesa] = useState(empieza === 'bascula'); const [his, setHis] = useState(null); const [carta, setCarta] = useState(null);
  // sin pago no hay acceso: la app se limita a pagar, ver lo que debe y el perfil; con la carta pendiente se ve todo, pero el pase todavía no abre
  const traba = pendiente(s, yo.id) || (debe(s, yo.id) ? { que: 'debe' } : null); const cerrada = !!traba && ['pago', 'debe'].includes(traba.que);
  const abre = (que, dato = null) => { setUltima({ que, dato }); setHoja(que); }; const cierra = () => setHoja(null); const mio = (x) => x.para === 'todas' || x.para === suc; const avisos = cerrada && s.soloPagos ? [{ id: `pago-${yo.id}`, titulo: traba.que === 'pago' ? 'Falta tu primer pago' : 'Tienes un pago pendiente', texto: 'Tu acceso se activa en cuanto pagues aquí o en recepción. Mientras, solo recibes avisos de tu pago.', cuando: 'Hoy' }, ...s.avisos.filter((a) => mio(a) && a.fecha)] : s.avisos.filter(mio); const nuevos = avisos.filter((a) => !s.leidos.includes(a.id)).length; const fechas = s.fechas.filter((f) => mio(f) && f.k >= hoyK()).slice(0, 4);
  const q = ultima.que === 'ej' ? ultima.dato : null; const pregunta = (k) => { setDuda(`Sobre ${EJERCICIOS[k].nombre.toLowerCase()}: `); cierra(); setBib(false); setI(en('coach')); }; const x = personal ? sesion(s, yo.id, t.dia) : null; const aviso = traba && !cerrada ? <AvisoCarta traba={traba} alFirmar={() => setCarta(traba.sol)} /> : null; const sesionHecha = (r) => setHis({ d: deSesion(yo, r), h: 'Tu historia de hoy', t: 'Cambia el fondo o usa tu foto.' });
  // lo que se entrena: en Elite, la rutina del coach; en las clases, la versión que escogió de cada ejercicio
  const listaDe = (q) => (!q ? [] : q.lista ? q.lista.map((e, j) => { const g = s.grupo[yo.id]?.[q.k]; return { id: e.como, nombre: e.nombre, series: e.series, meta: e.meta, peso: e.versiones[g?.v[j] ?? 1], pesoDice: 'Tu versión', hechas: g?.n[j] || 0, descanso: 60, nota: e.como && TECNICA[e.como]?.[1] }; }) : x?.ejs.map((e, j) => ({ id: e.ej, nombre: EJERCICIOS[e.ej].nombre, series: e.series, meta: mideTxt(e), peso: e.kg ? kgTxt(e) : null, hechas: Math.min(x.h[j]?.n || 0, e.series), descanso: e.descanso, nota: e.nota || TECNICA[e.ej][1], de: e.nota ? MI?.nombre : null })) || []); const lista = finge ? listaDe(ent).map((e) => ({ ...e, hechas: e.series })) : listaDe(ent);
  const suma = (l) => [l.reduce((n, q) => n + Math.min(q.hechas, q.series), 0), l.reduce((n, q) => n + q.series, 0)]; const [cVan, cTotal] = suma(listaDe(curso)); const dejaEnt = (lleva = (ent?.lleva || 0) + Math.round((Date.now() - (ent?.abrio || Date.now())) / 1000)) => { const [v, n] = suma(lista); if (v && v < n) setCurso({ ...ent, lleva, deja: Date.now() }); setEnt(null); }; const vivo = curso && cVan < cTotal ? curso : null; const descansa = pausa && !cerrada && !ent && !x?.acabo ? pausa : null;
  const sigueSesion = useEffectEvent(() => entrena(curso)); useEffect(() => { ponIsla(!marco ? null : descansa ? { tipo: 'descanso', hasta: descansa.hasta, total: descansa.total, alMas: () => ponPausa((p) => p && { hasta: p.hasta + 15000, total: p.total + 15 }), alFin: vuelve } : vivo ? { tipo: 'sesion', desde: vivo.deja - vivo.lleva * 1000, van: cVan, total: cTotal, alTocar: () => sigueSesion() } : null); }, [marco, descansa, vivo, cVan, cTotal, vuelve]); useEffect(() => () => ponIsla(null), []);
  const hojas = {
    hoy: personal ? <HoyCoach carta={traba?.que} yo={yo} s={s} t={t} MI={MI} aviso={aviso} alHistoria={sesionHecha} alSemana={() => setI(1)} alEj={(e) => abre('ej', e)} alPausa={setPausa} alEntrena={() => entrena({ titulo: x.titulo })} alContraste={() => setAgua(true)} alComida={() => setCome(true)} alSalud={() => setSal(true)} alVideos={() => setBib(true)} alTienda={setTie} alComunidad={() => setI(en('comunidad'))} fechas={fechas} /> : <HoyClase yo={yo} s={s} t={t} aviso={aviso} alHistoria={sesionHecha} alClases={() => setI(1)} alEntrena={(e) => entrena({ ...e, titulo: e.toca })} alEj={(e) => abre('ej', e)} alSalud={() => setSal(true)} alVideos={() => setBib(true)} alTienda={setTie} />,
    clases: <Clases yo={yo} s={s} t={t} alHistoria={(c) => setHis({ d: deClase(yo, c), h: 'Invita a esta clase', t: 'Compártela en tu historia.' })} />, semana: personal && <SemanaCoach yo={yo} s={s} dia={t.dia} MI={MI} alEj={(e) => abre('ej', e)} />, avances: <Avance yo={yo} s={s} dia={t.dia} alPesar={() => setPesa(true)} alHistoria={sesionHecha} />, comunidad: <Comunidad yo={yo} s={s} t={t} fechas={fechas} alInvita={() => setTie('cupones')} />,
    coach: MI && <><header className="sc-alto"><h1>{MI.nombre}</h1><p>{MI.id ? `Tu coach, ${MI.dias.toLowerCase()}. Envíale video de tus series para que las corrija.` : 'El gimnasio te asigna coach y te avisa aquí mismo.'}</p></header><Mensajes key={duda} c={yo} s={s} soy="cliente" borrador={duda} /></>,
    perfil: <Perfil yo={yo} dia={t.dia} abre={(k) => (k === 'billetera' ? setBill(true) : k === 'reloj' ? setRel(true) : k === 'videos' ? setBib(true) : k === 'nutricion' ? setCome(true) : k === 'salud' ? setSal(true) : k === 'tienda' ? setTie('lista') : ['cupones', 'compras'].includes(k) ? setTie(k) : setPant(k))} alHoja={abre} alSalir={alSalir} alSuc={alSuc} />,
  };
  return (
    <div className="sc" data-suc={suc}><ConCapas>
      <div className="sc-mundo">
        <header className="sc-cab"><Marca de={suc === 'elite' ? 'elite' : 'santuario'} /><b aria-hidden="true">{i > 0 && !cerrada && tabs[i][1]}</b><button type="button" aria-label={nuevos ? `Avisos, ${nuevos} nuevos` : 'Avisos'} onClick={() => { abre('avisos'); setTimeout(leiAvisos, 900); }}><Icono de="aviso" />{nuevos > 0 && <em />}</button><button type="button" className="yo" aria-label="Tu perfil" aria-current={!cerrada && tabs[i][0] === 'perfil'} onClick={() => { toque(); if (cerrada) setPant('datos'); else setI(i === tabs.length - 1 ? 0 : tabs.length - 1); }}><Foto yo={yo} chica /></button></header>
        {cerrada ? <div className="sc-hoja ca-hoja hola"><Restringida yo={yo} traba={traba} abre={setPant} alPagar={() => { setI(0); setPant(null); avisaApp('Pago recibido. Tu acceso ya está activo.'); }} /></div> : <Paginas i={i} alIr={setI} botones={barra} alPase={() => setPase(true)} alJalar={() => new Promise((si) => { setTimeout(si, 1150); }).then(() => avisaApp('Todo está al día'))}>{tabs.map(([k]) => <div key={k} className={`sc-hoja ${k === 'coach' ? 'llena' : k === 'hoy' ? 'hoy' : ''}`}>{hojas[k]}</div>)}</Paginas>}
        {descansa ? <Descanso key={descansa.hasta} hasta={descansa.hasta} alAcabar={vuelve} enIsla={marco} /> : vivo && !ent && !marco && !cerrada && <Abierta curso={vivo} van={cVan} total={cTotal} alSeguir={() => entrena(curso)} />}
      </div>
      <PantallasPerfil yo={yo} cual={pant} planes={planes} abre={(k) => (k === 'planes' ? setPlanes(true) : setPant(k))} cierra={() => setPant(null)} cierraPlanes={() => setPlanes(false)} alHoja={abre} />
      <Hoja abierta={!!hoja} titulo={q ? q.nombre : HOJAS[ultima.que] || ''} alCerrar={cierra}>
        {ultima.que === 'avisos' ? <>{avisos.map((a) => <article key={a.id} className="sc-nota"><b>{a.titulo}</b><p>{a.texto}</p><time>{a.cuando}</time></article>)}{!avisos.length && <p>No hay avisos.</p>}</>
          : q ? <><Video id={q.id} /><p>{q.linea}</p><Ficha id={q.id} nota={q.nota} quien={MI?.nombre} />{MI && <button type="button" className="sc-boton" onClick={() => pregunta(q.id)}>Preguntarle a {MI.nombre}</button>}</>
            : ultima.que === 'consulta' ? <Consulta yo={yo} coach={MI?.nombre} alListo={cierra} /> : <HojaPago yo={yo} que={ultima.que} dato={ultima.dato} alListo={cierra} />}
      </Hoja>
      <Pase abierta={pase} alCerrar={() => setPase(false)} frente={<><Logo de={suc === 'elite' ? 'elite' : 'santuario'} /><span className={traba ? 'apagado' : ''}><QRCodeSVG value={`SANTUARIO:${yo.id}`} size={214} bgColor="#f4f4f2" fgColor="#0b0b0c" /></span>{traba ? <div className="sc-pase-no"><b>Todavía no abre la entrada</b><span>{traba.que === 'revision' ? 'Tu carta responsiva está en revisión.' : traba.que === 'firma' ? 'Falta firmar tu carta responsiva.' : 'Falta corregir tu carta responsiva.'}</span></div> : <><b>{yo.nombre}</b><span>Acércalo al lector de la entrada</span></>}</>} reverso={<><h2>{m.plan}</h2><dl><div><dt>Membresía</dt><dd>{m.corto}</dd></div><div><dt>{m.auto && m.tarjeta ? 'Se renueva' : 'Vence'}</dt><dd>{dice(m.proximo, 'corto')}</dd></div>{MI && <div><dt>Coach</dt><dd>{MI.nombre}</dd></div>}<div><dt>En 4 semanas viniste</dt><dd>{asistencia(yo, s, t.dia).cuatro} días</dd></div><div><dt>Meta</dt><dd>{yo.meta}</dd></div></dl></>}>
        <button type="button" className="sc-boton" onClick={() => { setPase(false); setTimeout(() => setBill(true), 320); }}><Wallet size={19} />{s.billetera[yo.id] ? 'Ver en la billetera' : 'Agregar a la billetera'}</button><p>Toca el pase para ver tu plan. Deslízalo para guardarlo.</p>
      </Pase>
      <Encima abierta={!!ent} modo="sube" alCerrar={() => dejaEnt()}>{ent && <Entrena titulo={ent.titulo} lista={lista} lleva={ent.lleva} quien={MI?.nombre || 'tu coach'} alCerrar={dejaEnt} alMarcar={(j, n) => (ent.lista ? marcaGrupo(yo.id, ent.k, j, n) : marcaSerie(yo.id, t.dia, j, n))} alGuardar={(r) => { const q = { ...r, titulo: ent.titulo }; if (finge) lista.forEach((e, j) => (ent.lista ? marcaGrupo(yo.id, ent.k, j, e.series) : marcaSerie(yo.id, t.dia, j, e.series))); guardaSesion(yo.id, q); setEnt(null); sesionHecha({ ...q, k: hoyK() }); }} />}</Encima>
      <Encima abierta={!!his} modo="sube" alCerrar={() => setHis(null)}>{his && <Historia d={his.d} encabezado={his.h} texto={his.t} alCerrar={() => setHis(null)} />}</Encima>
      <Encima abierta={pesa} modo="sube" alCerrar={() => setPesa(false)}><Bascula yo={yo} alCerrar={() => setPesa(false)} alListo={() => { setPesa(false); setI(en('avances')); }} /></Encima>
      <EnTelefono suc={suc} abierta={!!carta} alCerrar={() => setCarta(null)}>{carta && <FirmarCarta sol={carta} alCerrar={() => setCarta(null)} />}</EnTelefono>
      <Encima abierta={!!tie} modo="zoom" alCerrar={() => setTie(null)}>{tie && <Tienda yo={yo} empieza={tie} alCerrar={() => setTie(null)} alPase={() => { setTie(null); setPase(true); }} alVideo={setVer} />}</Encima>
      <Encima abierta={!!ver} modo="lado" alCerrar={() => setVer(null)}>{ver && <UnEjercicio id={ver} coach={MI?.nombre} alCerrar={() => setVer(null)} />}</Encima>
      <Encima abierta={sal} modo="zoom" alCerrar={() => setSal(false)}><Salud yo={yo} coach={MI?.nombre} alCerrar={() => setSal(false)} /></Encima>
      <Encima abierta={come} modo="zoom" alCerrar={() => setCome(false)}><Nutricion yo={yo} coach={MI?.nombre} alCerrar={() => setCome(false)} /></Encima>
      <Encima abierta={bib} modo="zoom" alCerrar={() => setBib(false)}><Biblioteca semana={personal ? s.semanas[yo.id] : null} coach={MI?.nombre} alPreguntar={MI ? pregunta : undefined} alCerrar={() => setBib(false)} /></Encima>
      <Encima abierta={agua} modo="zoom" alCerrar={() => setAgua(false)}><Contraste alCerrar={() => setAgua(false)} /></Encima>
      <Encima abierta={bill} modo="sube" alCerrar={() => setBill(false)}><Billetera yo={yo} alCerrar={() => setBill(false)} /></Encima>
      <Encima abierta={rel} alCerrar={() => setRel(false)}><PantallaReloj suc={suc} alCerrar={() => setRel(false)} /></Encima>
      </ConCapas>
      <Llego />{!conReloj && <Arranque />}
    </div>
  );
}
