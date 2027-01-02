import { useEffect, useEffectEvent, useState } from 'react';
import { QUIETO } from '../../portadas/comun';
import Letrero from '../../sitio/Letrero';
import './arranque.css';

// AL ABRIR LA APP: el letrero se prende en la oscuridad y la cámara pasa a través de él hasta la app. Sale una vez cada que se abre la demo y se salta tocando. Si la foto tarda, no se espera.
let yaSalio = false;
export default function Arranque() {
  const [fase, setFase] = useState(() => (yaSalio || QUIETO() ? 'fin' : 'espera')); const sigue = useEffectEvent((de, a) => setFase((f) => (f === de ? a : f)));
  useEffect(() => { if (fase === 'fin') { yaSalio = true; return undefined; } const [a, ms] = { espera: ['fin', 1600], prende: ['sale', 1750], sale: ['fin', 620] }[fase]; const i = setTimeout(() => sigue(fase, a), ms); return () => clearTimeout(i); }, [fase]);
  if (fase === 'fin') return null;
  return <button type="button" className={`ar ${fase}`} aria-label="Entrar" onClick={() => setFase('sale')}><Letrero de="p" prende={fase !== 'espera'} alCargar={() => setFase((f) => (f === 'espera' ? 'prende' : f))} /></button>;
}
