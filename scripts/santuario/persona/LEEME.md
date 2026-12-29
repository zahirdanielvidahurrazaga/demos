# La persona que hace dominadas (portada de Santuario)

Con esto se hizo `public/santuario/dominada.bin`, las luces `luz-*.webp` y los contornos de `portadas/barra/letras.json`. No hace falta correrlo para usar la página.

**Modelo base:** malla, formas y esqueleto de MakeHuman, licencia CC0 (dominio público, uso comercial libre, sin crédito obligatorio). Se tomaron del paquete `anny` 0.6.2 de PyPI, carpeta `anny/data/mpfb2`; se copia aquí como `mpfb2/`. No es una persona real.

**Orden** (Python con numpy y scipy; los marcados con B usan `bpy`, el Blender de PyPI; `une_letras.py` usa shapely):

1. `escultura.py`: arma el cuerpo de atleta y esculpe el músculo.
2. `ciclo.py`: el ciclo de la dominada, con el retraso de las piernas.
3. `ropa_in.py`, `ropa.py` (B): el short con tela simulada.
4. `oc_in.py`, `oclusion.py` (B): las sombras propias en tres alturas.
5. `empaca.py`: resume el movimiento en unas cuantas formas base y escribe `dominada.bin`.
6. `node trazos.mjs`, `une_letras.py`: las letras.
7. `piso.mjs` (con un empaquetador, por los JSON), `luzpiso.py PALABRA h|v ancho alto muestras` (B), `luzweb.py`: la luz del piso y el muro.

**Qué mover:** la postura está en `pose.py` (`coloca`), el ritmo en `ciclo.py` (`u_de`), los músculos en `musculo.py`. La cámara, los colores y el paso a Elite están en `portadas/barra/escena3d.js`.
