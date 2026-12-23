# Run Johnny Run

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
