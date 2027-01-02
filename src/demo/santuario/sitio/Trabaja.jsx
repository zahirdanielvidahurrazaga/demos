import { useRef, useState } from 'react';
import { ArrowRight, Check, Paperclip, X } from 'lucide-react';
import { ORDEN, SUCURSALES } from '../sucursales';
import { useSeguimiento } from '../app/almacen';
import { postula } from '../app/vacantes';
import { bienCorreo } from '../app/sesion';
import { Campo, Ejemplo, Ops } from '../inscripcion/Pasos';
import { Titulo, useAsoma } from './piezas';
import './extras.css';

// TRABAJA CON NOSOTROS. Las vacantes que Dirección tiene abiertas y un formulario corto; lo que se manda llega a Dirección, en Equipo. De prueba: el archivo no sale de este equipo, solo se guarda su nombre.
const V = { nombre: '', correo: '', cel: '', anios: '', certificaciones: '', mensaje: '', archivo: '' }; const ANIOS = ['Menos de 1 año', '1 a 2 años', '3 a 5 años', 'Más de 5 años'];
const donde = (k) => (k === 'todas' ? 'Cualquier sucursal' : k === 'cancun' ? 'Cancún' : `${SUCURSALES[k].nombre}, Puebla`);

function Solicitud({ vac, alCerrar }) {
  const [v, setV] = useState(V); const [de, setDe] = useState(vac?.de || ''); const [mal, setMal] = useState({}); const [lista, setLista] = useState(false); const pon = (k) => (e) => { setV({ ...v, [k]: k === 'cel' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value }); setMal({ ...mal, [k]: '' }); };
  const manda = (e) => { e.preventDefault(); const m = {}; if (v.nombre.trim().split(/\s+/).length < 2) m.nombre = 'Escribe tu nombre y tu apellido.'; if (!bienCorreo(v.correo)) m.correo = 'Escribe tu correo completo.'; if (v.cel.length !== 10) m.cel = 'El número lleva 10 dígitos.'; if (!v.anios) m.anios = 'Elige tu experiencia.'; if (!de) m.de = 'Elige una sucursal.'; setMal(m); if (Object.keys(m).length) return; postula({ ...v, nombre: v.nombre.trim(), vacante: vac?.id || '', puesto: vac?.puesto || 'Solicitud abierta', de }); setLista(true); };
  if (lista) return <div className="sx-forma listo"><i><Check size={34} strokeWidth={3} /></i><h2>Recibimos tu solicitud</h2><p className="pa-sub">Gracias, {v.nombre.trim().split(' ')[0]}. El equipo la revisa y te escribe a {v.correo} o por WhatsApp si tu perfil coincide con la vacante.</p><button type="button" className="pa-boton" onClick={alCerrar}>Listo</button></div>;
  return (
    <form className="sx-forma" onSubmit={manda} noValidate><button type="button" className="pa-x" aria-label="Cerrar" onClick={alCerrar}><X size={22} /></button>
      <h2>{vac ? `${vac.puesto} en ${donde(vac.de)}` : 'Envía tu solicitud'}</h2><p className="pa-sub">{vac ? `${vac.jornada}. ${vac.dice}` : 'Si no ves una vacante para ti, cuéntanos qué sabes hacer y te buscamos cuando se abra una.'}</p>{vac && <><h3>Qué buscamos</h3><ul className="sp-como">{vac.pide.map((x) => <li key={x}>{x}</li>)}</ul></>}
      {!vac && <><Ops titulo="¿En qué sucursal te interesa?" l={ORDEN.map((k) => [k, SUCURSALES[k].nombre])} v={de} pon={(k) => { setDe(k); setMal({ ...mal, de: '' }); }} />{mal.de && <p className="pa-mal">{mal.de}</p>}</>}
      <div className="pa-campos una"><Campo t="Nombre completo" value={v.nombre} onChange={pon('nombre')} mal={mal.nombre} /><Campo t="Correo" de="email" inputMode="email" value={v.correo} onChange={pon('correo')} mal={mal.correo} /><Campo t="WhatsApp" inputMode="tel" value={v.cel} onChange={pon('cel')} mal={mal.cel} /></div>
      <Ops titulo="Experiencia en el puesto" l={ANIOS.map((a) => [a, a])} v={v.anios} pon={(anios) => { setV({ ...v, anios }); setMal({ ...mal, anios: '' }); }} />{mal.anios && <p className="pa-mal">{mal.anios}</p>}
      <div className="pa-campos una"><Campo t="Certificaciones, si tienes" value={v.certificaciones} onChange={pon('certificaciones')} /><Campo t="¿Por qué te interesa?"><textarea value={v.mensaje} onChange={pon('mensaje')} /></Campo></div>
      <label className="sx-archivo"><Paperclip size={19} /><span>{v.archivo || 'Adjuntar tu currículum en PDF'}</span><input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setV({ ...v, archivo: e.target.files[0]?.name || '' })} /></label>
      <Ejemplo hacer={() => { setV({ nombre: 'Rodrigo Salas', correo: 'rodrigo@ejemplo.mx', cel: '2220000170', anios: '3 a 5 años', certificaciones: 'Entrenador de calistenia, primeros auxilios', mensaje: 'Quiero crecer con un equipo que cuida la técnica.', archivo: 'rodrigo-salas-cv.pdf' }); if (!de) setDe('elite'); setMal({}); }} />
      <button type="submit" className="pa-boton ancho">Enviar solicitud</button><small className="pa-stripe">De prueba: la solicitud solo llega a la pantalla de Dirección de esta demo.</small></form>
  );
}
export default function Trabaja({ en }) {
  const s = useSeguimiento(); const [ref, asoma] = useAsoma(); const caja = useRef(null); const [va, setVa] = useState(null); const l = s.vacantes.filter((v) => v.activa && (!en || v.de === en)); const abre = (v) => { setVa((x) => ({ v, n: (x?.n || 0) + 1 })); caja.current.showModal(); };
  return (
    <><section id="trabaja" ref={ref} className={`st-sec sx-trabaja ${asoma}`} aria-label="Trabaja con nosotros">
      <Titulo texto="Buscamos personas que cuiden la técnica, el trato y el lugar. Revisa las vacantes abiertas o envíanos tu solicitud.">Trabaja con nosotros</Titulo>
      <ul>{l.map((v) => <li key={v.id}><button type="button" onClick={() => abre(v)}><b>{v.puesto}</b><span>{donde(v.de)}<br />{v.jornada}</span><em>Ver y postularme <ArrowRight size={18} /></em></button></li>)}<li className="otra"><button type="button" onClick={() => abre(null)}><b>{l.length ? 'Otra área' : 'Solicitud abierta'}</b><span>Cuéntanos qué sabes hacer. Te buscamos cuando se abra una vacante.</span><em>Enviar solicitud <ArrowRight size={18} /></em></button></li></ul>
    </section>
      <dialog ref={caja} className={`pa-ventana sx-postula ${en === 'elite' ? 'e' : en === 'cancun' ? 'c' : 's'}`} aria-label="Trabaja con nosotros" onClick={(e) => e.target === caja.current && caja.current.close()}>{va && <Solicitud key={va.n} vac={va.v} alCerrar={() => caja.current.close()} />}</dialog></>
  );
}
