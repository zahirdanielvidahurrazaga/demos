import './letrero.css';

// EL LETRERO «Build your own temple», como el que tienen en sus muros: neón amarillo de doble línea sobre acrílico, concreto y una banca de madera. Son dos fotos iguales hechas en Blender (scripts/santuario/neon), apagado y prendido; `prende` hace que parpadee y se quede encendido.
// `de`: «h» horizontal, «v» casi cuadrada y «p» de teléfono. Va en el cierre del sitio y de las páginas de Puebla, al abrir la app, al terminar la sesión y en la historia para compartir.
export default function Letrero({ de = 'h', prende = true, chica, className = '', alCargar }) {
  const foto = (q) => (chica ? <picture className={q}><source media="(max-width: 860px)" srcSet={`/santuario/letrero/${q}-${chica}.webp`} /><img src={`/santuario/letrero/${q}-${de}.webp`} alt="" loading="lazy" draggable="false" /></picture> : <img className={q} src={`/santuario/letrero/${q}-${de}.webp`} alt="" draggable="false" onLoad={q === 'si' ? alCargar : undefined} />);
  return <div className={`st-letrero ${prende ? 'prende' : ''} ${className}`} role="img" aria-label="Build your own temple, su lema en un letrero de neón">{foto('no')}{foto('si')}</div>;
}
