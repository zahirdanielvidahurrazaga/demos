# Los logos y la letra de los títulos

Zahir pidió calcar los logos en vector (29-dic-2026) y mandó una captura de cada uno. Las capturas no están en el repo.

1. `calca.py`: mide las orillas de la captura con precisión de menos de un pixel.
2. `logo.py`, `glifos.py`, `simbolo.py`: las letras grandes, las chicas y la aguja, con medidas limpias. Al compararlas con la captura la diferencia media es menor a 1%.
3. `salida.py`: escribe los SVG, los trazos de `src/demo/santuario/marcas.js` y las letras de la portada (`../pelicula/letras3.json`): SANTUARIO derecha, sin la curva del logo, y con cada letra simétrica por construcción.
4. `letra.py`: «Templo», la letra de los títulos (`public/santuario/letra/templo.woff2`). Es propia: todo el alfabeto, los números y los acentos dibujados con las medidas de las ocho letras del logo (palo 24.2, travesaño 22.8, esquinas de 20.2 × 18.9). Solo tiene mayúsculas.
