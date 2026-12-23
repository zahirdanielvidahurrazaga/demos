import { useEffect, useState } from 'react';
import { CLIENTE, CODIGO_SMS, entrar } from '../datos';
import { Flama } from '../marca';
import { Cuadro, Obra } from '../piezas';
import { toque } from './nativo';

// ── ARRANQUE: la flama prende y la pantalla se abre desde ella ──────────────
export function Arranque({ sale }) {
  return <div className={`ap-arranque ${sale ? 'sale' : ''}`} aria-hidden="true"><span><Flama alto={96} /></span></div>;
}

// ── LA PRIMERA VEZ: entras con tu WhatsApp, sin contraseña ──────────────────
const MURO = ['Noche sobre la Estrella', 'Girasol en azul', 'Medusas', 'Koi', 'Luna sobre el lago', 'Copas y velas'];
export function Bienvenida() {
  const [paso, setPaso] = useState(0); const [codigo, setCodigo] = useState('');
  useEffect(() => {
    if (paso !== 2) return undefined;
    let i = 0; let t2 = 0;
    const t = setInterval(() => { i += 1; setCodigo(CODIGO_SMS.slice(0, i)); toque(5); if (i >= 6) { clearInterval(t); t2 = setTimeout(() => { toque(30); entrar(CLIENTE.telefono); }, 620); } }, 170);
    return () => { clearInterval(t); clearTimeout(t2); };
  }, [paso]);
  return (
    <div className={`ap-bien p${paso}`} data-tono="noche">
      <div className="muro" aria-hidden="true">{MURO.map((x, i) => <span key={x} style={{ '--i': i }}><Cuadro tipo={x === 'Medusas' ? 'neon' : 'arte'}><Obra obra={{ nombre: x, colores: ['#222', '#444', '#666'] }} /></Cuadro></span>)}</div>
      <div className="tx" key={paso}>
        {paso === 0 && <><h1>Una noche distinta cada noche</h1><p>Aparta en dos toques, entra con tu pase y junta tus obras.</p><button type="button" className="ap-boton" onClick={() => { toque(); setPaso(1); }}>Empezar</button></>}
        {paso === 1 && <><h1>Tu WhatsApp</h1><p>Con él entras, sin contraseñas.</p><p className="ap-tel-campo"><span>+52</span><b>{CLIENTE.telefono}</b></p><button type="button" className="ap-boton" onClick={() => { toque(); setPaso(2); }}>Mandarme el código</button></>}
        {paso === 2 && <><h1>Te llegó un código</h1><p>Se escribe solo desde el mensaje.</p><p className="ap-codigo" aria-live="polite">{Array.from({ length: 6 }, (_, i) => <i key={i} className={codigo[i] ? 'on' : ''}>{codigo[i] || ''}</i>)}</p></>}
      </div>
    </div>
  );
}
