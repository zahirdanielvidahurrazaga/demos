import { plural } from '../datos';
import { Credencial } from './Credencial';
import { enHojas, espejo, orillaDe } from './papel';

// Lo que sale de la impresora. Dos maneras:
//  · pvc   = impresora de tarjetas: una página de 54 × 85.6 mm por lado.
//  · carta = hoja tamaño carta con 9 (3 × 3), marcas de corte en la orilla y 1.5 mm de color de más. Los reversos van
//            en espejo por columna: al voltear la hoja por el lado largo cada uno cae atrás de su frente.
export function Pliego({ e, lista, lado = 'frente', pie, perfora }) {
  const l = lado === 'frente' ? [...lista, ...Array(9 - lista.length).fill(null)] : espejo(lista);
  return (
    <div className={`cc-carta ${perfora ? 'perfora' : ''}`}>
      {[0, 1, 2].flatMap((c) => [0, 1].flatMap((o) => ['arriba', 'abajo', 'izq', 'der'].map((s) => <i key={`${c}${o}${s}`} className={s} style={{ '--c': c, '--o': o }} />)))}
      {l.map((x, i) => (
        <div key={x ? `${x.clave}${lado}` : `v${i}`} className="cc-carta-lugar" style={{ '--x': i % 3, '--y': Math.floor(i / 3) }}>
          {x && <><span className={`cc-sangrado ${lado} ${x.tipo === 'alumno' ? e.diseno.plantilla : 'castillo'}`} style={orillaDe(x)} /><Credencial e={e} tipo={x.tipo} de={x.de} lado={lado} /></>}
        </div>
      ))}
      <p className="cc-carta-pie">{pie}</p>
    </div>
  );
}

export default function Pliegos({ e, lista, papel, ambos, perfora }) {
  if (papel === 'pvc') return lista.flatMap((x) => [<div key={`${x.clave}f`} className={`cc-pvc ${perfora ? 'perfora' : ''}`}><Credencial e={e} tipo={x.tipo} de={x.de} /></div>, ...(ambos ? [<div key={`${x.clave}r`} className={`cc-pvc ${perfora ? 'perfora' : ''}`}><Credencial e={e} tipo={x.tipo} de={x.de} lado="reverso" /></div>] : [])]);
  const h = enHojas(lista);
  return h.flatMap((l, i) => [
    <Pliego key={`f${i}`} e={e} lista={l} perfora={perfora} pie={`Cri Cri · frentes, hoja ${i + 1} de ${h.length} · ${plural(l.length, 'credencial', 'credenciales')} · imprimir al 100 %, sin ajustar`} />,
    ...(ambos ? [<Pliego key={`r${i}`} e={e} lista={l} lado="reverso" perfora={perfora} pie={`Cri Cri · reversos, hoja ${i + 1} de ${h.length} · voltear por el lado largo`} />] : []),
  ]);
}
