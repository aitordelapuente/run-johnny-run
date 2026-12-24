# Run Johnny Run

![Run Johnny Run](og.png)

Versión 1.25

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

Los valores están al principio del script de `index.html`: vidas (`LIVES`), velocidad inicial (`SPEED`), lo que suma cada acelerón (`FASTER`), cuántos hay como máximo (`STEPS`), cada cuántos segundos llegan (`SPEED_EVERY`) y salto (`GRAVITY`, `JUMP`). Al caer se pierde un acelerón.

## Mundos

Cada 20 segundos (`WORLD_EVERY`) las islas cambian de diseño al azar, sin repetir hasta haberlos visto todos. La partida siempre empieza en pradera y sigue en navidad, los dos primeros de la lista. Cada mundo es una entrada de `WORLDS` con su forma, sus colores y sus adornos, así que para añadir otro basta con una entrada más. Cada uno tiene también su fondo (`back`), y algunos cambian a Johnny: va en coche o en moto (`ride`), o se transforma en Papá Noel, extraterrestre o gallo (`as`). Es solo el aspecto: se salta igual en todos.

## Música

La melodía es original y suena con Web Audio, sin archivos de sonido. Las notas están en `TUNE`, los acordes en `CHORDS` y el volumen en `MUSIC`.

## Cajas sorpresa

En cada mundo aparece una caja flotando sobre una isla. Cogerla es opcional y da uno de estos efectos al azar durante 25 segundos (`POWER_TIME`):

- **Volar:** cada pulsación es un aleteo. Al acabar, las alas aguantan hasta que hay una isla donde caer.
- **Doble velocidad:** corre al doble de la velocidad de ese momento.
- **Supersalto:** el salto es el doble de alto y de largo.
- **Doble salto:** se puede volver a saltar en el aire.
- **Plataformas pequeñas:** las islas miden la mitad.
- **Vida extra:** es inmediata. Solo sale si falta alguna, y nunca en las 3 primeras cajas (`LIFE_AFTER`) desde el inicio o desde que se pierde una vida.

Con la doble velocidad, el supersalto y las plataformas pequeñas, las islas se recolocan para que siempre haya un salto posible.

## Versiones

- **1.25:** Johnny estrena camiseta roja de manga corta, con dorsal.
- **1.24:** al caer hay un pequeño parpadeo, y el círculo se cierra sin el triángulo que salía de la esquina.
- **1.23:** enlaces a privacidad y aviso legal en la pantalla de inicio.
- **1.22:** nave alien transcurre en un laboratorio, con criaturas en tanques, ventanas al espacio y baba verde en lugar de mar. En ciudad, las plataformas ya no dejan rastro en la bruma.
- **1.21:** mundo ciudad, por las azoteas, con rascacielos, una grúa y un metro elevado.
- **1.20:** pradera con bosque, río, casitas y flores. Ya todos los mundos tienen su propio fondo.
- **1.19:** motocross en un cañón rojizo, con un puente y motos que saltan entre las rocas.
- **1.18:** Fórmula 1 con media pantalla de boxes y media de tribuna, y fontanero en una sala de máquinas subterránea.
- **1.17:** granja con granero y animales, un mar de nubes hasta el horizonte y un estadio con público en la pista de atletismo.
- **1.16:** navidad es la plaza de un pueblo nevado y caramelo, un circuito de golosinas junto a un río de batido.
- **1.15:** el mundo hielo transcurre en la Antártida, con pingüinos, y el volcán, por dentro, sobre un lago de lava.
- **1.14:** vuelven los fondos de la 1.12.
- **1.13:** todos los mundos tienen su propio fondo.
- **1.12:** el antiguo Egipto tiene de fondo un desierto.
- **1.11:** retícula verde en arcade, y la nave perdida pasa a llamarse "nave alien".
- **1.10:** la fábrica tiene de fondo una acería.
- **1.9:** los mundos cambian cada 20 segundos, la partida empieza en pradera y sigue en navidad, y arcade estrena una retícula en perspectiva.
- **1.8:** cada partida empieza en el mundo navidad, con Johnny de Papá Noel, que deja de salir en las cajas.
- **1.7:** mundo arcade, con máquinas recreativas y fondo de neón.
- **1.6:** mundo granja, con Johnny convertido en gallo.
- **1.5:** un acelerón cada 15 segundos.
- **1.4:** seis mundos nuevos (fontanero, atletismo, Fórmula 1, motocross, código y nave perdida), que ahora cambian cada 25 segundos, Papá Noel siempre en la primera caja y un latido en el corazón al ganar una vida.
- **1.3:** plataformas pequeñas, doble velocidad con islas de largo normal y vida extra más escasa.
- **1.2:** cajas sorpresa.
- **1.1:** un acelerón cada 20 segundos y siete mundos que cambian cada 40.
- **1.0:** marcador compartido con 3 letras.

## Marcador

Al terminar la partida se firma el tiempo con 3 letras, como en las recreativas. La tabla es compartida y la sirve `/api/scores` en el mismo dominio:

- `GET /api/scores?game=runjohnnyrun` devuelve los 10 mejores tiempos.
- `POST /api/scores` guarda `initials`, `time_ms`, `version` y `run_id`. La fecha la pone el servidor.

Cada partida se registra con `POST /api/plays`, también si se deja a medias, y se actualiza en cada cambio de mundo: tiempo, mundo, versión, móvil u ordenador y de dónde viene la visita (`?ref=`, el sitio anterior o los parámetros `utm_`). El servidor añade la zona aproximada, el navegador, el sistema y el idioma a partir de la conexión, sin guardar la IP. No se usan cookies ni ningún identificador del jugador.

Si el servicio no responde, el juego funciona igual, pero sin tabla. La versión está en `VERSION`, al principio del script.

## Código del servidor

`servidor/api/` es una copia del código que atiende `/api/scores` y `/api/plays`. No hace falta para jugar en local.

- `scores.js`: lista y guarda los récords.
- `plays.js`: registra las partidas.
- `_plays.js`: conexión a la base de datos y creación de las tablas.
- `_visit.js`: saca de la conexión la zona, el navegador y el sistema.

Son funciones de Vercel para Node.js 22, con una base de datos Postgres en Neon y el paquete `@neondatabase/serverless` 1.2.2. La dirección de la base de datos se lee de la variable de entorno `DATABASE_URL`, que nunca debe subirse al repositorio.

Subir cambios a este repositorio no los publica en la web.
