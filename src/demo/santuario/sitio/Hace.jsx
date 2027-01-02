import { useEffect, useRef, useState } from 'react';
import { EJERCICIOS } from '../app/datos';
import { Clip, Foto } from '../app/Video';

// LO QUE SE HACE ESE DÍA, en video: los mismos clips de la app (scripts/santuario/videos). El video se pide hasta que la sección está cerca de verse; mientras, va su foto. En celular se recorren de lado.
const CLIPS = { 'Pierna 1': ['sentadilla', 'pistol', 'zancada'], 'Pierna 2': ['femoral', 'zancada', 'hollow'], Pierna: ['sentadilla', 'zancada', 'hollow'], Jalón: ['dominadaSola', 'remo', 'frontAhora'], Empuje: ['fondoSolo', 'lagartija', 'manos'], 'Jalón y empuje': ['muscle', 'dominadaSola', 'fondoSolo'], Acondicionamiento: ['lagartija', 'sentadilla', 'piernas'], 'Cuerpo completo': ['muscle', 'pistol', 'plancha'] };
export default function Hace({ toca }) {
  const el = useRef(null); const [cerca, setCerca] = useState(false); const l = CLIPS[toca];
  useEffect(() => { if (!el.current) return undefined; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setCerca(true); o.disconnect(); } }, { rootMargin: '300px 0px' }); o.observe(el.current); return () => o.disconnect(); }, []);
  return l && <ul ref={el} className="sh-hace" aria-label={`Ejercicios de ${toca}`}>{l.map((id, i) => <li key={id} style={{ '--i': i }}>{cerca ? <Clip id={id} /> : <Foto id={id} />}<span>{EJERCICIOS[id].nombre}</span></li>)}</ul>;
}
