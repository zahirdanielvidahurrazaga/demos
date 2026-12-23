// Los cuadros de la temporada (22-dic): cada título tiene SU pintura (óleo en
// Arte, fluorescente en Neón, el platillo en Taller), hechas con Codex. El archivo
// es el nombre de la obra sin acentos ni espacios; al agregar una obra en
// datos.js, súmala aquí y corre scripts/arda/bocetos.py (saca su boceto a lápiz y
// las copias chicas). Si no está, sale el cuadro automático de piezas.jsx.
export const CUADROS = new Set([
  'girasol-en-azul', 'luna-sobre-el-lago', 'noche-sobre-la-estrella', 'bosque-en-otono', 'koi', 'atardecer-en-cholula',
  'copas-y-velas', 'cempasuchil', 'mar-de-noche', 'lluvia-en-el-centro',
  'medusas', 'galaxia', 'calavera-de-luz', 'ondas',
  'ramen-oriental', 'casitas-de-jengibre', 'merengue-navideno', 'pasta-fresca-a-mano', 'chocolate-de-metate', 'mole-poblano',
  'sushi-en-casa', 'pan-de-muerto',
]);
export const archivoDe = (nombre) => nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
