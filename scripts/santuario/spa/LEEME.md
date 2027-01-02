# El sauna, el agua fría y los fondos

`jardin.py arma <jardin.blend>` arma el jardín de recuperación de Elite: el barril de madera, las dos tinas blancas, el muro verde y el pasto con losetas. `jardin_foto.py` saca cada foto de ahí y `sale.py` la pasa a `public/santuario/lugares/`. Es lo que se usa hoy en el sitio y en la app.

`spa.py <todo|sauna|agua>` es la versión anterior, el cuarto de piedra de Elite: la tina al frente y el sauna de madera con vidrio atrás. `bodegon.py <abierto|kids|manos>` es equipo sin nadie, con la misma luz, y `sol.py <hyrox|kids|fondo>`, la pared de Cancún con sol y palmas. `finales*.sh` corren todo y `../fotos/fotos.py` lo pasa a `public/santuario/secciones/` y `lugares/`.

`../pase/arte.py` recorta y compone el arte del pase de la billetera (1074 x 1344, tres veces la medida del «poster generic pass» de Apple) con esas mismas fotos.

Todo está hecho en Blender, sin fotos. Las rutas apuntan a la máquina donde se hizo (`/home/claude/persona`).
