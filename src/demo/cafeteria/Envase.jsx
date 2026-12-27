import { useId } from 'react';
import { INSUMOS } from './datos';

// ENVASE: el dibujo de cada insumo (bolsa, cartón, lata, botella, vasos) con su nivel.
// El nivel es para cuántos días alcanza: lleno = una semana o más.
const TINTA = '#151413';
const FORMA = {
  bolsa: { cuerpo: 'M13 20h38l4 44a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4z', tapa: 'M13 8h38v12H13z', y: 20 },
  carton: { cuerpo: 'M13 28h38v36a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4z', tapa: 'M13 28l8-14V7h22v7l8 14zM21 14h22', y: 28 },
  lata: { cuerpo: 'M12 20h40v43a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5z', tapa: 'M12 10h40a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z', y: 20 },
  botella: { cuerpo: 'M26 16h12v7c6 2 9 6 9 12v28a5 5 0 0 1-5 5H22a5 5 0 0 1-5-5V35c0-6 3-10 9-12z', tapa: 'M25 7h14v9H25z', y: 23 },
  vasos: { cuerpo: 'M16 30h32l-4 34a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z', tapa: 'M13 24h38v6H13zM14 16h36v8H14zM15 8h34v8H15z', y: 30 },
};
const DIBUJO = {
  cafe: ['bolsa', '#6B432B'], leche: ['carton', '#A9D3DB'], vegetal: ['carton', '#DDBB7F'], matcha: ['lata', '#8FB24F'], taro: ['bolsa', '#A58AC9'],
  lavanda: ['botella', '#B7A0DC'], jarabe: ['botella', '#D98A2F'], chocolate: ['lata', '#7A4930'], fruta: ['botella', '#EC7B4A'], vasoCal: ['vasos', '#EDB23B'], vasoFrio: ['vasos', '#86CFC6'],
};

export default function Envase({ ins, dias = 7, size = 56, className = '' }) {
  const id = useId().replace(/:/g, ''); const [forma, color] = DIBUJO[ins] || DIBUJO.cafe; const f = FORMA[forma];
  const nivel = Math.max(0.05, Math.min(1, dias / 7)); const alto = (68 - f.y) * nivel;
  return (
    <svg className={`be-envase ${className}`} viewBox="0 0 64 75" width={size} height={size * 1.17} role="img" aria-label={INSUMOS[ins]?.nombre}>
      <defs><clipPath id={`c${id}`}><path d={f.cuerpo} /></clipPath></defs>
      <path d={f.cuerpo} fill="#FFFDF6" />
      <g clipPath={`url(#c${id})`}><rect className="be-envase-nivel" x="4" y={68 - alto} width="56" height={alto + 2} fill={color} /><rect x="14" y={f.y + 6} width="5" height={58 - f.y} rx="2.5" fill="#fff" opacity=".5" /></g>
      <g fill="none" stroke={TINTA} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round"><path d={f.tapa} fill={forma === 'vasos' ? '#FFFDF6' : color} /><path d={f.cuerpo} /></g>
    </svg>
  );
}
