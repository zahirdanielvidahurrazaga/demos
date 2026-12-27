import { useMemo } from 'react';
import { larryPincel } from './larryPincel';

// Larry a pincel (larryPincel.js) como componente para la app y los perfiles
// del equipo. Parpadea y respira (estilos .larryp en barista.css).
// pose: busto | acostado | asoma · ojos: abiertos | medio | dormido
export default function LarryP({ id, className = '', style, ...o }) {
  const svg = useMemo(() => larryPincel({ id, ...o }), [id, o.pose, o.ojos, o.vaso, o.bufanda, o.inclina, o.lana, o.filo]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className={`larryp ${className}`} style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}
