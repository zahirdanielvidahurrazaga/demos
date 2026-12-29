import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Landmark } from 'lucide-react';
import BarraDemo from '../kaizen/BarraDemo';
import { cargarLetra } from './letra';
import Sitio from './sitio/Sitio';
import './santuario.css';

// ─────────────────────────────────────────────────────────────────────────────
// SANTUARIO (prospecto real, calistenia, Puebla) — /gimnasio/santuario
//
// Sin base de datos. Dos sucursales con dos pieles (Santuario y Elite), Cancún y una en obra. Primera vista: solo el sitio.
// Datos en `sucursales.js`; la entrada con la línea de luz, en `sitio/Nave.jsx`; los renders, en `scripts/santuario/`.
// ─────────────────────────────────────────────────────────────────────────────
const ROLES = [{ id: 'sitio', etiqueta: 'Sitio', Icon: Landmark }];

export default function SantuarioDemo() {
  const barra = useRef(null); const [alto, setAlto] = useState(76);
  useState(cargarLetra);
  useLayoutEffect(() => { const ro = new ResizeObserver(() => setAlto(barra.current?.offsetHeight || 76)); ro.observe(barra.current); return () => ro.disconnect(); }, []);
  useEffect(() => { const t = document.title; const f = document.body.style.background; document.title = 'Santuario · Demo'; document.body.style.background = '#0b0a0b'; return () => { document.title = t; document.body.style.background = f; }; }, []);
  return (
    <div className="sn-marco" style={{ '--sn-barra': `${alto}px` }}>
      <div ref={barra} className="sn-barra"><BarraDemo roles={ROLES} rol="sitio" alCambiar={() => {}} aviso="Demo · precios y horarios por confirmar" /></div>
      <Sitio />
    </div>
  );
}
