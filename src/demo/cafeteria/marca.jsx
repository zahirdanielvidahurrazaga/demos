import { useId } from 'react';
import { PALETA, termoDe } from './datos';
import { CLUB_EN, ISOTIPO, ISOTIPO_CIRCULO, LETRERO, LETRERO_CLUB } from './logo';

// ─────────────────────────────────────────────────────────────────────────────
// MARCA DE BARISTA COFFEE CLUB en código (SVG): el isotipo "U" con su argolla,
// el letrero BARISTA, Larry la alpaca (dibujo de línea, como en su IG) y los
// vasos de cada bebida. Nada de fotos ni dibujos generados: todo vectorial.
// ─────────────────────────────────────────────────────────────────────────────

// Isotipo: la "U" que remata en una argolla, calcada de su foto de perfil (logo.js).
// Con `fondo` va dentro de su círculo, con la U un poco arriba del centro como en el
// original. `grosor` > 9 la engruesa un poco (para tamaños chicos sobre color).
export function Isotipo({ size = 40, color = PALETA.mostaza, fondo = null, grosor = 9, className = '', style }) {
  const c = ISOTIPO_CIRCULO;
  const lado = fondo ? c.r * 2 : 132;
  const x0 = fondo ? c.cx - c.r : ISOTIPO.w / 2 - lado / 2;
  const y0 = fondo ? c.cy - c.r : ISOTIPO.h / 2 - lado / 2;
  const extra = Math.max(0, (grosor - 9) * 2);
  return (
    <svg viewBox={`${x0} ${y0} ${lado} ${lado}`} width={size} height={size} className={className} style={style} aria-hidden="true">
      {fondo && <circle cx={c.cx} cy={c.cy} r={c.r} fill={fondo} />}
      <path d={ISOTIPO.d} fill={color} fillRule="evenodd" stroke={extra ? color : 'none'} strokeWidth={extra} strokeLinejoin="round" />
    </svg>
  );
}

// El letrero BARISTA con "COFFEE CLUB" abajo a la derecha, calcado de su IG (logo.js).
// `alto` ≈ el tamaño de letra de antes. "COFFEE CLUB" va en mostaza salvo que se pida
// un color fijo (ticket impreso, pase sobre el color del termo): entonces va igual.
export function Wordmark({ alto = 28, color = 'currentColor', colorClub, sub = true, className = '' }) {
  const club = colorClub || (color === 'currentColor' ? PALETA.mostaza : color);
  const h = sub ? CLUB_EN.y + LETRERO_CLUB.h : LETRERO.h;
  const k = (alto * 0.82) / LETRERO.h;
  return (
    <svg className={`bc-wordmark ${className}`} viewBox={`0 0 ${LETRERO.w} ${h}`} width={Math.round(LETRERO.w * k)} height={Math.round(h * k)} role="img" aria-label="Barista Coffee Club">
      <path d={LETRERO.d} fill={color} fillRule="evenodd" />
      {sub && <path d={LETRERO_CLUB.d} transform={`translate(${CLUB_EN.x} ${CLUB_EN.y})`} fill={club} fillRule="evenodd" />}
    </svg>
  );
}

// Larry, la alpaca — calcado de su vaso blanco (2-dic): orejas de hoja, copete
// de rizos, cachetes de lana, ojos cerrados felices, sonrisa chueca y cuello
// largo con lana del lado derecho. Trazo de línea uniforme (viewBox 200×280).
export const LARRY_TRAZOS = [
  'M64 102 C53 86 47 62 51 38 C65 46 77 64 82 84', 'M58 58 C61 67 65 74 70 81',
  'M136 102 C147 86 153 62 149 38 C135 46 123 64 118 84', 'M142 58 C139 67 135 74 130 81',
  'M64 104 C56 98 58 86 68 86 C64 76 74 68 82 74 C82 64 96 60 100 68 C104 60 118 64 118 74 C126 68 136 76 132 86 C142 86 144 98 136 104',
  'M74 92 c 2 -6 10 -6 10 1', 'M93 84 c 2 -6 11 -6 11 1', 'M114 92 c 2 -6 10 -6 10 1',
  'M64 104 C56 108 55 118 61 122 C54 127 54 138 61 141 C55 147 56 157 63 160 C62 200 60 236 58 270',
  'M136 104 C144 108 145 118 139 122 C146 127 146 138 139 141 C145 147 144 157 137 161 C144 166 144 176 138 180 C145 186 144 196 138 199 C144 205 143 214 137 217 C141 236 142 252 142 270',
  'M92 150 C95 154 103 154 106 150', 'M99 153 L99 160',
  'M70 156 C72 150 78 150 80 156 C84 172 112 176 121 157',
];
export const LARRY_OJOS = ['M76 133 C79 125 89 125 92 133', 'M108 133 C111 125 121 125 124 133'];
const corazon = (cx, cy) => `M${cx} ${cy + 6} C${cx - 10} ${cy - 1} ${cx - 7} ${cy - 10} ${cx} ${cy - 4} C${cx + 7} ${cy - 10} ${cx + 10} ${cy - 1} ${cx} ${cy + 6} Z`;

// `pose`: 'cara' (la de su vaso) o 'vaso' (con su vaso reusable al lado).
// `guino` = ojos de corazón, como en su post "LARRY'S FAVS".
// `trazo` = cada línea mide 1 (pathLength) para animarla dibujándose con CSS.
export function Larry({ size = 120, color = PALETA.negro, pose = 'cara', guino = false, grosor = 4.2, trazo = false, className = '', style }) {
  const pl = trazo ? 1 : undefined;
  const ancho = pose === 'vaso' ? 270 : 200;
  return (
    <svg viewBox={`0 0 ${ancho} 280`} width={size * ancho / 200} height={size * 1.4} className={className} style={style} aria-hidden="true"
      fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round">
      {LARRY_TRAZOS.map((d) => <path key={d} d={d} pathLength={pl} />)}
      {guino
        ? <><path d={corazon(84, 130)} fill={color} strokeWidth={grosor * 0.6} /><path d={corazon(116, 130)} fill={color} strokeWidth={grosor * 0.6} /></>
        : LARRY_OJOS.map((d) => <path key={d} d={d} pathLength={pl} />)}
      {pose === 'vaso' && (
        <g strokeWidth={grosor * 0.9}>
          <path d="M176 172 L184 262 C184.5 266 187 268 191 268 L235 268 C239 268 241.5 266 242 262 L250 172 Z" />
          <path d="M170 160 C170 154 174 151 180 151 L246 151 C252 151 256 154 256 160 L256 172 L170 172 Z" />
          <path d="M184 151 C186 143 192 140 200 140 L226 140 C234 140 240 143 242 151" />
          <path d={ISOTIPO.d} fill={color} stroke="none" fillRule="evenodd" transform={`translate(197 206) scale(${32 / ISOTIPO.w})`} />
        </g>
      )}
    </svg>
  );
}

// Vaso de cada bebida. v = { tipo: 'frio'|'caliente'|'frappe'|'taza'|'pan', capas, hielo, crema, perlas, jarabe, forma }
export function Vaso({ v, size = 120, logo = true, className = '', style }) {
  const uid = useId().replace(/[:]/g, '');
  if (!v) return null;
  if (v.tipo === 'pan') return <Pan forma={v.forma} size={size} className={className} style={style} />;
  const w = size; const h = size * 1.4;
  if (v.tipo === 'caliente') {
    return (
      <svg viewBox="0 0 100 140" width={w} height={h} className={className} style={style} aria-hidden="true">
        <defs>
          <linearGradient id={`p${uid}`} x1="0" x2="1"><stop offset="0" stopColor="#E9E4DA" /><stop offset=".35" stopColor="#FFFFFF" /><stop offset=".75" stopColor="#F4F0E8" /><stop offset="1" stopColor="#DCD6CA" /></linearGradient>
        </defs>
        <ellipse cx="50" cy="134" rx="30" ry="4" fill="rgba(0,0,0,.14)" />
        <path d="M19 30 L27 131 C27.4 133 29 134 31 134 L69 134 C71 134 72.6 133 73 131 L81 30 Z" fill={`url(#p${uid})`} />
        <path d="M22 66 L78 66 L75.4 100 L24.6 100 Z" fill={v.capas?.[0] || '#8A5C3B'} opacity=".92" />
        {logo && <g transform="translate(36 70) scale(.28)"><path d="M27 33 C25 58 36 73 52 73 C64 73 72 64 72.5 52" fill="none" stroke={PALETA.crema} strokeWidth="10" strokeLinecap="round" /><circle cx="69" cy="42" r="8.4" fill="none" stroke={PALETA.crema} strokeWidth="10" /></g>}
        <path d="M15 22 C15 18 18 16 22 16 L78 16 C82 16 85 18 85 22 L85 30 L15 30 Z" fill="#1C1B1A" />
        <path d="M24 16 C26 10 30 8 36 8 L64 8 C70 8 74 10 76 16 Z" fill="#2A2927" />
        <rect x="40" y="10" width="20" height="3" rx="1.5" fill="#444" />
      </svg>
    );
  }
  if (v.tipo === 'taza') {
    return (
      <svg viewBox="0 0 100 140" width={w} height={h} className={className} style={style} aria-hidden="true">
        <ellipse cx="50" cy="118" rx="40" ry="9" fill="#D9D4CB" />
        <ellipse cx="50" cy="116" rx="34" ry="6" fill="#EDE9E2" />
        <path d="M74 80 C90 80 90 100 74 100" fill="none" stroke="#4A4744" strokeWidth="6" />
        <path d="M22 70 L26 108 C27 113 31 116 36 116 L64 116 C69 116 73 113 74 108 L78 70 Z" fill="#4A4744" />
        <ellipse cx="50" cy="70" rx="28" ry="6" fill={v.capas?.[0] || '#2B170D'} />
        <ellipse cx="46" cy="69" rx="14" ry="2.6" fill="#C08A55" opacity=".7" />
      </svg>
    );
  }
  // frío / frappé: vaso transparente con capas
  const capas = v.capas || ['#8A5C3B'];
  const tope = v.tipo === 'frappe' ? 44 : 40;
  const alto = 134 - tope;
  return (
    <svg viewBox="0 0 100 140" width={w} height={h} className={className} style={style} aria-hidden="true">
      <defs>
        <clipPath id={`c${uid}`}><path d="M17 34 L25 131 C25.4 133 27 134 29 134 L71 134 C73 134 74.6 133 75 131 L83 34 Z" /></clipPath>
        <linearGradient id={`g${uid}`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity=".45" /><stop offset=".18" stopColor="#fff" stopOpacity=".05" /><stop offset=".8" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".3" /></linearGradient>
      </defs>
      <ellipse cx="50" cy="135" rx="30" ry="4" fill="rgba(0,0,0,.14)" />
      <g clipPath={`url(#c${uid})`}>
        <rect x="0" y="30" width="100" height="110" fill="rgba(255,255,255,.35)" />
        {capas.map((c, i) => {
          const y0 = tope + (alto / capas.length) * (capas.length - 1 - i);
          return <rect key={c + i} x="0" y={y0} width="100" height={alto / capas.length + 2} fill={c} />;
        })}
        {capas.length > 1 && capas.slice(1).map((c, i) => {
          const y = tope + (alto / capas.length) * (capas.length - 1 - i - 0.0);
          return <path key={`o${c}${i}`} d={`M0 ${y + alto / capas.length} q 25 -6 50 0 t 50 0 v 6 h -100 z`} fill={c} opacity=".6" />;
        })}
        {v.perlas && Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={28 + (i * 37) % 46} cy={124 - (i % 3) * 5} r="3.6" fill={v.perlas} />)}
        {v.hielo && [[30, 46, 8], [52, 50, -10], [66, 44, 14], [40, 60, 22]].map(([x, y, r]) => (
          <rect key={`${x}${y}`} x={x} y={y} width="15" height="15" rx="3.5" transform={`rotate(${r} ${x + 7} ${y + 7})`} fill="rgba(255,255,255,.42)" stroke="rgba(255,255,255,.6)" strokeWidth="1" />
        ))}
        <rect x="0" y="0" width="100" height="140" fill={`url(#g${uid})`} />
      </g>
      {logo && <g transform="translate(30 76) scale(.4)"><path d="M27 33 C25 58 36 73 52 73 C64 73 72 64 72.5 52" fill="none" stroke={PALETA.negro} strokeWidth="11" strokeLinecap="round" /><circle cx="69" cy="42" r="8.4" fill="none" stroke={PALETA.negro} strokeWidth="11" /></g>}
      {v.tipo === 'frappe' ? (
        <g>
          <path d="M14 34 C14 14 30 4 50 4 C70 4 86 14 86 34 Z" fill="rgba(255,255,255,.4)" stroke="rgba(255,255,255,.75)" strokeWidth="1.4" />
          <path d="M22 34 C20 24 28 20 34 22 C34 14 44 12 48 18 C52 10 64 12 64 20 C72 18 80 24 77 34 Z" fill={v.crema || '#FFF8EC'} />
          {v.jarabe && <path d="M28 26 C36 30 40 22 48 27 C56 31 60 22 70 27" fill="none" stroke={v.jarabe} strokeWidth="3" strokeLinecap="round" />}
          <rect x="47" y="-6" width="6" height="40" rx="3" fill={PALETA.naranja} transform="rotate(8 50 14)" />
        </g>
      ) : (
        <g>
          <rect x="13" y="29" width="74" height="7" rx="3.5" fill="rgba(255,255,255,.55)" stroke="rgba(255,255,255,.85)" strokeWidth="1.2" />
          <rect x="56" y="-4" width="6" height="38" rx="3" fill={PALETA.negro} transform="rotate(10 59 15)" />
        </g>
      )}
    </svg>
  );
}

function Pan({ forma, size, className, style }) {
  const w = size; const h = size * 1.4;
  const tinta = '#3A2417';
  return (
    <svg viewBox="0 0 100 140" width={w} height={h} className={className} style={style} aria-hidden="true">
      <ellipse cx="50" cy="112" rx="44" ry="9" fill="#E6E0D4" />
      <ellipse cx="50" cy="110" rx="38" ry="6.5" fill="#F4F0E8" />
      {forma === 'strudel' && (
        <g>
          <path d="M16 96 C14 82 24 74 40 74 L66 72 C80 72 88 80 86 92 C85 100 78 104 66 104 L32 106 C22 106 17 102 16 96 Z" fill="#D9A15E" stroke={tinta} strokeWidth="2" />
          {[30, 44, 58, 72].map((x) => <path key={x} d={`M${x} 78 q 4 10 0 22`} fill="none" stroke={tinta} strokeWidth="1.6" opacity=".55" />)}
          {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={22 + (i * 29) % 62} cy={78 + (i * 7) % 12} r="1.3" fill="#fff" />)}
        </g>
      )}
      {forma === 'croissant' && (
        <g stroke={tinta} strokeWidth="2" fill="#E0A456">
          <path d="M12 96 C14 86 22 84 28 88 L30 102 C22 104 14 102 12 96 Z" />
          <path d="M88 96 C86 86 78 84 72 88 L70 102 C78 104 86 102 88 96 Z" />
          <path d="M26 86 C30 76 38 74 42 78 L44 104 C36 106 30 104 28 102 Z" fill="#D69443" />
          <path d="M74 86 C70 76 62 74 58 78 L56 104 C64 106 70 104 72 102 Z" fill="#D69443" />
          <path d="M40 78 C44 66 56 66 60 78 L58 106 C52 108 48 108 42 106 Z" fill="#E7B266" />
        </g>
      )}
      {forma === 'muffin' && (
        <g stroke={tinta} strokeWidth="2">
          <path d="M28 82 L32 108 L68 108 L72 82 Z" fill="#E8DCC4" />
          {[36, 44, 52, 60].map((x) => <path key={x} d={`M${x} 84 L${x + 1} 108`} stroke={tinta} strokeWidth="1.2" opacity=".5" />)}
          <path d="M22 84 C20 64 36 54 50 54 C64 54 80 64 78 84 Z" fill="#A9733F" />
          {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={30 + (i * 23) % 40} y={62 + (i * 5) % 16} width="4" height="3" rx="1" fill="#E7C58F" stroke="none" />)}
        </g>
      )}
      {forma === 'rol' && (
        <g stroke={tinta} strokeWidth="2">
          <ellipse cx="50" cy="92" rx="34" ry="16" fill="#C98A4B" />
          <path d="M50 92 m -4 0 a 4 3 0 1 1 8 0 a 9 6 0 1 1 -18 0 a 15 10 0 1 1 30 0 a 22 14 0 1 1 -44 0" fill="none" strokeWidth="2.4" />
          <path d="M26 84 C34 78 44 86 52 80 C60 76 66 84 74 80" fill="none" stroke="#FFF7EA" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

// Termo plano (app, caja, barra): el modelo real (vaso / termo / 40 oz) en su
// color, con su estampa (la "U", Larry o el letrero) y el nombre grabado.
const FORMAS = {
  // cuerpo, zona de estampa (cx, cy, escala) y renglón del nombre
  vaso: { cuerpo: 'M14 44 L24 158 C24.4 161 26.5 163 30 163 L70 163 C73.5 163 75.6 161 76 158 L86 44 Z', cx: 50, cy: 92, k: 1, y: 140 },
  termo: { cuerpo: 'M20 34 L23 158 C23 161 25.5 163 29 163 L71 163 C74.5 163 77 161 77 158 L80 34 Z', cx: 50, cy: 80, k: 0.95, y: 112 },
  jarra: { cuerpo: 'M22 46 L25 112 C25 118 29 121 31 124 L32 158 C32 161 34 163 37 163 L63 163 C66 163 68 161 68 158 L69 124 C71 121 75 118 75 112 L78 46 Z', cx: 50, cy: 80, k: 0.9, y: 108 },
};
function EstampaPlana({ t, cx, cy, k }) {
  if (t.estampa === 'larry') {
    return <g transform={`translate(${cx - 25 * k} ${cy - 31 * k}) scale(${0.25 * k})`}>{[...LARRY_TRAZOS, ...LARRY_OJOS].map((d) => <path key={d} d={d} fill="none" stroke={t.tinta} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />)}</g>;
  }
  if (t.estampa === 'barista') {
    const s = (42 * k) / LETRERO.w;
    return <path d={LETRERO.d} fillRule="evenodd" fill={t.tinta} transform={`translate(${cx - (LETRERO.w * s) / 2} ${cy - (LETRERO.h * s) / 2}) scale(${s})`} />;
  }
  const s = (26 * k) / ISOTIPO.w;
  return <path d={ISOTIPO.d} fillRule="evenodd" fill={t.tinta} transform={`translate(${cx - (ISOTIPO.w * s) / 2} ${cy - (ISOTIPO.h * s) / 2}) scale(${s})`} />;
}
export function TermoPlano({ color = 'jarra-negro', nombre = '', size = 120, className = '', style, contorno = false }) {
  const t = termoDe(color);
  const f = FORMAS[t.modelo] || FORMAS.vaso;
  const uid = useId().replace(/[:]/g, '');
  const brillo = `url(#t${uid})`;
  return (
    <svg viewBox="0 0 100 170" width={size} height={size * 1.7} className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id={`t${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".28" /><stop offset=".22" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".42" stopColor="#fff" stopOpacity="0" /><stop offset=".85" stopColor="#000" stopOpacity=".12" /><stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={`a${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8E9196" /><stop offset=".3" stopColor="#F2F3F4" /><stop offset=".55" stopColor="#B9BCC0" /><stop offset="1" stopColor="#7D8085" />
        </linearGradient>
        <clipPath id={`c${uid}`}><path d={f.cuerpo} /></clipPath>
      </defs>
      <ellipse cx="50" cy="165" rx="32" ry="4.5" fill="rgba(0,0,0,.16)" />
      {t.modelo === 'jarra' && <path d="M22 56 C6 56 4 62 4 84 C4 104 8 110 24 110" fill="none" stroke={t.cuerpo} strokeWidth="7" strokeLinecap="round" />}
      <path d={f.cuerpo} fill={t.cuerpo} />
      {t.modelo === 'termo' && <rect x="0" y="126" width="100" height="40" fill={`url(#a${uid})`} clipPath={`url(#c${uid})`} />}
      <path d={f.cuerpo} fill={brillo} />
      {t.modelo === 'vaso' && (
        <g>
          <path d="M9 36 C9 31 12 29 17 29 L83 29 C88 29 91 31 91 36 L91 45 L9 45 Z" fill={t.tapa} />
          <path d="M19 29 C21 22 26 19 34 19 L66 19 C74 19 79 22 81 29 Z" fill={t.tapa} />
          <path d="M9 36 C9 31 12 29 17 29 L83 29 C88 29 91 31 91 36 L91 45 L9 45 Z" fill={brillo} opacity=".7" />
          <rect x="56" y="21" width="14" height="3.4" rx="1.7" fill="rgba(0,0,0,.22)" />
        </g>
      )}
      {t.modelo === 'termo' && (
        <g>
          <path d="M18 24 C18 20 21 18 25 18 L75 18 C79 18 82 20 82 24 L82 35 L18 35 Z" fill={t.tapa} />
          <path d="M18 24 C18 20 21 18 25 18 L75 18 C79 18 82 20 82 24 L82 35 L18 35 Z" fill={brillo} opacity=".6" />
          <rect x="40" y="20" width="20" height="4" rx="2" fill="rgba(255,255,255,.18)" />
        </g>
      )}
      {t.modelo === 'jarra' && (
        <g>
          <rect x="54" y="2" width="5" height="34" rx="2.5" fill="#D6D8DB" transform="rotate(6 56 20)" />
          <path d="M19 38 C19 33 22 31 27 31 L73 31 C78 31 81 33 81 38 L81 47 L19 47 Z" fill={`url(#a${uid})`} />
        </g>
      )}
      <EstampaPlana t={t} cx={f.cx} cy={f.cy} k={f.k} />
      {contorno && (
        <g fill="none" stroke="#151413" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          {t.modelo === 'jarra' && <path d="M22 52 C6 52 3 60 3 84 C3 106 8 114 24 114" />}
          <path d={f.cuerpo} />
          {t.modelo === 'vaso' && <><path d="M9 36 C9 31 12 29 17 29 L83 29 C88 29 91 31 91 36 L91 45 L9 45 Z" /><path d="M19 29 C21 22 26 19 34 19 L66 19 C74 19 79 22 81 29" /></>}
          {t.modelo === 'termo' && <path d="M18 24 C18 20 21 18 25 18 L75 18 C79 18 82 20 82 24 L82 35 L18 35 Z" />}
          {t.modelo === 'jarra' && <path d="M19 38 C19 33 22 31 27 31 L73 31 C78 31 81 33 81 38 L81 47 L19 47 Z" />}
        </g>
      )}
      {nombre && <text x="50" y={f.y} textAnchor="middle" fontSize="8" letterSpacing="1.4" fill={t.tinta} opacity=".9" style={{ fontFamily: 'var(--bc-texto)', fontWeight: 700 }}>{nombre.toUpperCase().slice(0, 12)}</text>}
    </svg>
  );
}

// Código de barras / QR simplificado para el pase (lo lee el lector USB en la barra).
export function CodigoPase({ codigo = 'BC-0000', size = 140, color = PALETA.negro }) {
  // patrón determinista a partir del código (decorativo; el lector "teclea" el código)
  let h = 0; for (const ch of codigo) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const n = 21; const celdas = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const esq = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    if (esq) continue;
    h = (h * 1103515245 + 12345) >>> 0;
    if ((h >>> 16) % 2) celdas.push([x, y]);
  }
  const ojo = (x, y) => (
    <g key={`${x}${y}`}><rect x={x} y={y} width="7" height="7" fill={color} /><rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" /><rect x={x + 2} y={y + 2} width="3" height="3" fill={color} /></g>
  );
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} width={size} height={size} shapeRendering="crispEdges" aria-label={`Código ${codigo}`}>
      <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#fff" />
      {celdas.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} />)}
      {ojo(0, 0)}{ojo(n - 7, 0)}{ojo(0, n - 7)}
    </svg>
  );
}
