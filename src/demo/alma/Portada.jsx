import { useState } from 'react';
import { AlmaViva } from './sitio/marcaPiezas';

// Portada de entrada: el video del sitio y la marca viva. Sale una vez por pestaña (la vuelve a mostrar «Reiniciar la demostración»).
const vertical = () => window.matchMedia('(max-aspect-ratio: 4/5)').matches;
const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Portada({ cfg, alEntrar }) {
  const [sale, setSale] = useState(false); const [v] = useState(vertical); const [q] = useState(quieto); const f = `/alma/marca/sol-${v ? 'c' : '1920'}`;
  return (
    <div className="ak-portada" data-sale={sale}>
      {q ? <img src={`${f}.webp`} alt="" /> : <video src={`${f}.mp4`} poster={`${f}.webp`} autoPlay muted loop playsInline />}
      <div>
        <p>La app de {cfg.nombre}: reserva tus clases, forma parte de la lista de espera y entra con tu pase.</p>
        <AlmaViva quieto={q} />
        <button type="button" className="ak-boton marca ancho" onClick={() => { setSale(true); setTimeout(alEntrar, 380); }}>Entrar</button>
      </div>
    </div>
  );
}
