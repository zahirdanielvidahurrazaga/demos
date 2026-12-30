# La película de la portada de Santuario

**Lo que se usa hoy (desde el 29-dic-2026, 21:00):** la portada fija. La palabra es una foto quieta con las letras del logo y la persona va encima, en 71 posturas sin fondo. Se hace con `tandas2.sh` (`portada2.py`, que cambia letras, cámara y luces de `anima.py`; unos 30 minutos) y se empaca con `empaca2.py <h|v> quietas` y `empaca2.py <h|v> persona`, que dejan `public/santuario/portada/` y `src/demo/santuario/portadas/pelicula/guion.js`. Con `SIMBOLO=440` sale la foto con la aguja del logo arriba de la palabra. Lo de abajo es cómo se hizo la persona y la versión anterior, la de la cámara que se alejaba (está en el commit fd8ea75).

La portada no es 3D en vivo: son cuadros ya hechos que `src/demo/santuario/portadas/pelicula/` pinta en un lienzo según el tiempo (la dominada) y según cuánto se baja (la cámara). Así se ve igual en una compu o en un teléfono.

Las rutas de los archivos `.py` apuntan a la máquina donde se hizo (`/home/claude/persona`). Piden Blender como módulo (`bpy` 5.x), numpy, scipy, opencv, OpenEXR, opencolorio y Pillow. No hay fotos ni datos de personas reales: el cuerpo sale de MakeHuman (CC0) y la piel de fotos CC0.

Orden:

1. `../persona/` hace el cuerpo, los músculos, la dominada y el short.
2. `mapa.py`, `textura.py`, `musculos.py`, `fino.py`, `prep.py`, `pelo.py`: piel, poros, sudor y pelo. `letras.py` → `letras2.json`: las letras (Teko con esquinas cortadas; Mona Sans muy ancha).
3. `prep_anim.py` y `pelo_anim.py`: las 36 posturas, de colgado a arriba. `hornea.py`: la piel en tres imágenes, para que cada cuadro cueste menos.
4. `anima.py <h|v> <cerca|viaje|elite|lejos|suelto|fondo> <cuadros>`: los cuadros. `h` es acostado (1600×900) y `v` parado (810×1440). `tandas.sh` las corre todas: unas 3 horas en 4 núcleos.
5. `teje.py`: junta cada cuadro con sus vecinos siguiendo la piel punto por punto. El ruido se va y los poros se quedan. `medio.py`: arma el cuadro de en medio, para que la dominada corra a 50 por segundo. `limpia.py` llama al limpiador de ruido que ya trae Blender. `tono.py`: baja los brillos de la piel y les da color (salían blancos, como yeso, sobre todo en el codo derecho).
6. `empaca.py <h|v> <cerca|viaje|elite|quietas|lejos>`: los paquetes de `public/santuario/pelicula/`. `tejedor.sh` corre 5 y 6 conforme acaban las tandas.

Para revisar sin navegador (Node y `@napi-rs/canvas`): `hoja.mjs` saca una hoja de momentos, `tiempo.mjs` comprueba que la postura no brinque al cambiar de tramo y `clip.mjs` graba un video con los textos encima.
