import { archivoDe } from '../cuadros';

// ─────────────────────────────────────────────────────────────────────────────
// LA GUÍA DE CADA OBRA (23-dic-2026): lo que se hace en cada etapa, escrito
// viendo la pintura. Las imágenes de las etapas salen de scripts/arda/pasos.py.
// Al agregar una obra: correr ese script y sumar aquí sus cuatro renglones.
// ─────────────────────────────────────────────────────────────────────────────

export const ETAPAS = ['Boceto', 'Fondo', 'Formas', 'Luces'];
export const MINUTOS = [20, 40, 60, 40]; // de cada etapa, desde que empieza la noche

const GUIAS = {
  'girasol-en-azul': ['Un círculo grande al centro y el tallo hasta abajo.', 'Primero todo el azul, con brocha ancha y en cruz.', 'Los pétalos de adentro hacia afuera, en dos amarillos.', 'Semillas a puntitos y un toque claro en cada punta.'],
  'luna-sobre-el-lago': ['La luna arriba y una línea derecha para el agua.', 'Azul verdoso en todo el cielo, más claro cerca de la luna.', 'Las montañas en oscuro y el reflejo bajando en rayitas.', 'Blanco casi seco sobre la luna y las olas del centro.'],
  'noche-sobre-la-estrella': ['Un círculo grande para la rueda y dos patas hasta el piso.', 'El cielo completo en azul noche, sin miedo a tapar el lápiz.', 'Patas y rayos en blanco, del centro hacia la orilla.', 'Puntos amarillos y rosas en el aro: ahí se prende la Estrella.'],
  'bosque-en-otono': ['El camino en curva y dos troncos que se juntan arriba.', 'Manchas naranjas y amarillas; hasta atrás, verde azulado.', 'Los troncos casi negros y el camino en ocre.', 'Hojas sueltas a golpecitos, con la punta del pincel.'],
  koi: ['Dos curvas que se persiguen, una arriba y otra abajo.', 'El agua en verde oscuro, siguiendo la vuelta de los peces.', 'El cuerpo en blanco y encima las manchas naranjas.', 'Escamas, bigotes y ondas finas alrededor.'],
  'atardecer-en-cholula': ['El cerro abajo, la iglesia encima y el Popo detrás.', 'El cielo de naranja a morado, mientras sigue húmedo.', 'La iglesia en amarillo y el cerro en dos verdes.', 'Sombra de un lado de las torres y el sol a la izquierda.'],
  'copas-y-velas': ['Dos copas y una vela: empieza por los óvalos.', 'El fondo en vino, más claro cerca de la flama.', 'El tinto dentro de las copas y la cera de la vela.', 'Brillos blancos en el cristal y la flama hasta el final.'],
  cempasuchil: ['Tres flores: la grande abajo y dos arriba.', 'Morado en el fondo y naranja parejo en las flores.', 'Pétalos en ondas, de la orilla hacia el centro.', 'Orillas amarillas y sombra roja entre pétalos.'],
  'mar-de-noche': ['Una sola curva grande: la ola que se cierra.', 'Azul oscuro en todo y turquesa dentro de la ola.', 'Rayas que siguen la curva, de claro a oscuro.', 'La espuma a golpecitos y las estrellas al final.'],
  'lluvia-en-el-centro': ['La calle, la catedral al fondo y la sombrilla al centro.', 'Cielo morado y las casas en amarillo y rosa.', 'Ventanas, faroles y quien camina con su rebozo.', 'Reflejos en el piso y la lluvia en rayitas.'],
  medusas: ['La campana arriba y los hilos cayendo.', 'Rosa en la campana, sin llegar a la orilla.', 'Tentáculos en rosa y azul, de un solo trazo.', 'El filo en turquesa: con la luz negra se prende.'],
  galaxia: ['Un punto al centro y una espiral que se abre.', 'Morado en los brazos, dejando negro entre ellos.', 'Azul encima, siguiendo la misma vuelta.', 'El centro en amarillo y las estrellas a puntitos.'],
  'calavera-de-luz': ['Un óvalo, dos círculos para los ojos y la quijada.', 'Verde en toda la calavera.', 'Flores en los ojos y en la frente, en rosa.', 'Dientes, puntos y curvas con el pincel más fino.'],
  ondas: ['Una forma chiquita al centro; las demás la repiten.', 'Naranja en una onda sí y otra no.', 'Azul en las que quedaron.', 'El negro entre ondas, con calma: es lo que las separa.'],
};
const TALLER = { nombres: ['Ingredientes', 'Preparar', 'El punto', 'A la mesa'], pasos: ['De dónde viene cada uno y para qué sirve.', 'Cada quien en su estación, con la receta al lado.', 'Se prueba, se corrige y se vuelve a probar.', 'Se sirve, se come y te llevas lo tuyo.'] };

export function guiaDe(n) {
  const a = archivoDe(n.obra.nombre);
  const taller = n.tipo === 'taller';
  return (taller ? TALLER.nombres : ETAPAS).map((nombre, i) => ({
    nombre, texto: taller ? TALLER.pasos[i] : GUIAS[a]?.[i] || '', minutos: MINUTOS[i],
    // la 1 es el boceto y la 4 la obra terminada
    img: i === 0 ? `/arda/cuadros/boceto/${a}.webp` : i === 3 ? `/arda/cuadros/${a}.webp` : `/arda/cuadros/pasos/${a}-${i + 1}.webp`,
  }));
}
// en qué etapa va el grupo según la hora
export function etapaPorHora(ms) {
  let m = ms / 60000;
  for (let i = 0; i < 4; i += 1) { if (m < MINUTOS[i]) return i; m -= MINUTOS[i]; }
  return 3;
}
