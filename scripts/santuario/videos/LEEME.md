# Videos de ejercicios

El mismo atleta 3D de la portada (`../persona`) haciendo los 19 ejercicios de la app. No sale nadie real.

1. `poses.py`: cada ejercicio como dos o más posturas, la cámara y el aparato.
2. `ve.py <ejercicio> 0 .5 1`: hoja rápida para revisar la postura sin foto.
3. `prep.py <ejercicio> 20`: cuerpo, short y pelo de cada cuadro.
4. `graba.py <ejercicio> todos`: la foto de cada cuadro en Cycles (Blender como módulo de Python).
5. `graba.py <ejercicio> fondo`: el estudio solo; con eso `arma.py` apaga las orillas del cuadro.
6. `arma.py <ejercicio>`: cuadros intermedios, ritmo, mp4, webm y portada en `public/santuario/ejercicios`, y la lista `clips.js`.

Los cuadros intermedios los hace `exacto.py`: arma la postura de ese instante, ve qué punto de la piel cae en cada pixel y trae su color de las dos fotos más cercanas. Necesita la cámara del ejercicio en `cam/<ejercicio>.npz`. Los cuatro que cargan algo o se cuelgan de anillas (`CARGA` en `arma.py`) siguen con flujo óptico.
