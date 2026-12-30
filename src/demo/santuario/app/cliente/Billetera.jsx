import { useState } from 'react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { Check, ChevronLeft, Wallet } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toque } from '../../../arda/app/nativo';
import { Marca, Simbolo, useAhora } from '../../sitio/piezas';
import { SUCURSALES } from '../../sucursales';
import { guardaPase, useSeguimiento } from '../almacen';
import { dice, hoyK } from '../dia';
import { useMembresia } from '../membresia';
import Marco, { Hora } from '../reloj/Marco';
import './billetera.css';

// EL PASE EN LA BILLETERA DEL TELÉFONO, vista de ejemplo: no se guarda nada en la billetera de verdad. El de Apple usa las medidas de su «poster generic pass» (358 x 448); el de Google, el orden de su pase genérico: logo, título, datos, código y foto.
// En la app de verdad es lo que ya hace Be Fit (src/hooks/useWallet.js): el servidor firma el pase y el teléfono lo agrega. Ahí el botón lo pone el sistema; la insignia oficial de Apple solo se permite con un pase real, por eso aquí va un botón propio.
const esAndroid = () => /Android/i.test(navigator.userAgent); const NOMBRE = { apple: 'Apple Wallet', google: 'Google Wallet' };
const VE = [['telefono', 'Teléfono'], ['reloj', 'Reloj'], ['bloqueada', 'Al llegar']];
const DICE = { telefono: 'Abre sin entrar a la app. Si cambia tu plan, el pase se actualiza solo.', reloj: 'El código pasa solo al reloj. No necesita otra app.', bloqueada: 'Al llegar al gimnasio, el pase sale en la pantalla bloqueada.' };
const Codigo = ({ id, n = 132 }) => <div className="cb-qr"><QRCodeSVG value={`SANTUARIO:${id}`} size={n} bgColor="#ffffff" fgColor="#0b0b0c" /></div>;
const Nombre = ({ suc }) => <span className="cb-logo">{suc === 'elite' ? <Marca de="elite" /> : <><Simbolo /><Marca de="santuario" />{suc === 'cancun' && <b>Cancún</b>}</>}</span>;

export function PaseApple({ yo, nombre, m, renueva }) {
  return <article className="cb-apple" data-de={yo.suc}><img src={`/santuario/pase/${yo.suc}.webp`} alt="" draggable="false" /><header><Nombre suc={yo.suc} /><dl><dt>{renueva}</dt><dd>{dice(m.proximo, 'corto')}</dd></dl></header><Codigo id={yo.id} /><footer><dl><dt>Cliente</dt><dd>{nombre}</dd></dl><dl><dt>Plan</dt><dd>{m.plan}</dd></dl></footer></article>;
}
function PaseGoogle({ yo, nombre, m, renueva }) {
  return <article className="cb-google" data-de={yo.suc}><header><i><Simbolo /></i><b>{SUCURSALES[yo.suc].nombre}</b></header><p>Cliente</p><h3>{nombre}</h3><dl><div><dt>Plan</dt><dd>{m.plan}</dd></div><div><dt>{renueva}</dt><dd>{dice(m.proximo, 'corto')}</dd></div></dl><Codigo id={yo.id} n={118} /><img src={`/santuario/pase/${yo.suc}.webp`} alt="" draggable="false" /></article>;
}
/** Cómo lo dibuja el reloj: la tarjeta arriba y, al bajar, el código. */
function EnReloj({ yo, nombre, m, renueva, redondo }) {
  return <Marco suc={yo.suc} redondo={redondo}><div className="sw-rollo cb-reloj"><section><header><span>{redondo ? 'Pases' : 'Wallet'}</span><Hora /></header><div className="cb-mini" data-de={yo.suc}><img src={`/santuario/pase/${yo.suc}.webp`} alt="" /><Nombre suc={yo.suc} /><dl><dt>{renueva}</dt><dd>{dice(m.proximo, 'corto')}</dd></dl><b>{nombre}</b></div><p>Baja para ver el código</p></section><section><div className="sw-qr"><QRCodeSVG value={`SANTUARIO:${yo.id}`} size={redondo ? 118 : 146} bgColor="#ffffff" fgColor="#0b0b0c" /></div><p>{nombre}</p></section></div></Marco>;
}
function Bloqueada({ yo, alAbrir }) {
  const { min } = useAhora(); const de = SUCURSALES[yo.suc].nombre;
  return <div className="cb-bloqueo" data-de={yo.suc}><img src={`/santuario/pase/${yo.suc}.webp`} alt="" /><p>{dice(hoyK())}</p><strong>{Math.floor(min / 60) % 12 || 12}:{String(min % 60).padStart(2, '0')}</strong><button type="button" onClick={alAbrir}><i><Simbolo /></i><span><b>{de}</b><small>Ya llegaste. Abre tu pase para entrar.</small></span></button></div>;
}

export default function Billetera({ yo, alCerrar }) {
  const s = useSeguimiento(); const m = useMembresia(yo.id); const puesto = s.billetera[yo.id]; const [cual, setCual] = useState(() => puesto || (esAndroid() ? 'google' : 'apple')); const [ve, setVe] = useState('telefono'); const [va, setVa] = useState(false);
  const nombre = s.perfiles[yo.id]?.nombre || yo.nombre; const renueva = m.auto && m.tarjeta ? 'Se renueva' : 'Vence'; const datos = { yo, nombre, m, renueva }; const listo = puesto === cual; const P = cual === 'apple' ? PaseApple : PaseGoogle;
  const agrega = () => { toque(); setVa(true); setTimeout(() => { guardaPase(yo.id, cual); setVe('telefono'); setVa(false); toque(); }, 900); };
  return (
    <section className={`cb ${listo ? 'listo' : ''}`} role="dialog" aria-modal="true" aria-label="Pase en la billetera">
      <header><button type="button" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button><div role="group" aria-label="Teléfono">{[['apple', 'iPhone'], ['google', 'Android']].map(([k, t]) => <button key={k} type="button" aria-pressed={cual === k} onClick={() => { toque(); setCual(k); setVe('telefono'); }}>{t}</button>)}</div></header>
      <div className="cb-escena">
        <AnimatePresence mode="popLayout" initial={false}>
          {ve === 'telefono' ? <M.div key={`t${cual}`} className="cb-monton" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}>
            {listo && <><M.i initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.12 }} /><M.i initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.06 }} /></>}
            <M.div className="cb-pase" animate={va ? { y: [0, -26, 40], scale: [1, 1.03, 0.9], rotateX: [0, 4, -14] } : { y: 0, scale: 1, rotateX: 0 }} transition={va ? { duration: 0.85, times: [0, 0.35, 1], ease: 'easeInOut' } : { type: 'spring', stiffness: 220, damping: 20 }}><P {...datos} /></M.div></M.div>
            : ve === 'reloj' ? <M.div key="r" className="cb-solo" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 240, damping: 26 }}><EnReloj {...datos} redondo={cual === 'google'} /></M.div>
              : <M.div key="b" className="cb-solo" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}><Bloqueada yo={yo} alAbrir={() => { toque(); setVe('telefono'); }} /></M.div>}
        </AnimatePresence>
      </div>
      <footer>{listo ? <><div role="group" aria-label="Dónde verlo">{VE.map(([k, t]) => <button key={k} type="button" aria-pressed={ve === k} onClick={() => { toque(); setVe(k); }}>{t}</button>)}</div><p>{DICE[ve]}</p><button type="button" className="cb-quita" onClick={() => { guardaPase(yo.id, null); setVe('telefono'); }}>Quitar de {NOMBRE[cual]}</button></>
        : <><button type="button" className="cb-agrega" disabled={va} onClick={agrega}>{va ? <><Check size={20} strokeWidth={3} />Agregando</> : <><Wallet size={20} />Agregar a {NOMBRE[cual]}</>}</button><p>Tu código de entrada, a la mano y sin abrir la app.</p></>}<small>Vista de ejemplo: no se guarda en tu teléfono.</small></footer>
    </section>
  );
}
