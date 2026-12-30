# Las fotos del sitio de Santuario

El mismo cuerpo de la portada (`../pelicula/`) en otras posturas y otros lugares. Todo es hecho en Blender: no hay fotos ni datos de personas reales. Los cuerpos salen de MakeHuman (CC0).

- `posturas.py`: front lever, arriba de la barra y parada de manos, con las mismas manos y la misma barra. `prepara.py <postura>` hace el cuerpo fino, el short y el pelo. Colgado y dominada son las posturas 1 y 31 de la portada.
- `foto_sitio.py`: la persona sola, sin fondo y con el hueco de la barra, en proyección plana (sin perspectiva) para que la barra de la página siempre case. Va a `public/santuario/camino/`. Si cambia el encuadre (`--ancho --alto --cx --cz`), hay que cambiarlo en `sitio/Camino.jsx`.
- `escena.py <santuario|elite|cancun|agua>`: los lugares, a `public/santuario/lugares/`. `lugar_*.py` son las luces y el escenario; `mujer.py`, `tanque.py` y `prendas.py`, la gente de la clase y su ropa; `camaras.sh` y `grupo.sh`, los encuadres.
- `finales.sh` y `finales2.sh` corren todo (unos 20 minutos en 4 núcleos; el grupo pide más de 8 GB de memoria) y `vuelca.py` lo pasa a webp.

Las rutas apuntan a la máquina donde se hizo (`/home/claude/persona`).

Segunda vuelta (29-dic): `lugar_santuario2.py` es la clase con una sola tira de luz; `simula.py` hace la playera con tela de verdad; `piel_fina.txt` y `ropa_negra.txt` afinan piel y ropa; `finales3.sh` corre todo eso.
