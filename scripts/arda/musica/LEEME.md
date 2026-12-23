# La canción de la casa

Una sola canción (16 compases en fa, 84 pulsos por minuto, con swing) que cada sala del
pabellón toca a su manera. La firma son cuatro notas con el nombre de la casa:
**A·R·D·A = la-re-re-la**, larga-corta-larga-corta («CA-sa AR-da»). Caben en todos los
acordes, por eso puede sonar encima de cualquier compás.

| Pista | Dónde suena |
|---|---|
| `contrabajo` · `escobillas` · `piano_casa` | la puerta (tapada, como desde la calle) y el mirador |
| `escobillas` al frente · `contrabajo` · `piano_arte` | Noche de Arte |
| `neon` (sintetizada, mismos acordes y misma firma) | Noche Neón, después del apagón |
| `cocina` (cajón, bongó, tabla, cuchillo, cazuela, molcajete) · `contrabajo` | Talleres |
| `privada` (piano solo y contrabajo con arco) | Terraza privada y el calendario |
| `firma` | al entrar con sonido |
| `notas` | pintar el bastidor (8 notas) y la firma suelta (segundo 16): Estrella y reserva confirmada |

## Volver a grabarla

```bash
python3 cancion.py <muestras en wav> <salida>          # todas las pistas, ~20 s en la M1
python3 cancion.py <muestras> <salida> contrabajo      # solo una
python3 empaca.py  <salida> ../../../public/arda/musica  # .m4a + latido.json (las luces)
```

- `cancion.py` = la partitura y quién la toca · `instrumentos.py` = piano, contrabajo, batería y el cuarto donde suenan · `empaca.py` = lo que carga el sitio.
- Cuánto suena cada pista en cada sala: `SALAS` en `src/demo/arda/versiones/sonido.js`.
- Necesita numpy, scipy y ffmpeg con `aac_at` (Mac).

## De dónde salen los instrumentos (libres para uso comercial, sin crédito obligatorio)

| Instrumento | Colección | Licencia |
|---|---|---|
| Contrabajo (pizzicato y arco) | [Meatbass, de Karoryfer Lecolds](https://github.com/sfzinstruments/karoryfer.meatbass) | CC0 1.0 |
| Escobillas, cajón, bongó, platillos | [Swirly Drums, de Karoryfer Samples](https://github.com/sfzinstruments/karoryfer.swirly-drums) | CC0 1.0 |
| Piano | [Splendid Grand Piano (muestras de AKAI)](https://github.com/sfzinstruments/SplendidGrandPiano) | dominio público |

El cuchillo, la cazuela, las copas y toda la Noche Neón están sintetizados aquí. La melodía y
los arreglos son nuestros. Las muestras (~170 MB) no van en el repo: se bajan de esos tres
repositorios y se pasan a wav de 44.1 kHz en `bajo/{pizz,arco}`, `escobillas/<carpeta>` y `piano/`.
