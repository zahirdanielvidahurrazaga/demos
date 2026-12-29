import { useCallback, useEffect, useRef, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { SUCURSALES } from '../sucursales';
import Compara from './Compara';
import Semana from './Semana';
import Seguimiento from './Seguimiento';
import Planes from './Planes';
import Visita from './Visita';
import { Cierre, Lugares } from './Lugares';
import './sitio.css';

// EL SITIO, debajo de la portada. Primero las dos sucursales lado a lado; al escoger una, horarios y planes son de esa y la página toma su color y su letra.
const DONDE = { sucursales: '.st-compara', horarios: '.st-mundo', planes: '.st-planes', coaches: '.st-sigue' };

export default function Sitio() {
  const [de, setDe] = useState('santuario'); const cuerpo = useRef(null); const s = SUCURSALES[de];
  useEffect(() => { const ir = (e) => { const { a, de: cual } = e.detail; if (cual) setDe(cual); requestAnimationFrame(() => document.querySelector(DONDE[a])?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); }; window.addEventListener('sn-ir', ir); return () => window.removeEventListener('sn-ir', ir); }, []);
  const entrar = useCallback((id) => { setDe(id); requestAnimationFrame(() => cuerpo.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); }, []);
  return (
    <main className="st">
      <Compara alEntrar={entrar} />
      <div ref={cuerpo} className={`st-mundo ${de === 'elite' ? 'e' : 's'}`}>
        <div className="st-cual" role="tablist" aria-label="Sucursal">{['santuario', 'elite'].map((id) => <button key={id} type="button" role="tab" aria-selected={de === id} className={id === 'elite' ? 'e' : 's'} onClick={() => setDe(id)}>{SUCURSALES[id].nombre}{de === id && <Motion.i layoutId="st-cual" className="st-tubo" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />}</button>)}</div>
        <Semana s={s} />
        <Planes s={s} />
      </div>
      <Seguimiento />
      <Lugares />
      <Cierre de={de} />
      <Visita />
    </main>
  );
}
