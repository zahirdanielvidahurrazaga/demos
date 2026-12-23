import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { EXPERIENCIAS, fechaLarga, horario } from '../datos';
import { Cuadro, Obra } from '../piezas';
import './regalo.css';

// ─────────────────────────────────────────────────────────────────────────────
// ENVOLVER LA INVITACIÓN (22-dic-2026) — como mandar un regalo por Uber Eats:
// para quién, un mensaje, y se ve en vivo cómo le va a llegar. El paquete es una
// foto (`invitacion/envuelto.webp`) con la etiqueta en blanco; el texto se
// escribe encima. «Ver cómo lo recibe» abre el papel y aparece el cuadro.
// ─────────────────────────────────────────────────────────────────────────────
const TOPE = 90;

export default function Regalo({ r, noche, alCerrar }) {
  const cuando = fechaLarga(noche.fecha);
  const IDEAS = {
    conmigo: [`Ya tenemos plan: ${cuando}.`, 'Aparta la noche. Yo te llevo.', 'Vamos a pintar juntos.'],
    regalo: ['Esta noche es tuya. Disfrútala.', 'Feliz cumpleaños.', 'Gracias por todo.'],
  };
  const [modo, setModo] = useState(r.personas > 1 ? 'conmigo' : 'regalo');
  const [para, setPara] = useState('');
  const [mensaje, setMensaje] = useState(IDEAS[modo][0]);
  const [abierto, setAbierto] = useState(false);
  const de = r.nombre.split(' ')[0];
  useEffect(() => {
    const f = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); alCerrar(); } };
    window.addEventListener('keydown', f, true);
    return () => window.removeEventListener('keydown', f, true);
  }, [alCerrar]);
  // si no ha escrito algo suyo, al cambiar de modo cambia el mensaje sugerido
  const cambiarModo = (m) => { if (IDEAS[modo].includes(mensaje) || !mensaje.trim()) setMensaje(IDEAS[m][0]); setModo(m); };
  const link = `casaarda.mx/i/${r.codigo.slice(5).toLowerCase()}`;
  const texto = encodeURIComponent(`${para.trim() ? `${para.trim()}, ` : ''}${de} te mandó algo de Casa Arda.${mensaje.trim() ? `\n\n«${mensaje.trim()}»` : ''}\n\nÁbrelo aquí: ${link}`);
  return createPortal(
    <div className="iv rg" role="dialog" aria-modal="true" aria-label="Envolver la invitación">
      <button type="button" className="rg-cerrar" onClick={alCerrar} aria-label="Cerrar">✕</button>
      <div className="rg-mesa">
        <button type="button" className={`rg-paquete ${abierto ? 'abierto' : ''}`} onClick={() => setAbierto(!abierto)} aria-label={abierto ? 'Volver a envolver' : 'Abrir el regalo'}>
          <Cuadro tipo={noche.tipo}><Obra obra={noche.obra} grande /></Cuadro>
          <span className="papel izq" /><span className="papel der" />
          <span className="etiqueta"><b>{para.trim() ? `Para ${para.trim()}` : 'Para ti'}</b><span>{mensaje}</span><small>De {de}</small></span>
        </button>
        <p className="rg-pie">{abierto ? `${EXPERIENCIAS[noche.tipo].nombre}, ${cuando}, ${horario(EXPERIENCIAS[noche.tipo])}` : 'Así le llega. Tócalo para abrirlo.'}</p>
      </div>
      <form className="rg-forma" onSubmit={(ev) => ev.preventDefault()}>
        <h2>{modo === 'regalo' ? 'Regala esta noche' : 'Invita a quien viene contigo'}</h2>
        <div className="rg-modo" role="radiogroup" aria-label="Cómo la mandas">
          {[['conmigo', 'Viene conmigo'], ['regalo', 'Es un regalo']].map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={modo === k} className={modo === k ? 'on' : ''} onClick={() => cambiarModo(k)}>{t}</button>)}
        </div>
        <label><span>¿Para quién?</span><input value={para} maxLength={18} onChange={(ev) => { setPara(ev.target.value); setAbierto(false); }} placeholder="Su nombre" autoComplete="off" /></label>
        <label><span>Tu mensaje <small>{mensaje.length}/{TOPE}</small></span><textarea rows={2} value={mensaje} maxLength={TOPE} onChange={(ev) => { setMensaje(ev.target.value); setAbierto(false); }} /></label>
        <div className="rg-ideas">{IDEAS[modo].map((t) => <button key={t} type="button" className={t === mensaje ? 'on' : ''} onClick={() => { setMensaje(t); setAbierto(false); }}>{t}</button>)}</div>
        <div className="rg-acc">
          <a className="iv-boton" href={`https://wa.me/?text=${texto}`} target="_blank" rel="noreferrer">Mandar por WhatsApp</a>
          <button type="button" className="iv-boton claro" onClick={(ev) => { ev.currentTarget.closest('.rg').scrollTo({ top: 0, behavior: 'smooth' }); setAbierto(!abierto); }}>{abierto ? 'Volver a envolver' : 'Ver cómo lo recibe'}</button>
        </div>
        <p className="rg-nota">No se ve cuánto pagaste. La dirección aparece hasta que lo abre.</p>
      </form>
    </div>,
    document.body,
  );
}
