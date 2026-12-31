import { useAsoma } from './piezas';

// EL LETRERO. Su lema en neón sobre un muro de concreto, como el que tienen colgado en Santuario (visto en su Instagram). Son dos fotos iguales hechas en Blender (scripts/santuario/neon), apagado y prendido: al llegar, parpadea y prende.
const D = '/santuario/letrero';
const Foto = ({ q }) => <picture className={q}><source media="(max-width: 860px)" srcSet={`${D}/${q}-v.webp`} /><img src={`${D}/${q}.webp`} alt="" loading="lazy" draggable="false" /></picture>;
export default function Neon() {
  const [ref, asoma] = useAsoma('0px 0px -38% 0px');
  return <div ref={ref} className={`st-neon ${asoma}`} role="img" aria-label="Build your own temple, su lema en un letrero de neón"><Foto q="no" /><Foto q="si" /></div>;
}
