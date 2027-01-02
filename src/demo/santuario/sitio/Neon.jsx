import Letrero from './Letrero';
import { useAsoma } from './piezas';

// EL CIERRE DEL SITIO y de las páginas de Elite y Santuario: su letrero, que se prende al llegar.
export default function Neon() { const [ref, asoma] = useAsoma('0px 0px -38% 0px'); return <div ref={ref} className="st-neon"><Letrero de="h" chica="v" prende={!!asoma} /></div>; }
