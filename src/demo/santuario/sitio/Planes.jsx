import { useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { pesos } from '../sucursales';
import { Incluye } from '../inscripcion/Pasos';
import { pideInscripcion } from '../inscripcion/Inscripcion';
import { pideVisita } from './Visita';
import { Titulo, useAsoma } from './piezas';

// LOS PLANES. Precios de lo que publican en Instagram; hay que confirmarlos con el dueño (ver sucursales.js). Al tocar cualquiera se abre su detalle con todo lo que incluye, lo que no y cómo se paga.
const DICE = {
  santuario: 'El plan se elige según los días que quieres entrenar a la semana y se paga cada mes. Toca un plan para ver todo lo que incluye.',
  elite: 'Hay planes para entrenar en grupo y planes con un coach asignado a ti. Todos se pagan por mes. Toca un plan para ver todo lo que incluye.',
};
const FOTO = { santuario: { def: '/santuario/secciones/fuerza.webp', 'Gimnasio abierto': '/santuario/secciones/abierto.webp', 'visita-abierto': '/santuario/secciones/abierto.webp' }, elite: { def: '/santuario/lugares/elite-v.webp', 'Personalizado Lite': '/santuario/secciones/personal.webp', 'Personalizado Elite': '/santuario/secciones/personal.webp', 'visita-spa': '/santuario/lugares/barril.webp', semana: '/santuario/lugares/agua.webp', kids: '/santuario/secciones/kids.webp', linea: '/santuario/ejercicios/frontAhora.webp' } };
// cada plan es una placa: se inclina hacia el cursor y la luz le corre por encima
const inclina = (e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height; const t = e.currentTarget.style; t.setProperty('--rx', `${((0.5 - y) * 9).toFixed(2)}deg`); t.setProperty('--ry', `${((x - 0.5) * 12).toFixed(2)}deg`); t.setProperty('--lx', `${(x * 100).toFixed(1)}%`); t.setProperty('--ly', `${(y * 100).toFixed(1)}%`); };
const endereza = (e) => ['--rx', '--ry'].forEach((k) => e.currentTarget.style.setProperty(k, '0deg'));

function Detalle({ s, p, alCerrar }) {
  const cargo = p.tipo === 'cargo'; const visita = p.tipo === 'visita'; const inscripcion = s.sueltos.find((x) => x.id === 'inscripcion'); const foto = FOTO[s.id][p.id] || FOTO[s.id][p.nombre] || FOTO[s.id].def; const ya = (fn) => () => { alCerrar(); fn(); };
  const como = visita ? ['Se paga una sola vez, al agendar o al llegar.', 'Eliges el día y la hora, y recibes un código QR para entrar.'] : cargo ? ['Se paga junto con tu primer mes.', 'No se vuelve a cobrar mientras sigas inscrito.'] : ['Se paga cada mes, con tarjeta, Apple Pay o en recepción.', ...(inscripcion ? [`Al ingresar se paga una sola vez la inscripción de ${pesos(inscripcion.precio)}.`] : []), 'Puedes pausarlo, cambiarlo o cancelarlo desde la app.'];
  return (
    <div className="sp-det">
      <div className="sp-det-foto"><img src={foto} alt="" draggable="false" /></div>
      <div className="sp-det-dice"><button type="button" className="pa-x" aria-label="Cerrar" onClick={alCerrar}><X size={22} /></button>
        <h2>{p.nombre}</h2><p className="precio"><strong>{pesos(p.precio)}</strong> {p.tipo && p.nota ? p.nota.toLowerCase() : 'al mes'}</p><p className="pa-sub">{p.dice} {p.para}</p>
        <h3>Qué incluye</h3><Incluye si={p.incluye} no={p.no} /><h3>Cómo se paga</h3><ul className="sp-como">{como.map((x) => <li key={x}>{x}</li>)}</ul>
        <div className="sp-det-pie">{visita ? <button type="button" className="pa-boton" onClick={ya(() => pideVisita({ de: s.id, tipo: p.id, fija: true }))}>Agendar esta visita <ArrowRight size={18} /></button> : <><button type="button" className="pa-boton" onClick={ya(() => pideInscripcion({ de: s.id, plan: cargo ? '' : p.nombre, fija: true }))}>{cargo ? 'Elegir un plan' : 'Inscribirme'} <ArrowRight size={18} /></button>{!p.linea && <button type="button" className="pa-boton claro" onClick={ya(() => pideVisita({ de: s.id, plan: cargo ? '' : p.nombre, fija: true }))}><span>Agendar una visita</span></button>}</>}</div></div>
    </div>
  );
}

export default function Planes({ s }) {
  const [ref, asoma] = useAsoma(); const caja = useRef(null); const [ve, setVe] = useState(null); const abre = (p) => { setVe(p); caja.current.showModal(); };
  return (
    <><section id="planes" ref={ref} className={`st-sec st-planes ${asoma}`} aria-label="Planes y precios">
      <Titulo texto={DICE[s.id]}>Planes y precios</Titulo>
      <ul className={`sp-placas n${s.planes.length}`}>{s.planes.map((p, i) => <li key={p.nombre} style={{ '--i': i }}><button type="button" className={p.fuerte ? 'fuerte' : ''} onPointerMove={inclina} onPointerLeave={endereza} onClick={() => abre(p)}><b>{p.nombre}</b><strong>{pesos(p.precio)}</strong><small>al mes</small><span>{p.dice}</span><em>Ver qué incluye <ArrowRight size={18} /></em></button></li>)}</ul>
      <div className="sp-otros"><div><h3>{s.id === 'elite' ? 'Visitas y otros servicios' : 'Inscripción y visitas'}</h3><p>Toca cualquiera para ver qué incluye y cómo se paga.</p></div><ul>{s.sueltos.map((p) => <li key={p.id}><button type="button" onClick={() => abre(p)}><b>{p.nombre}</b><span>{p.nota}</span><strong>{pesos(p.precio)}</strong><ArrowRight size={20} /></button></li>)}</ul></div>
    </section>
      <dialog ref={caja} className={`pa-ventana sp-ventana ${s.id === 'elite' ? 'e' : 's'}`} aria-label={ve?.nombre || 'Plan'} onClose={() => setVe(null)} onClick={(e) => e.target === caja.current && caja.current.close()}>{ve && <Detalle s={s} p={ve} alCerrar={() => caja.current.close()} />}</dialog></>
  );
}
