// LA LETRA QUE SE ESTIRA. Archivo tiene un eje de ancho (62 a 125): angosta es Santuario, ancha es Elite. `cabe()` busca el ancho exacto para
// que una palabra llene el espacio que le deja la línea de luz, sin cambiar de altura.
const URL_ = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap';
export function cargarLetra() {
  if (document.getElementById('sn-letra')) return;
  const l = document.createElement('link'); l.id = 'sn-letra'; l.rel = 'stylesheet'; l.href = URL_; document.head.appendChild(l);
}
export const lista = () => (document.fonts?.load ? Promise.all([document.fonts.load("900 40px 'Archivo'"), document.fonts.ready]).catch(() => null) : Promise.resolve());

const PUNTOS = [62, 75, 87, 100, 112, 125];
const medidas = new Map();
export function medir(texto, peso = 900) {
  const llave = `${texto}|${peso}`; if (medidas.has(llave)) return medidas.get(llave);
  const s = document.createElement('span'); s.textContent = texto;
  s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${peso} 200px/1 'Archivo',sans-serif;letter-spacing:-.01em`;
  document.body.appendChild(s);
  const m = PUNTOS.map((w) => { s.style.fontStretch = `${w}%`; s.style.fontVariationSettings = `'wdth' ${w}`; return s.getBoundingClientRect().width / 200; });
  s.remove(); if (document.fonts?.check?.("900 40px 'Archivo'")) medidas.set(llave, m);
  return m;
}
// → { ancho: eje, escala: lo que falte o sobre cuando el eje ya no alcanza }
export function cabe(m, px, alto) {
  const quiero = px / alto;
  if (quiero <= m[0]) return { eje: 62, escala: quiero / m[0] };
  for (let i = 1; i < m.length; i++) if (quiero <= m[i]) return { eje: PUNTOS[i - 1] + (PUNTOS[i] - PUNTOS[i - 1]) * ((quiero - m[i - 1]) / Math.max(1e-6, m[i] - m[i - 1])), escala: 1 };
  return { eje: 125, escala: 1 };
}
