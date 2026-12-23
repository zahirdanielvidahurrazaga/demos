import { Suspense, lazy, useEffect, useState } from 'react';
import Taquilla from './Taquilla';
import { Cambiador, Entrada } from './comun';
import { EntradaLlama } from './Entradas';
import { useGrande } from './textos';
import { apagar, lejos } from './sonido';
import './versiones.css';

// ─────────────────────────────────────────────────────────────────────────────
// CINCO VERSIONES PARA COMPARAR (18-dic-2026). Zahir pasó 4 referencias
// (Cartier Watches & Wonders, Oryzo, Sleep Well Creatives, Ivress) y pidió
// varias versiones de lo que podría ser Arda para escoger. No son completas:
// cada una trae lo necesario para ver cómo se sentiría todo el sitio.
//   ?sitio=a  La noche en 7 capítulos (Ivress: cuento de cine, siluetas, una luz)
//   ?sitio=b  El lienzo (Oryzo: un objeto protagonista que se transforma)
//   ?sitio=c  El pabellón (Cartier: una sala por experiencia, «Explorar»)
//   ?sitio=d  Caer en la noche (Sleep Well: túnel a dos tintas)
//   ?sitio=e  La mezcla (una sección de cada una)
// ─────────────────────────────────────────────────────────────────────────────

const PAGINAS = {
  a: lazy(() => import('./VersionA')),
  b: lazy(() => import('./VersionB')),
  c: lazy(() => import('./VersionC')),
  d: lazy(() => import('./VersionD')),
  e: lazy(() => import('./VersionE')),
};
const ENTRADAS = {
  a: { estilo: 'oscura', titulo: 'Esta es una noche en siete capítulos.', boton: 'Clic para empezar' },
  b: { estilo: 'calida', titulo: 'Un lienzo. Una noche.', boton: 'Entrar' },
  c: { estilo: 'pabellon', titulo: 'Casa Arda · Arte en Puebla', boton: 'Entrar', carga: true },
  d: { estilo: 'duo', titulo: 'Cierra los ojos un segundo.', boton: 'Entrar' },
  e: { estilo: 'oscura', titulo: 'Casa Arda', boton: 'Entrar' },
};

export default function Versiones({ version, comparar, alInvitacion, alCuenta }) {
  const Pagina = PAGINAS[version] || PAGINAS.a;
  const [dentro, setDentro] = useState(() => new URLSearchParams(window.location.search).has('directo'));
  const [reserva, setReserva] = useState(null);
  const { grande } = useGrande();
  useEffect(() => { // en pantalla completa se esconden la barra de KaiZen y la guía (clase `av-grande`), también en la entrada
    if (!grande) return undefined;
    const raiz = document.documentElement; raiz.classList.add('av-grande');
    return () => raiz.classList.remove('av-grande');
  }, [grande]);
  useEffect(() => { lejos('taquilla', !!reserva); return () => lejos('taquilla', false); }, [reserva]); // reservando, la música se oye de lejos
  useEffect(() => apagar, []); // al salir del sitio (app, invitación, anfitrión…) se calla
  const reservar = (id, eleccion) => setReserva({ noche: id || null, ...eleccion }); // eleccion = { paquete, personas } del cuadro abierto
  return (
    <div className="av-raiz">
      <Suspense fallback={<div className="av-cargando" />}>
        <Pagina alReservar={reservar} alCuenta={alCuenta} />
      </Suspense>
      {!dentro && (version === 'c'
        ? <EntradaLlama alEntrar={() => setDentro(true)} />
        : <Entrada {...(ENTRADAS[version] || ENTRADAS.a)} alEntrar={() => setDentro(true)} />)}
      {comparar && <Cambiador actual={version} />}
      {reserva && <Taquilla nocheInicial={reserva.noche} paqueteInicial={reserva.paquete} personasIniciales={reserva.personas} alCerrar={() => setReserva(null)} alListo={() => { setReserva(null); alInvitacion?.(); }} alFamilia={alCuenta ? () => { setReserva(null); alCuenta(); } : null} />}
    </div>
  );
}
