/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { DIAS, ORDEN, SUCURSALES, hora } from '../sucursales';
import { useCierres } from './cierres';
import { clasesDe, enMin, useAhora } from './piezas';

// AGENDA TU VISITA. Desde el inicio se escoge sucursal, día y clase, y se deja nombre y WhatsApp; desde la página de una sucursal ya va a esa (`fija`). Es demo: no se manda nada, se guarda en este navegador para que la vea Recepción.
// Cancún no publica horarios, así que ahí solo se escoge el día.
export const pideVisita = (detalle = {}) => window.dispatchEvent(new CustomEvent('sn-visita', { detail: detalle }));

export default function Visita() {
  const caja = useRef(null); const t = useAhora(); const [de, setDe] = useState('elite'); const [plan, setPlan] = useState(''); const [fija, setFija] = useState(false); const [dia, setDia] = useState(null); const [clase, setClase] = useState(''); const [nombre, setNombre] = useState(''); const [cel, setCel] = useState(''); const [lista, setLista] = useState(null); const [falta, setFalta] = useState('');
  useEffect(() => { const abre = (e) => { const x = e.detail || {}; if (x.de) setDe(x.de); setPlan(x.plan || ''); setFija(!!x.fija); setLista(null); setFalta(''); setClase(''); caja.current.showModal(); }; window.addEventListener('sn-visita', abre); return () => window.removeEventListener('sn-visita', abre); }, []);
  const s = SUCURSALES[de]; const cerrado = useCierres(de);
  const dias = Array.from({ length: 8 }, (_, d) => { const k = (t.dia + d) % 7; const c = s.clases ? clasesDe(s, k).filter(([a]) => d > 0 || enMin(a) > t.min + 30) : k < 6 ? [['', '']] : []; return { d, k, c, nombre: d === 0 ? 'Hoy' : d === 1 ? 'Mañana' : DIAS[k] }; }).filter((x) => x.c.length && !cerrado(x.d)).slice(0, 7);
  const cual = dias.find((x) => x.d === dia) || dias[0];
  const manda = (e) => {
    e.preventDefault(); const num = cel.replace(/\D/g, '');
    if (s.clases && !clase) { setFalta('Escoge a qué clase vienes.'); return; } if (!nombre.trim()) { setFalta('Escribe tu nombre.'); return; } if (num.length !== 10) { setFalta('Tu WhatsApp lleva 10 números.'); return; }
    const v = { de, plan, dia: cual.nombre, hora: clase, nombre: nombre.trim(), cel: num, cuando: new Date().toISOString() }; try { localStorage.setItem('santuario_visitas', JSON.stringify([v, ...JSON.parse(localStorage.getItem('santuario_visitas') || '[]')].slice(0, 20))); } catch { /* sin permiso para guardar: la visita se enseña igual */ }
    setLista(v); setFalta('');
  };
  const cierra = () => caja.current.close();
  return (
    <dialog ref={caja} className={`st-visita ${de === 'elite' ? 'e' : 's'}`} aria-label="Agenda tu visita" onClick={(e) => e.target === caja.current && cierra()}>
      <div>
        <button type="button" className="st-cerrar" aria-label="Cerrar" onClick={cierra}><X size={22} /></button>
        {lista ? (
          <div className="st-listo"><i className="st-tubo" /><h2>Te esperamos, {lista.nombre.split(' ')[0]}.</h2><p>{lista.dia}{lista.hora ? ` a las ${hora(lista.hora)}` : ''} en {s.id === 'cancun' ? 'Santuario Cancún' : s.nombre}.<br />{s.direccion}</p><p>Trae ropa cómoda, tenis, toalla y agua. Llega diez minutos antes.</p><button type="button" className="st-boton" onClick={cierra}>Listo</button></div>
        ) : (
          <form onSubmit={manda} noValidate>
            <h2>{fija ? `Agenda tu visita a ${s.nombre}` : 'Agenda tu visita'}</h2><p className="st-plan">Te recibe un coach, conoces el lugar y entrenas una clase.</p>{plan && <p className="st-plan">Te interesa: {plan}</p>}
            {!fija && <fieldset><legend>Sucursal</legend><div className="st-ops tres">{ORDEN.map((k) => SUCURSALES[k]).map((x) => <button key={x.id} type="button" aria-pressed={x.id === de} onClick={() => { setDe(x.id); setClase(''); }}>{x.nombre}</button>)}</div></fieldset>}
            <fieldset><legend>Día</legend><div className="st-ops fila">{dias.map((x) => <button key={x.d} type="button" aria-pressed={x.d === cual.d} onClick={() => { setDia(x.d); setClase(''); }}>{x.nombre}</button>)}</div></fieldset>
            {s.clases && <fieldset><legend>Hora de la clase</legend><div className="st-ops horas">{cual.c.map(([a]) => <button key={a} type="button" aria-pressed={a === clase} onClick={() => setClase(a)}>{hora(a)}</button>)}</div></fieldset>}
            <div className="st-datos"><label>Tu nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" /></label><label>WhatsApp<input value={cel} onChange={(e) => setCel(e.target.value)} inputMode="tel" autoComplete="tel-national" placeholder="10 números" /></label></div>
            <p className="st-falta" role="alert">{falta}</p>
            <button type="submit" className="st-boton">Apartar mi visita</button>
          </form>
        )}
      </div>
    </dialog>
  );
}
