import { useState } from 'react';
import { Check } from 'lucide-react';
import { useSeguimiento } from '../app/almacen';
import { revisaCodigo } from '../app/registro';
import { dinero } from '../app/tienda';
import { Campo } from './Pasos';

/** El código de descuento: se escribe, se revisa contra los cupones de Dirección y se dice qué descuenta o por qué no pasa. */
export default function Codigo({ valor, de, para, tipo, alPoner }) {
  const s = useSeguimiento(); const [x, setX] = useState(valor || ''); const [mal, setMal] = useState(''); const puesto = valor && revisaCodigo(s, valor, { de, para, tipo }).c;
  const pon = () => { const r = revisaCodigo(s, x, { de, para, tipo }); if (r.mal) { setMal(r.mal); alPoner(''); } else { setMal(''); alPoner(r.c.id); } };
  return <form className="pa-codigo" onSubmit={(e) => { e.preventDefault(); if (x.trim()) pon(); }}><Campo t="Código de descuento, si tienes uno" value={x} onChange={(e) => { setX(e.target.value.toUpperCase()); setMal(''); if (valor) alPoner(''); }} spellCheck="false" mal={mal} /><button type="submit">Aplicar</button>{puesto && <p role="status"><Check size={18} strokeWidth={3} />{puesto.titulo}: {dinero(puesto)} de descuento.</p>}</form>;
}
