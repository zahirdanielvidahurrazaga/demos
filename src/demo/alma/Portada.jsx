import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { ChevronUp } from 'lucide-react';
import { AlmaViva } from './sitio/marcaPiezas';
import { arrastre, liga, quieto, resorte } from './movil/gestos';

// Portada de entrada: el video del sitio y la marca viva. Se sube con el dedo (o con «Entrar») y abajo ya está la app. Sale una vez por
// pestaña (la vuelve a mostrar «Reiniciar la demostración»).
export default function Portada({ cfg, alSalir, alEntrar }) {
  const ref = useRef(null); const sube = useRef(null); const [q] = useState(quieto); const f = '/alma/marca/sol-c'; const fin = useEffectEvent(() => alEntrar()); const seVa = useEffectEvent(() => alSalir());
  useEffect(() => {
    const el = ref.current; let y = 0; let ini = 0; let parar = null; let sale = false; const H = el.offsetHeight;
    const pon = (n) => { y = n; el.style.transform = n ? `translate3d(0, ${n.toFixed(1)}px, 0)` : ''; el.style.borderRadius = n < 0 ? `0 0 ${Math.min(46, -n * 0.4)}px ${Math.min(46, -n * 0.4)}px` : ''; el.style.setProperty('--sube', Math.min(1, -n / H).toFixed(3)); };
    const salir = (v = 0) => { if (sale) return; sale = true; el.inert = true; seVa(); parar?.(); parar = resorte({ de: y, a: -H - 40, v, respuesta: 0.5, amort: 1, mueve: pon, basta: (n) => n < -H - 10, fin: () => fin() }); }; sube.current = salir;
    const quita = arrastre(el, { eje: 'y', puede: () => !sale, inicia: () => { parar?.(); ini = y; }, mueve: (d) => { const n = ini + d; pon(n > 0 ? liga(n, 40) : n); }, suelta: (d, v) => { if (y + v * 0.18 < -H * 0.28) salir(v); else parar = resorte({ de: y, a: 0, v, respuesta: 0.42, amort: 0.8, mueve: pon }); } });
    return () => { parar?.(); quita(); };
  }, []);
  return (
    <div ref={ref} className="ak-portada">
      {q ? <img src={`${f}.webp`} alt="" /> : <video src={`${f}.mp4`} poster={`${f}.webp`} autoPlay muted loop playsInline />}
      <div>
        <p>La app de {cfg.nombre}: reserva tus clases, forma parte de la lista de espera y entra con tu pase.</p>
        <AlmaViva quieto={q} />
        <button type="button" className="ak-boton marca ancho" onClick={() => sube.current?.()}>Entrar</button>
        <ChevronUp className="ak-sube" size={26} strokeWidth={2.4} aria-hidden="true" />
      </div>
    </div>
  );
}
