// ─────────────────────────────────────────────────────────────────────────────
// LA LETRA — Fredoka para títulos y Nunito para textos (la escogió Zahir el
// 28-dic-2026). Se cambia aquí y cambia en toda la demo, también en el castillo.
// Las dos son de licencia libre y traen acentos, ñ, ¿ y °. Los títulos chicos van
// con `--cc-peso2`, más gruesos, para que no se vean delgados.
// ─────────────────────────────────────────────────────────────────────────────
const TITULO = "'Fredoka', 'Arial Rounded MT Bold', sans-serif"; const PESO = 600; const PESO_CHICO = 700; const TEXTO = "'Nunito', 'Avenir Next', system-ui, sans-serif";
const PIDE = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Nunito:wght@600;700;800;900&display=swap';

export const fuente = (px, chica = false) => `${chica ? PESO_CHICO : PESO} ${px}px ${TITULO}`;   // para los lienzos
export const cargarLetra = () => Promise.all([document.fonts?.load(fuente(40), 'Cri'), document.fonts?.load(fuente(40, true), 'Cri')]);

// La pide y la reparte a toda la demo, ventanas incluidas. Regresa cómo quitarla.
export function ponerLetra() {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = PIDE;
  const s = document.createElement('style'); s.textContent = `.cc, .cc-capa { --cc-titulo: ${TITULO}; --cc-peso: ${PESO}; --cc-peso2: ${PESO_CHICO}; --cc-aire: -.005em; --cc-texto: ${TEXTO}; }`;
  document.head.append(l, s); return () => { l.remove(); s.remove(); };
}
