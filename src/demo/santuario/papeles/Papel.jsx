import { useEffect, useRef, useState } from 'react';
import { Check, Download, ExternalLink, Mail, MessageCircle, X } from 'lucide-react';
import { LogoBarra } from '../sitio/piezas';
import { abrePdf, bajaPdf } from './pdf';
import './papel.css';

// UN PAPEL en pantalla: la misma hoja que se descarga en PDF. `VerPapel` lo abre en una ventana, con descargar, abrir y mandarlo por correo o por WhatsApp (de prueba: no se manda nada).
export const Trazos = ({ firma }) => <svg viewBox={`0 0 ${firma.w} ${firma.h}`} className="pp-trazos" role="img" aria-label="Firma">{firma.trazos.map((t, i) => <polyline key={i} points={t.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')} />)}</svg>;
export default function Papel({ doc }) {
  return (
    <article className="pp" aria-label={doc.titulo}>
      <div className="pp-logo"><LogoBarra de={doc.de} /></div>
      {doc.renglones.map((r, i) => (
        r.h ? <h3 key={i}>{r.h}</h3> : r.s ? <h4 key={i}>{r.s}</h4> : r.p ? <p key={i}>{r.p}</p> : r.chico ? <small key={i}>{r.chico}</small>
          : r.filas ? <dl key={i}>{r.filas.map(([a, b], j) => <div key={j}><dt>{a}</dt><dd>{b}</dd></div>)}{r.total && <div className="total"><dt>{r.total[0]}</dt><dd>{r.total[1]}</dd></div>}</dl>
            : r.firma ? <div key={i} className="pp-firma">{r.firma.trazos.length > 0 && <Trazos firma={r.firma} />}<b>{r.pie[0]}</b><span>{r.pie[1]}</span></div>
              : r.sello ? <p key={i} className="pp-sello"><Check size={16} strokeWidth={3} />{r.sello}</p> : null
      ))}
    </article>
  );
}
export function VerPapel({ doc, alCerrar, correo, cel, alMandar, children }) {
  const caja = useRef(null); const [fue, setFue] = useState(''); useEffect(() => { caja.current.showModal(); }, []);
  const manda = (por) => { setFue(por); alMandar?.(por); };
  return (
    <dialog ref={caja} className="pp-ventana" aria-label={doc.titulo} onClose={alCerrar} onClick={(e) => e.target === caja.current && caja.current.close()}>
      <div><button type="button" className="pp-x" aria-label="Cerrar" onClick={() => caja.current.close()}><X size={20} /></button><div className="pp-hoja"><Papel doc={doc} /></div>
        <footer>{children}<div><button type="button" onClick={() => bajaPdf(doc)}><Download size={18} />Descargar PDF</button><button type="button" className="claro" onClick={() => abrePdf(doc)}><ExternalLink size={18} />Abrir en otra pestaña</button>{correo && <button type="button" className="claro" onClick={() => manda('correo')}><Mail size={18} />Enviar por correo</button>}{cel && <button type="button" className="claro" onClick={() => manda('WhatsApp')}><MessageCircle size={18} />Enviar por WhatsApp</button>}</div>{fue && <p role="status"><Check size={17} strokeWidth={3} />{fue === 'correo' ? `Enviado a ${correo}.` : `Enviado por WhatsApp al ${cel}.`} Es una prueba: no sale ningún mensaje.</p>}</footer></div>
    </dialog>
  );
}
