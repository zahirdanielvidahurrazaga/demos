import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { cargarLetras, Elige, limpio } from './portadas/comun';
import Video from './portadas/Video';
import Letra from './portadas/Letra';
import Puertas from './portadas/Puertas';
import './santuario.css';

// ─────────────────────────────────────────────────────────────────────────────
// SANTUARIO (prospecto real, calistenia, Puebla) — /gimnasio/santuario
//
// Sin base de datos. Por ahora son TRES PORTADAS PARA ESCOGER (28-dic-2026), cada una con su dirección:
//   ?portada=video    el video avanza conforme bajas
//   ?portada=letra    la I es una persona: da la vuelta a la barra y te lleva de Santuario a Elite
//   ?portada=puertas  dos puertas; cada sucursal tiene su propia portada
// La que gane se queda y las otras se borran. Los datos de las sucursales están en `sucursales.js`.
// ─────────────────────────────────────────────────────────────────────────────
const PORTADAS = [{ id: 'video', nombre: 'Video', Vista: Video, fondo: '#0b0b0c' }, { id: 'letra', nombre: 'Letra', Vista: Letra, fondo: '#b9161a' }, { id: 'puertas', nombre: 'Puertas', Vista: Puertas, fondo: '#d8d2c6' }];

export default function SantuarioDemo() {
  const [params, setParams] = useSearchParams();
  const actual = PORTADAS.find((x) => x.id === params.get('portada')) || PORTADAS[0];
  useState(cargarLetras);
  useEffect(() => {
    const t = document.title; const f = document.body.style.background;
    document.title = 'Santuario · Demo'; document.body.style.background = actual.fondo; if (limpio()) document.documentElement.style.scrollbarWidth = 'none'; window.scrollTo(0, 0);
    return () => { document.title = t; document.body.style.background = f; };
  }, [actual]);
  return (
    <div className={`sn ${limpio() ? 'limpio' : ''}`}>
      <actual.Vista key={actual.id} />
      {!limpio() && <Elige opciones={PORTADAS} actual={actual.id} alEscoger={(id) => setParams({ portada: id }, { replace: true })} />}
    </div>
  );
}
