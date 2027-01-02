# El letrero de neón

El lema «Build your own temple» como lo tienen colgado en sus muros: neón amarillo de doble línea sobre acrílico transparente, concreto y una banca de madera. Lo usa `sitio/Letrero.jsx` en el cierre del sitio, al abrir la app, al terminar una sesión y como fondo de la historia para compartir.

- `neon.py <si|no> <salida.png> --w 2400 --h 1350 --m 48`: la escena, prendida y apagada. Las letras son tubos dibujados ahí mismo. Usa las piezas de `../spa/`.
- De teléfono: `--w 864 --h 1872 --camara "((0,-7.7,1.35),(0,0,1.42),26.5)"`.
- `sale.py <carpeta> <destino>`: agrega el resplandor y saca los webp: `-h` horizontal, `-v` casi cuadrado y `-p` de teléfono.
