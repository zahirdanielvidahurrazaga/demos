// ─────────────────────────────────────────────────────────────────────────────
// ESTUDIOS DE DEMOSTRACIÓN
//
// Cada entrada es una maqueta de venta: se abre en /demo/<clave> y la app se
// pinta entera con esa marca, sin tocar Supabase ni pedir cuenta.
//
// Para armar la demo de un prospecto: copia un bloque, cambia nombre, colores y
// horario (el horario real sale de su Instagram — es lo que hace que la demo
// convenza), y mándale el link.
//
// ⚠️ Las demos con el nombre y logo de un estudio REAL son maquetas de venta,
// no su producto. Van siempre con `esReal: true` para que la pantalla muestre
// el sello de "maqueta preparada por…" y la página se marque como noindex.
// ─────────────────────────────────────────────────────────────────────────────

import portadaPase from './imagenes/portada-pase.jpg';
import portadaMembresia from './imagenes/portada-membresia.jpg';
import portadaGaleriaEventos from './imagenes/portada-galeria-eventos.jpg';
import portadaCumpleTarjeta from './imagenes/portada-cumple-tarjeta.jpg';
import logoAlma from './imagenes/logo-alma-marca.png';

// Portadas de Alma mientras no hay fotos del estudio: su onda, repetida, en dos colores de la marca.
const ondasDemo = (fondo, trazo, vueltas) => {
  const una = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${(i / 80) * 460 - 20} ${(22 * Math.sin((i / 80) * Math.PI * 2 * vueltas)).toFixed(1)}`).join('');
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="500" viewBox="0 0 420 500"><rect width="420" height="500" fill="${fondo}"/><g fill="none" stroke="${trazo}" stroke-width="13" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<path d="${una}" transform="translate(0 ${k * 62 + 4})"/>`).join('')}</g></svg>`);
};

export const ESTUDIOS_DEMO = {

  // La demo permanente y sin riesgo: estudio inventado. Es la que se puede
  // poner en el portafolio y mandar sin pensarlo dos veces.
  alma: {
    esReal: false,
    nombre: 'Studio Alma',
    nombreMayusculas: 'STUDIO ALMA',
    nombrePanel: 'Panel Alma',
    giro: 'Pilates Reformer',
    // App de clienta propia (no la de Be Fit): Inicio con foto + vidrio,
    // Clases, Yo y pase. Ver src/demo/alma/.
    appClienta: 'alma',
    nombreCafeteria: 'Café Alma',
    nombreNutricion: 'Alma Nutrición',
    prefijoContrasena: 'Alma',
    ciudad: 'Puebla',
    // ⚠️ La paleta de una maqueta tiene que respetar la LUMINOSIDAD de la de
    // fábrica, no solo el tono: el CSS asume texto oscuro sobre --primary
    // (en Be Fit Lab es un naranja claro). Un verde oscuro deja los textos de
    // las tarjetas de clase ilegibles, aunque el color por sí solo se vea bien.
    // Paleta «A tu ritmo» (28-dic-2026, la escogió Zahir; ver src/demo/alma/app.css): papel, tinta vino oscuro,
    // azul para lo que se toca y rosa de acento. El azul de aquí es un punto más claro que el de fluir (#394ee1)
    // porque Be Fit le pone encima letra blanca en unos lados y oscura en otros.
    colores: {
      primario: '#4F62EE',
      primarioTenue: '#394EE1',
      primarioVivo: '#2A3BC0',
      acento: '#FFA4B9',
      fondo: '#FFFAF3',
      fondoSuave: '#F3ECE1',
      textoTenue: '#75545F',
      // No son tokens de Be Fit: los aplica Demo.jsx sobre --on-surface.
      texto: '#2F0B1A',
      textoSuave: '#75545F',
      // Letras que la app pinta con el primario, un tono más oscuro.
      textoPrimario: '#394EE1',
      primarioRgb: 'rgb(79, 98, 238)',
    },
    // Colores que Be Fit Lab trae escritos a mano (no son variables) y que la
    // maqueta cambia en la página: ver src/demo/recolorearDemo.js.
    reemplazos: {
      '#FF914D': '#4F62EE', // naranja de marca → azul
      '#E68245': '#394EE1',
      '#FF6B00': '#2A3BC0',
      '#FF7A5A': '#FFA4B9', // coral del halo de reserva → rosa
      '#E07A9C': '#394EE1', // rosa de los degradados → azul: quedan parejos
      '#C2456E': '#7A2A38', // rosa de regalos → vino
      '#FFD4BA': '#FFD9E1', // durazno claro → rosa claro
      '#3B82F6': '#4F62EE', // azul "Preparando" del mostrador
      '#16A34A': '#2A3BC0', // verde "Listos"
      '#F4EFE9': '#F3ECE1',
      '#FAF8F5': '#FFFAF3', // papel y tinta de la cafetería
      '#2B211C': '#2F0B1A',
      '#1A1C1E': '#2F0B1A', // carbón → tinta
      '#2C302E': '#4A1E2D',
      '#16181A': '#2F0B1A', // historia oscura del horario
      '#2D2928': '#551022',
      // Segunda familia de naranjas de Be Fit (Mi cuenta, Ajustes, avatar,
      // barras de "Tu semana", Nutrición…). Los rojos y ámbar de error/aviso
      // NO van aquí: son semánticos y se quedan.
      '#FF8B42': '#4F62EE',
      '#EA7A3B': '#394EE1',
      '#E8A56B': '#4F62EE',
      '#FF7A00': '#2A3BC0',
      '#E6722B': '#394EE1',
      '#E8643C': '#D9361A',
      '#F2855F': '#FFA4B9',
      '#C75D3A': '#7A2A38',
      '#8A4A16': '#7A2A38',
      '#7E562E': '#551022',
      '#EEBA89': '#FFA4B9',
      '#FFC79E': '#FFD9E1',
      '#FFB37A': '#FFA4B9',
      '#FFB085': '#FFA4B9',
      '#FFD194': '#FFD9E1',
    },
    // El acento (rosa) es claro: los degradados con letra blanca terminan en
    // el azul vivo en vez de en rosa. Ver Demo.jsx.
    degradadoOscuro: true,
    // Panel de Dirección en claro, no en carbón. Ver Demo.jsx.
    panelClaro: true,
    marca: { logo: logoAlma },
    // Vacías a propósito: la maqueta no tiene app publicada, y heredar las de
    // fábrica mandaría a la prospecta a descargar la app DE BE FIT LAB.
    tiendas: { appleId: '', bundleId: '', appStore: '', playStore: '', applePayMerchantId: '' },
    coloresOscuro: {
      primario: '#7FA394',
      primarioTenue: '#6B8D7E',
      primarioVivo: '#5C7F70',
      acento: '#232B27',
      fondo: '#121614',
      fondoSuave: '#1A201D',
      textoTenue: '#A8B2AC',
    },
    // Coaches, horario, clases, clientas y menú viven en la base de
    // DEMOSTRACIONES (supabase/demos/02_demo_reset.sql), no aquí: la maqueta
    // corre con la app real. Aquí solo va lo que cambia de marca a marca.
    // ⚠️ Las portadas de "Explora" tienen que venir de aquí: las de fábrica son
    // FOTOGRAFÍA DE BE FIT LAB (hay un gorro con su logo bien visible) y
    // enseñarle a otra dueña la marca de su competencia hunde la venta.
    // TODAS las fotos, no solo las tarjetas: la app usa fotografía del estudio
    // en la tarjeta de membresía, el pase de clase, Comida, Evolución y la
    // agenda. Heredarlas le enseñaría a la prospecta el estudio de Be Fit Lab.
    portadas: {
      cafeteria: ondasDemo('#ffa4b9', '#d9361a', 1.5),
      cumpleanos: ondasDemo('#7a2a38', '#ffa4b9', 5),
      eventos: ondasDemo('#394ee1', '#ffb0c2', 2.5),
      membresia: portadaMembresia,
      pase: portadaPase,
      nutricion: ondasDemo('#f3ece1', '#d9361a', 1.5),
      progreso: ondasDemo('#394ee1', '#ffb0c2', 2.5),
      evolucion: ondasDemo('#394ee1', '#ffb0c2', 2.5),
      meta: ondasDemo('#7a2a38', '#ffa4b9', 5),
      coach: ondasDemo('#ffa4b9', '#d9361a', 2.5),
      agenda: ondasDemo('#394ee1', '#ffb0c2', 2.5),
      cafeteriaPromo: ondasDemo('#d9361a', '#ffa4b9', 1.5),
      galeriaEventos: portadaGaleriaEventos,
      // Foto de la tarjeta de cuenta regresiva de Cumpleaños (en vez del collage
      // de papel kraft de Be Fit). La aplica Demo.jsx con estilos inyectados.
      cumpleTarjeta: portadaCumpleTarjeta,
    },
    modulos: {
      cafeteria: true,
      eventos: true,
      cumpleanos: true,
      nutricion: true,
      evolucion: true,
      fotosProgreso: true,
      insignias: true,
      wallet: false,
      salud: false,
    },
  },
};

// Claves viejas que siguen abriendo la maqueta: el estudio de ejemplo se llamó
// "Estudio Vera" y ese link pudo haberse mandado ya.
const ALIAS = { vera: 'alma' };

export function estudioDemo(clave) {
  const k = String(clave || '').toLowerCase();
  return ESTUDIOS_DEMO[ALIAS[k] || k] || null;
}
