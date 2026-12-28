// Larry 3/4 calcado de SU dibujo (potrace), con nuestro acabado: pincel seco y, si se pide, temblor a mano.
import { CALCO_TINTA, CALCO_SILUETA, CALCO_VASO } from './larryCalcoTrazos';

export function larryCalco({ lana = '#FFFDF8', tinta = '#151413', acento = '#E8672C', vaso = 'naranja', id = 'lc', hierve = false } = {}) {
  const T = 'transform="translate(0 2800) scale(.1 -.1)"';
  const relleno = vaso === 'naranja' ? acento : lana;
  return `<svg viewBox="40 120 2280 2680" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" class="lp lp-calco" role="img" aria-label="Larry, la alpaca de Barista Coffee Club, con su café">
  <defs>
    <filter id="${id}-seco" x="-3%" y="-3%" width="106%" height="106%">
      <feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="3" result="o"/>
      <feDisplacementMap in="SourceGraphic" in2="o" scale="11" result="m"/>
      <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="1" seed="8" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 5.3" result="hueco"/>
      <feComposite in="m" in2="hueco" operator="in"/>
    </filter>${hierve ? `
    <filter id="${id}-hierve" x="-3%" y="-3%" width="106%" height="106%">
      <feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="1" seed="1">
        <animate attributeName="seed" values="1;5;9;14" dur="1s" calcMode="discrete" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" scale="13"/>
    </filter>` : ''}
  </defs>${hierve ? `<g filter="url(#${id}-hierve)">` : ''}
  <g filter="url(#${id}-seco)">
    <g ${T}>
      <path d="${CALCO_SILUETA}" fill="${lana}"/>
      <path class="lp-vaso" d="${CALCO_VASO}" fill="${relleno}"/>
      <path d="${CALCO_TINTA}" fill="${tinta}"/>
    </g>
  </g>${hierve ? '</g>' : ''}
</svg>`;
}
