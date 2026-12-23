# Run Johnny Run

Versión 1.0

Juego de plataformas infinito en pixel art para el navegador. Las islas avanzan de derecha a izquierda y Johnny tiene que saltar de una a otra sin caer al mar. Hay 3 vidas y gana quien más tiempo aguanta.

## Controles

| Acción | Teclado | Táctil |
| --- | --- | --- |
| Saltar (mantener pulsado salta más alto) | Espacio | Tocar la pantalla |
| Pausa | P o Esc | Botón de pausa |
| Música y efectos | M | Botón de sonido |

## Cómo ejecutarlo

Abre `index.html` en el navegador. No hay que instalar ni compilar nada: todo el juego está en ese archivo. Solo la tipografía se carga de Google Fonts.

## Ajustar la dificultad

Los valores están al principio del script de `index.html`: vidas (`LIVES`), velocidad (`SPEED_MIN`, `SPEED_MAX`), ritmo al que acelera (`RAMP`) y salto (`GRAVITY`, `JUMP`).

## Música

La melodía es original y suena con Web Audio, sin archivos de sonido. Las notas están en `TUNE`, los acordes en `CHORDS` y el volumen en `MUSIC`.

## Marcador

Al terminar la partida se firma el tiempo con 3 letras, como en las recreativas. La tabla es compartida y la sirve `/api/scores` en el mismo dominio:

- `GET /api/scores?game=runjohnnyrun` devuelve los 10 mejores tiempos.
- `POST /api/scores` guarda `initials`, `time_ms`, `version` y `run_id`. La fecha la pone el servidor.

Si el servicio no responde, el juego funciona igual, pero sin tabla. La versión está en `VERSION`, al principio del script.
