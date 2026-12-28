import { useState } from 'react';
import { Coffee } from 'lucide-react';
import { orilla } from '../sitio/marcaRitmos';
import { fotoDe } from './datos';

/** El producto: de bulto y sin fondo, o la foto que subió el estudio adentro de un círculo. */
export function Foto({ p, viva = false, ...q }) {
  const f = fotoDe(p); const [mal, setMal] = useState(null);
  if (!f.src || mal === f.src) return <span className="cf-foto hueco" {...q}><Coffee strokeWidth={1.7} /></span>;
  return <span className="cf-foto" data-bulto={f.bulto} data-viva={viva} {...q}><img src={f.src} alt="" decoding="async" onError={() => setMal(f.src)} /></span>;
}

const SELLO = orilla(12, 7, 90);
/** Un punto: el sello de la marca, lleno o por llenar. */
export const Sello = ({ si, i = 0, regalo }) => <svg className="cf-sello" data-si={si} data-regalo={regalo} style={{ '--i': i }} viewBox="0 0 200 200" aria-hidden="true"><path d={SELLO} />{regalo && <text x="100" y="126" textAnchor="middle">+1</text>}</svg>;
