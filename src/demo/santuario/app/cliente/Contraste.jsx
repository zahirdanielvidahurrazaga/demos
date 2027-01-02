import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import Fijo from '../Fijo';

// SAUNA Y AGUA FRÍA CON RELOJ, solo en Elite: tres vueltas de 12 minutos de calor y 2 de frío. La foto cambia con lo que toca. En la demo se puede adelantar.
const VUELTAS = [0, 1, 2].flatMap((v) => [{ v, que: 'Sauna', seg: 720, foto: '/santuario/lugares/sauna.webp', dice: 'Respira por la nariz y ten agua a la mano.' }, { v, que: 'Agua fría', seg: 120, foto: '/santuario/lugares/agua.webp', dice: 'Entra despacio y exhala despacio.' }]);
const reloj = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
export default function Contraste({ alCerrar }) {
  const [i, setI] = useState(0); const [corre, setCorre] = useState(false); const [va, setVa] = useState(0); const q = VUELTAS[i]; const fin = i >= VUELTAS.length;
  useEffect(() => { if (!corre) return undefined; const id = setInterval(() => setVa((x) => x + 1), 1000); return () => clearInterval(id); }, [corre]);
  const sigue = () => { toque(); setVa(0); setI((x) => x + 1); }; if (!fin && va >= q.seg) sigue();
  return (
    <section className={`cw ${q?.que === 'Agua fría' ? 'frio' : 'calor'}`} role="dialog" aria-modal="true" aria-label="Sauna y agua fría">
      {['/santuario/lugares/sauna.webp', '/santuario/lugares/agua.webp'].map((f) => <img key={f} src={f} alt="" data-llega={(q?.foto || '/santuario/lugares/agua.webp') === f ? '' : undefined} className={(q?.foto || '/santuario/lugares/agua.webp') === f ? 've' : ''} />)}
      <header><button type="button" aria-label="Salir" onClick={alCerrar}><X size={24} /></button><ol>{VUELTAS.map((x, k) => <li key={k} className={`${x.que === 'Sauna' ? 'calor' : 'frio'} ${k < i ? 'ya' : ''}`} style={{ flexGrow: x.que === 'Sauna' ? 3 : 1 }}><i style={{ transform: `scaleX(${k < i ? 1 : k === i ? va / x.seg : 0})` }} /></li>)}</ol></header>
      {fin ? <div className="cw-abajo"><h2>Terminaste</h2><p>Descansa diez minutos y toma agua antes de irte.</p><button type="button" className="sc-boton" onClick={alCerrar}>Listo</button></div>
        : <div className="cw-abajo" key={i}><p>Vuelta {q.v + 1} de 3</p><h2>{q.que}</h2><strong role="timer"><Fijo t={reloj(q.seg - va)} /></strong><p>{q.dice} Si te mareas, sal de inmediato.</p><div><button type="button" className="sc-boton" onClick={() => { toque(); setCorre((c) => !c); }}>{corre ? 'Detener' : va ? 'Seguir' : 'Empezar'}</button><button type="button" className="sc-boton claro" onClick={sigue}>Pasar a {VUELTAS[i + 1]?.que.toLowerCase() || 'terminar'}</button></div></div>}
    </section>
  );
}
