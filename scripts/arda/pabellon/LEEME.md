# El pabellón de Casa Arda: cómo se hacen las salas 3D

El sitio **no calcula luces en vivo**. Cada sala se arma y se ilumina en Blender (Cycles), se
«hornea» una vez y la página solo la pinta. Por eso se ve como fotografía, pesa poco (≈3 MB en
compu, ≈2 MB en celular) y corre a 60 cuadros en una M1 a resolución Retina.

En vivo solo queda lo que se mueve o se toca: tablillas de la puerta, atún, tu bastidor, focos y
velas, vapor, polvo, hojas del primer plano, ciudad, cielo, volcanes y la Estrella.

## Qué hay aquí

| Archivo | Para qué |
|---|---|
| `salas.py` | Qué hay en cada sala y cómo se ilumina. **Aquí se cambia la decoración y la luz.** |
| `reparto.py` | Quién está en cada sala: lugar, ropa, peinado, pose. **Aquí se cambia la gente.** |
| `piezas.py` | Materiales, muebles, utilería, focos y velas |
| `personas.py` | Arma y posa a la gente con MPFB |
| `escenario.py` | Vista previa de una sala montada sobre la ciudad del sitio |
| `hornea.py` · `empaca.py` | Calcula la luz · la deja en AVIF/WebP para la página |
| `tintas.py` · `entinta.py` | Vuelve a retratar a la gente · la pinta de UNA sola tinta por sala (los sueños de Tiana). **Aquí se cambian los colores de la gente** (`SALAS` en `entinta.py`) |
| `hornear.sh` | Los cuatro pasos anteriores de corrido |
| `galeria.py` | El muro de la familia: un tramo del pasillo (arco, cuadro, lámpara y ventana) que la página repite. **Aquí se cambia la galería.** |
| `galeria_tex.py` · `galeria_pareja.py` · `galeria_empaca.py` | Ladrillo, duela y talavera · la pareja del balcón · lo deja todo listo para la página |
| `galeria.sh` | La galería completa de corrido |
| `placas.mjs` | Retrata la ciudad del propio sitio: el balcón de la galería, los fondos de las vistas previas y, con `--app`, los de la página de la app |
| `desenfoque.py` | Pasa esos retratos por la lente (fondo de `?rol=app` en compu). **Aquí se cambia qué tan fuera de foco va.** |
| `cielos.py` | Los dos cielos (noche y atardecer) |
| `volcanes.py` | El Popo y el Izta con su silueta real vista desde la terraza |
| `hojas.py` | Las hojas fuera de foco del mirador |
| `tex/` | Pinturas de los caballetes, corazones del muro, tapete, madera, pizarrón |

En el sitio lo leen `horneado.js` (salas), `pasillo3d.js` (galería), `mundoPuebla.js` (cielos y
volcanes), `primerPlano.js` (hojas) y `motorPabellon.js` (cámara y todo lo vivo), en
`src/demo/arda/versiones/`.

## Preparar otra computadora (una vez)

1. Blender 5.2 LTS, `cwebp` (`brew install webp`), Node 22, Chrome y Python 3 con `numpy`, `scipy` y
   `pillow` 11.3 o más nuevo (es el que guarda AVIF). Para `desenfoque.py`, además `opencv-python` y `ffmpeg`.
2. Una carpeta de trabajo **fuera del repo**, por ejemplo `~/arda-horno`.
3. `python3 utileria.py ~/arda-horno/utileria` baja los muebles de Poly Haven (≈60 MB).
4. La gente: con `BLENDER_USER_RESOURCES=~/arda-horno/recursos` abierto en Blender, instalar la
   extensión **MPFB 2.0.18** (extensions.blender.org) y cargarle estos paquetes, todos `_cc0`, de
   `files2.makehumancommunity.org/asset_packs/<paquete>/<paquete>_cc0.zip`:
   `makehuman_system_assets`, `hair01`, `dress01`, `pants01`, `shirts01`, `shoes01`, `suits01`, `poses01`.
5. Las placas de la ciudad, con el sitio corriendo en local (`npm run dev`). Si pide código, se le pasa tu link personal:

   ```bash
   node placas.mjs "http://localhost:5173/eventos/arda?rol=sitio" ~/arda-horno --entra=http://localhost:5173/d/TUCODIGO
   ```

En Windows o con otra tarjeta: `escenario.py` pide `METAL`; ahí se cambia a `OPTIX` o `CUDA`.

## Hornear

```bash
./hornear.sh ~/arda-horno 24 1024 mirador       # prueba (≈1 min por sala en la M1)
./hornear.sh ~/arda-horno 40 2048 puerta entrada mirador arte neon taller privada   # final (≈25 min)
```

Las cámaras de `TOMAS` (`salas.py`) son las mismas de `motorPabellon.js`: desde ahí se calculan los
brillos y se retrata a la gente. Si se mueve una, se cambia en los dos lados y se hornea esa sala.

Al terminar, **subir `VERSION` en `horneado.js`**: si no, quien ya entró se queda con lo viejo.
Una sala a la vez: dos Blender juntos en 8 GB de memoria se atoran.

**Cambiar solo los colores de la gente** (sin Blender, si ya está horneada la sala):

```bash
python3 entinta.py ~/arda-horno/horneado arte
python3 empaca.py ~/arda-horno/horneado ../../../public/arda/pabellon arte --solo=tinta
```

`?gente=color` en la página enseña a la gente con su ropa de color, para comparar.

## La galería (El muro de la familia)

```bash
./galeria.sh ~/arda-horno 16 1024      # prueba (≈2 min en la M1)
./galeria.sh ~/arda-horno 64 2048      # final
```

Al terminar, **subir `VERSION` en `pasillo3d.js`**. Cada luz se hornea por separado y en blanco: por eso
en la página se prenden una tras otra y las de Neón salen violeta sin hornear de nuevo.

Las patas de la Estrella se esconden detrás de dos techos de la placa `ciudad` (`F_TECHOS` en
`pasillo3d.js`, medidos a mano). Si la placa sale de otro lugar o con otro lente, hay que volver a medirlos.

**Probar sin tocar lo que usa el sitio:** `ARDA_SALE=~/prueba ./galeria.sh …` (también con `hornear.sh`).

## El fondo de la página de la app (`?rol=app` en compu)

```bash
node placas.mjs "http://localhost:5173/eventos/arda?rol=sitio" ~/arda-horno --app --entra=http://localhost:5173/d/TUCODIGO
python3 desenfoque.py ~/arda-horno      # deja todo en public/arda/app (≈35 KB lo que se baja)
```

Son fotos, no 3D: la ciudad a tres horas y el aro de luces de la Estrella. El aro va en blanco y con
transparencia; sus colores los pone la página con los de la obra que se está viendo (`app/luz.js`).

## Otras piezas

```bash
python3 volcanes.py <carpeta de trabajo> ../../../public/arda/pabellon
python3 cielos.py <carpeta con los .hdr> ../../../public/arda/pabellon
```

## Licencias

- Muebles, plantas, maderas y cielos: **Poly Haven, CC0**. Cielos: `kloppenheim_07_puresky` y `the_sky_is_on_fire`.
- Gente, ropa y peinados: **MakeHuman/MPFB, CC0** (solo los paquetes `_cc0`; no usar los `_ccby`).
- Relieve de los volcanes: **Terrain Tiles en AWS** (SRTM de la USGS; INEGI, Continental relief, 2016). Crédito en el pie del sitio.
- Ciudad: © colaboradores de **OpenStreetMap**, ODbL. Crédito en el pie del sitio.
- Pinturas de los caballetes: las hizo Codex para esta demo.
