import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// Imprimir de verdad: lo que va al papel se arma en un portal aparte, con su propio tamaño de página en milímetros,
// y al imprimir se esconde todo lo demás. Espera a que estén las fotos y las letras antes de abrir la ventana.
export default function Imprenta({ pagina = 'letter', children, alTerminar }) {
  const ref = useRef(null); const fin = useRef(alTerminar);
  useEffect(() => { fin.current = alTerminar; });
  useEffect(() => {
    let vivo = true; const listo = () => { if (vivo) { vivo = false; fin.current?.(); } };
    (async () => {
      const fotos = [...ref.current.querySelectorAll('img')].map((i) => { i.loading = 'eager'; return i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }); });
      await Promise.race([Promise.all([...fotos, document.fonts?.ready]), new Promise((r) => { setTimeout(r, 12000); })]);
      await new Promise((r) => { setTimeout(r, 180); });
      if (!vivo) return;
      window.addEventListener('afterprint', () => setTimeout(listo, 60), { once: true });
      window.print();
    })();
    return () => { vivo = false; };
  }, []);
  return createPortal(
    <div ref={ref} className="am-capa am-imprenta" aria-hidden="true"><style>{`@page { size: ${pagina}; margin: 0 }`}</style>{children}</div>, document.body,
  );
}
