import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, X } from 'lucide-react';
import { SUCURSALES } from '../sucursales';
import { useSeguimiento } from '../app/almacen';
import { dice } from '../app/dia';
import { BOTONES, promosDeHoy } from '../app/promos';
import { limpio } from '../portadas/comun';
import { pideInscripcion } from '../inscripcion/Inscripcion';
import { pideVisita } from './Visita';
import './extras.css';

// EL ANUNCIO DE ENTRADA. Sale una vez por visita al sitio, un momento después de la portada, con las promociones que Dirección tiene prendidas: una a la vez, cada una con su sucursal, su código y su vigencia. En la página de una sucursal solo salen las suyas.
// Se vuelve a abrir desde el menú, en «Promociones». `?ve=promos` lo abre de inmediato; con ?limpio=1 no sale solo.
export const pidePromos = () => window.dispatchEvent(new CustomEvent('sn-promos')); // eslint-disable-line react-refresh/only-export-components
const pide = () => new URLSearchParams(window.location.search).get('ve') === 'promos';

export default function Promos({ en, alEntrar, alTienda }) {
  const s = useSeguimiento(); const caja = useRef(null); const l = promosDeHoy(s, en); const [i, setI] = useState(0); const [copio, setCopio] = useState(''); const n = l.length; const p = l[Math.min(i, n - 1)]; const hay = useRef(n); useEffect(() => { hay.current = s.anuncio ? n : 0; });
  useEffect(() => {
    const abre = () => { setI(0); setCopio(''); if (!caja.current.open) { caja.current.showModal(); caja.current.focus(); } }; window.addEventListener('sn-promos', abre); let visto = false; try { visto = !!sessionStorage.getItem('santuario_promos'); } catch { /* sin permiso para guardar */ }
    const t = (pide() || (!visto && !limpio())) && setTimeout(() => { if (!hay.current || document.querySelector('dialog[open]')) return; try { sessionStorage.setItem('santuario_promos', '1'); } catch { /* sale otra vez */ } abre(); }, pide() ? 300 : 3200);
    return () => { window.removeEventListener('sn-promos', abre); clearTimeout(t); };
  }, []);
  const cierra = () => caja.current.close(); const mueve = (d) => { setI((x) => (x + d + n) % n); setCopio(''); };
  const copia = async () => { try { await navigator.clipboard.writeText(p.codigo); } catch { /* sin permiso: el código se lee en pantalla */ } setCopio(p.codigo); };
  const usa = () => { cierra(); const de = p.de === 'todas' ? en || 'elite' : p.de; const cupon = s.tienda.cupones.find((c) => c.id === p.codigo); if (p.boton === 'visita') pideVisita({ de, codigo: p.codigo, tipo: cupon?.solo || '', fija: p.de !== 'todas' }); else if (p.boton === 'inscripcion') pideInscripcion({ de, codigo: p.codigo, fija: p.de !== 'todas' }); else if (p.boton === 'tienda') alTienda(de); else alEntrar(de); };
  return (
    <dialog ref={caja} tabIndex={-1} className={`sx-promos ${p?.de || ''}`} aria-label="Promociones" onClick={(e) => e.target === caja.current && cierra()}>
      {p ? <div>
        <button type="button" className="sx-x" aria-label="Cerrar" onClick={cierra}><X size={22} /></button>
        <div className="sx-foto" key={`f${p.id}`}><img src={p.foto} alt="" draggable="false" /></div>
        <div className="sx-dice" key={p.id}>
          <p className="sx-donde">{p.de === 'todas' ? 'En las tres sucursales' : p.de === 'cancun' ? 'Santuario Cancún' : SUCURSALES[p.de].nombre}</p><h2>{p.titulo}</h2><p>{p.texto}</p>
          {p.codigo && <button type="button" className="sx-codigo" onClick={copia} aria-label={`Copiar el código ${p.codigo}`}><span>Código</span><b>{p.codigo}</b><i>{copio === p.codigo ? <><Check size={17} strokeWidth={3} />Copiado</> : <><Copy size={17} />Copiar</>}</i></button>}
          <button type="button" className="sx-usa" onClick={usa}>{BOTONES.find(([k]) => k === p.boton)?.[1]}{p.codigo && p.boton !== 'pagina' && p.boton !== 'tienda' ? ' con este código' : ''} <ArrowRight size={19} /></button>
          <small>Vigente hasta el {dice(p.hasta).toLowerCase()}.</small>
        </div>
        {n > 1 && <nav aria-label="Más promociones"><button type="button" aria-label="Promoción anterior" onClick={() => mueve(-1)}><ArrowLeft size={20} /></button><span>{Math.min(i, n - 1) + 1} de {n}</span><button type="button" aria-label="Siguiente promoción" onClick={() => mueve(1)}><ArrowRight size={20} /></button></nav>}
      </div> : <div className="nada"><button type="button" className="sx-x" aria-label="Cerrar" onClick={cierra}><X size={22} /></button><h2>Sin promociones por ahora</h2><p>Cuando haya una promoción vigente, la verás aquí.</p></div>}
    </dialog>
  );
}
