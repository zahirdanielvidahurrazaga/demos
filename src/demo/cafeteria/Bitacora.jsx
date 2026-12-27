import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowLeftRight, Ban, BadgeCheck, CalendarClock, ClipboardCheck, ClipboardList, Clock, Droplet, PackageCheck, PackageX, Receipt, Tag } from 'lucide-react';
import { DIA, dinero, horaDe, inicioDia, nombreCorto, sucursalDe } from './datos';
import { quienDe } from './operacion';
import { Panel, Vacio } from './MarcoStaff';
import './piezas.css';

// BITÁCORA: todo lo que se movió, por día y con hora. Lo que hay que mirar (faltantes,
// cancelaciones, fondos que no cuadraron) va en naranja.
const TIPOS = {
  corte: { nombre: 'Cortes', Icon: Receipt },
  cancelacion: { nombre: 'Cancelaciones', Icon: Ban, ojo: true },
  fondo: { nombre: 'Fondos', Icon: AlertTriangle, ojo: true },
  retardo: { nombre: 'Retardos', Icon: Clock },
  merma: { nombre: 'Mermas', Icon: Droplet },
  precio: { nombre: 'Precios', Icon: Tag },
  limpieza: { nombre: 'Limpieza', Icon: ClipboardCheck },
  traspaso: { nombre: 'Envíos', Icon: ArrowLeftRight },
  autorizacion: { nombre: 'Autorizaciones', Icon: BadgeCheck },
  compra: { nombre: 'Compras', Icon: PackageCheck },
  conteo: { nombre: 'Conteos', Icon: ClipboardList },
  agotado: { nombre: 'Agotados', Icon: PackageX },
  incidencia: { nombre: 'Incidencias', Icon: AlertTriangle },
  turno: { nombre: 'Turnos', Icon: CalendarClock },
};
const Mayus = (s) => s.replace(/^./, (c) => c.toUpperCase());

export default function Bitacora({ e, suc }) {
  const [filtro, setFiltro] = useState('todo'); const [tope, setTope] = useState(40); const hoy = inicioDia(0);
  const mias = e.bitacora.filter((b) => !suc || b.suc === suc || !b.suc); const lista = mias.filter((b) => filtro === 'todo' || b.tipo === filtro).sort((a, b) => b.t - a.t);
  const dias = lista.slice(0, tope).reduce((D, b) => { const d = new Date(b.t).setHours(0, 0, 0, 0); (D.at(-1)?.d === d ? D.at(-1).xs : D[D.push({ d, xs: [] }) - 1].xs).push(b); return D; }, []);
  const nombreDia = (d) => (d >= hoy ? 'Hoy' : d >= hoy - DIA * 1.5 ? 'Ayer' : Mayus(new Date(d).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })));
  return (
    <>
      <div className="bz-filtros">
        {[['todo', 'Todo'], ...Object.entries(TIPOS).filter(([id]) => mias.some((b) => b.tipo === id)).map(([id, t]) => [id, t.nombre])].map(([id, n]) => <button key={id} type="button" className={filtro === id ? 'activo' : ''} aria-pressed={filtro === id} onClick={() => { setFiltro(id); setTope(40); }}>{n}</button>)}
      </div>
      <Panel>
        {!lista.length && <Vacio>Nada por aquí.</Vacio>}
        {dias.map(({ d, xs }) => (
          <section key={d} className="bz-bita"><h3>{nombreDia(d)}</h3>
            <AnimatePresence initial={false}>
              {xs.map((b) => {
                const T = TIPOS[b.tipo] || TIPOS.corte; const ojo = T.ojo || (b.tipo === 'corte' && b.monto < 0); const quien = b.quien ? quienDe(b.quien) : '';
                return (
                  <motion.div key={b.id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={ojo ? 'ojo' : ''}>
                    <time>{horaDe(b.t)}</time><i><T.Icon size={17} /></i>
                    <div><b>{b.texto}</b><em>{[b.suc && !suc ? sucursalDe(b.suc).nombre : !b.suc ? 'Las 4 barras' : '', quien && !b.texto.includes(quien.split(' ')[0]) ? nombreCorto(quien) : ''].filter(Boolean).join(', ')}</em></div>
                    {b.monto != null && b.monto !== 0 && <strong>{b.tipo === 'corte' || b.tipo === 'fondo' ? (b.monto > 0 ? '+' : '−') : ''}{dinero(Math.abs(b.monto))}</strong>}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </section>
        ))}
        {lista.length > tope && <button type="button" className="be-b" onClick={() => setTope((n) => n + 40)}>Ver más</button>}
      </Panel>
    </>
  );
}
