import { useEffect, useRef, useState } from 'react';
import { GRADOS, adulto, alumno, delGrupo, grado, hora } from '../datos';
import { Figura, Logo, Retrato } from '../marca';
import { Credencial } from '../credencial/Credencial';
import Muro from '../puerta/Muro';
import { QUIETO } from '../util';

// Nadie sale con cualquiera: la salida, para probarla aquí mismo. Se arrastra la credencial de Mariana al lector
// (o se toca) y salen sus dos hijos. Con el tío Raúl, que no está en la lista, la puerta le pregunta a ella.
const HIJOS = ['k2-0', 'p4-1'];
const DICE = {
  espera: ['Hora de salir', 'Acerca tu credencial'],
  lee: ['Leyendo', 'Un segundo'],
  sale: ['Salen con Mariana', 'Miss Maribel y el Profe Daniel ya los mandan'],
  pregunta: ['Raúl no está en la lista', 'Le estamos preguntando a Mariana'],
  si: ['Salen con Raúl', 'Mariana dijo que sí, solo por hoy'],
  no: ['Hoy no salen con Raúl', 'Mariana dijo que no'],
  fue: ['Hasta mañana', 'Emilia y Mateo ya van a su casa'],
};

export default function LaPuerta({ e, alRol }) {
  const [paso, setPaso] = useState('espera'); const [globo, setGlobo] = useState(''); const tarjeta = useRef(null); const tableta = useRef(null); const toma = useRef(null); const espera = useRef(0);
  const hijos = HIJOS.map((id) => alumno(e, id)); const raul = adulto(e, 'a-raul'); const abre = ['sale', 'si'].includes(paso);
  const grupos = GRADOS.map((g) => delGrupo(e, g.id).map((a) => ({ a, estado: paso === 'fue' && HIJOS.includes(a.id) ? 'salio' : 'dentro' })));
  useEffect(() => () => clearTimeout(espera.current), []);
  // al rato la pantalla vuelve al castillo y sus dos ladrillos se despintan
  const va = (p) => { clearTimeout(espera.current); setPaso(p); if (p === 'espera') setGlobo(''); if (['sale', 'si', 'no', 'pregunta'].includes(p)) setGlobo(p); if (p === 'sale' || p === 'si') espera.current = setTimeout(() => setPaso('fue'), 5200); };
  const pon = (x, y, giro, ms = 0) => { const t = tarjeta.current; t.style.transition = ms ? `transform ${ms}ms cubic-bezier(.16, .84, .24, 1)` : 'none'; t.style.transform = x === null ? '' : `translate(${x}px, ${y}px) rotate(${giro}deg)`; };
  const leer = () => { va('lee'); espera.current = setTimeout(() => { va('sale'); pon(null, 0, 0, 700); }, QUIETO ? 60 : 520); };
  const alLector = () => { const a = tarjeta.current.getBoundingClientRect(); const b = tableta.current.getBoundingClientRect(); const k = toma.current?.k || [0, 0]; pon(k[0] + b.left + b.width / 2 - a.left - a.width / 2, k[1] + b.top + b.height * 0.72 - a.top - a.height / 2, 0, 480); setTimeout(leer, QUIETO ? 0 : 420); };
  const baja = (ev) => { if (ev.pointerType === 'mouse' && ev.button) return; tarjeta.current.setPointerCapture(ev.pointerId); toma.current = { x: ev.clientX, y: ev.clientY, k: [0, 0] }; };
  const mueve = (ev) => { const t = toma.current; if (!t || !tarjeta.current.hasPointerCapture(ev.pointerId)) return; t.k = [ev.clientX - t.x, ev.clientY - t.y]; pon(t.k[0], t.k[1], -5 + t.k[0] * 0.02); };
  const suelta = () => {
    const t = toma.current; if (!t) return; const a = tarjeta.current.getBoundingClientRect(); const b = tableta.current.getBoundingClientRect(); const x = a.left + a.width / 2; const y = a.top + a.height / 2;
    if (Math.hypot(...t.k) < 7) { t.k = [0, 0]; alLector(); } else if (x > b.left - 30 && x < b.right + 30 && y > b.top - 30 && y < b.bottom + 60) alLector(); else pon(null, 0, 0, 600);
    toma.current = null;
  };
  const conRaul = () => { pon(null, 0, 0, 500); va('pregunta'); };
  const [t, s] = DICE[paso]; const h = hora(846);
  return (
    <section id="la-puerta" className="cc-lp" data-piso="#CDEBD0 #1B2559">
      <div className="cc-lp-dice"><h2>Nadie se los lleva sin tu permiso</h2><p>En la puerta revisamos quién viene, con su credencial o con su foto. Si llega alguien que no está en tu lista, te preguntamos antes de abrir.</p></div>
      <div className="cc-lp-escena">
        <div className="cc-lp-mano">
          <button type="button" ref={tarjeta} className="cc-lp-tarjeta" onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); alLector(); } }} aria-label="Acercar la credencial de Mariana al lector"><Credencial e={e} tipo="adulto" de="a-mariana" /></button>
          <p>Arrástrala a la pantalla</p>
        </div>
        <div ref={tableta} className={`cc-lp-tableta ${paso}`} role="status" aria-live="polite">
          <div className="cc-lp-pantalla">
            <div className="cc-lp-reposo" aria-hidden={abre || paso === 'pregunta' || paso === 'no'}><Muro grupos={grupos} abierto={abre} /><div key={paso === 'fue' ? 'f' : 'e'}><b>{paso === 'fue' ? t : DICE.espera[0]}</b><span>{paso === 'fue' ? s : DICE.espera[1]}</span></div></div>
            {(paso === 'pregunta' || paso === 'no') && <div className="cc-lp-quieta" key={paso}><Retrato a={raul} className="cc-lp-raul" /><b>{t}</b><span>{s}</span></div>}
            {abre && <div className="cc-lp-hijos">{hijos.map((a) => { const g = grado(a.grado); return <div key={a.id} style={{ '--p': g.suave, '--s': g.tinta }}><b>{a.nombre}</b><span>{g.nombre}</span><Figura a={a} /></div>; })}<p><b>{t}</b><span>{s}</span></p></div>}
          </div>
        </div>
        <div className="cc-lp-tel" aria-live="polite">
          <p>En el teléfono de Mariana</p>
          {!globo ? <div className="cc-lp-globo vacio"><span>Aquí le va a llegar</span></div> : (
            <div className="cc-lp-globo" key={globo}>
              <header><Logo size={20} /><time>{h}</time></header>
              {globo === 'pregunta' ? <><div className="cc-lp-pide"><Retrato a={raul} chico /><p><b>Raúl quiere recoger a Emilia y a Mateo</b>Está en la puerta. No está en tu lista.</p></div><div className="cc-lp-si"><button type="button" className="cc-boton chico claro" onClick={() => va('no')}>No</button><button type="button" className="cc-boton chico verde" onClick={() => va('si')}>Sí, solo hoy</button></div></>
                : <p><b>{globo === 'sale' ? 'Emilia y Mateo van contigo' : globo === 'si' ? 'Emilia y Mateo van con Raúl' : 'Siguen en la escuela'}</b>{globo === 'sale' ? `Salieron a las ${h}. Buen camino.` : globo === 'si' ? `Salieron a las ${h}. El permiso ya se acabó.` : 'Raúl se fue sin ellos y quedó anotado.'}</p>}
            </div>
          )}
          <div className="cc-lp-otros">
            {['', 'sale'].includes(globo) && <button type="button" className="cc-enlace" onClick={conRaul}>¿Y si llega el tío Raúl?</button>}
            {globo && globo !== 'pregunta' && <button type="button" className="cc-enlace" onClick={() => va('espera')}>Empezar otra vez</button>}
            <button type="button" className="cc-enlace" onClick={() => alRol('puerta')}>Ver la puerta completa</button>
          </div>
        </div>
      </div>
    </section>
  );
}
