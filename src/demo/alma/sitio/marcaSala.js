// LA SALA EN 3D: dónde está cada reformer en la imagen (0..1). La usan el sitio (SalaRitmo.jsx) y la app (../cama/).
// Se numeran como se leen: del fondo hacia acá, de izquierda a derecha.
// LUGARES sale de lugares.json (scripts/alma/marca/cuarto.py); `h` es la imagen acostada y `v` la parada.
const CENTROS = {
  h: [[0.5416, 0.5838], [0.6025, 0.8327], [0.5686, 0.6942], [0.5196, 0.4939], [0.5013, 0.4192], [0.8565, 0.7852], [0.7961, 0.6567], [0.7475, 0.5535], [0.7077, 0.4688], [0.6744, 0.3981]],
  v: [[0.1902, 0.4676], [0.2187, 0.6624], [0.2033, 0.557], [0.179, 0.3907], [0.1692, 0.324], [0.7038, 0.6335], [0.6497, 0.5325], [0.6037, 0.4466], [0.564, 0.3726], [0.5295, 0.3082]],
};
const ORDEN = [4, 9, 3, 8, 0, 7, 2, 6, 1, 5];
export const LUGARES = { h: ORDEN.map((i) => CENTROS.h[i]), v: ORDEN.map((i) => CENTROS.v[i]) };

// El pedazo de la imagen parada que le toca a cada reformer, en el mismo orden. Las orillas van por el piso, entre uno y otro: así se puede
// pintar uno solo (el tuyo en amarillo, los ocupados del color del piso) sin tocar a los de junto.
export const PEDAZOS = [
  [[0.0302, 0.2952], [0.2569, 0.2892], [0.3791, 0.2787], [0.3983, 0.3425], [0.0302, 0.3492]],
  [[0.3791, 0.2787], [1, 0.269], [1, 0.3192], [0.396, 0.335]],
  [[0.0302, 0.3492], [0.3983, 0.3425], [0.4195, 0.413], [0.0302, 0.4235]],
  [[0.396, 0.335], [1, 0.3192], [1, 0.3867], [0.417, 0.4047]],
  [[0.0302, 0.4235], [0.4195, 0.413], [0.4429, 0.491], [0.0302, 0.509]],
  [[0.417, 0.4047], [1, 0.3867], [1, 0.4655], [0.4409, 0.4842]],
  [[0.0302, 0.509], [0.4429, 0.491], [0.4709, 0.584], [0.0302, 0.6065]],
  [[0.4409, 0.4842], [1, 0.4655], [1, 0.5555], [0.4695, 0.5795]],
  [[0.0302, 0.6065], [0.4709, 0.584], [0.511, 0.7175], [0.0302, 0.7175]],
  [[0.4695, 0.5795], [1, 0.5555], [1, 0.7175], [0.511, 0.7175]],
];
// Cómo se distingue el tapiz (lo que cambia de color) del piso en cada ritmo, el brillo que trae y el color del piso.
export const TAPIZ = {
  soltar: { canal: 0, de: 0.47, a: 0.6, luz: 0.43, piso: [0.96, 0.6, 0.71] },
  fluir: { canal: 1, de: -0.15, a: 0.2, luz: 0.68, piso: [0.25, 0.31, 0.87] },
  activar: { canal: 2, de: 0.42, a: 0.54, luz: 0.68, piso: [0.47, 0.13, 0.22] },
};
export const AMARILLO = [1, 0.8235, 0.247];
