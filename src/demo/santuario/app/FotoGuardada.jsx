import { useEffect, useState } from 'react';
import { traeArchivo } from './archivos';
/** Una foto que alguien tomó en la demo. */
export default function FotoGuardada({ llave, alt = '' }) {
  const [u, setU] = useState(null);
  useEffect(() => { let vivo = true; let x = null; traeArchivo(llave).then((b) => { if (b && vivo) { x = URL.createObjectURL(b); setU(x); } }).catch(() => {}); return () => { vivo = false; if (x) URL.revokeObjectURL(x); }; }, [llave]);
  return u ? <img src={u} alt={alt} draggable="false" /> : <i className="np-sinfoto" />;
}
