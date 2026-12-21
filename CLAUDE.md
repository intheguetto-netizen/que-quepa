# ¡Que Quepa! / Make It Fit! — contexto para Claude

Juego educativo en pixel art (navegador, sin dependencias ni frameworks) para practicar **área y multiplicación** con una mudanza. Lo crea Xavi, maestro, para su clase. Habla con él en **español**; el juego es bilingüe ES/EN.

## Cómo se trabaja
- **Edita siempre en `src/`** y luego ejecuta `./build.sh`. `index.html` y `dist/artifact.html` se generan: no los edites a mano.
- Después de cada cambio: `./build.sh && python3 tests/smoke.py` (necesita `pip install playwright` y `playwright install chromium`).
- `index.html` (en la raíz) es la página completa que sirve **GitHub Pages**. Hay que hacer commit de él después de construir.
- `dist/artifact.html` es el mismo juego sin `<html>/<head>/<body>`, para publicarlo como **artifact de claude.ai** con las capabilities `db` y `room`.

## Estructura
```
src/shell-top.html   doctype, meta y estilos base (solo para index.html)
src/head.html        <title>, fuente Pixelify Sans (Google Fonts) y todo el CSS
src/body.html        marcado: #stage (canvas 480×288 + capas HTML) y todas las pantallas/modales
src/js/01_core.js    utilidades de píxel, fuente 3×5 (ptext), i18n (S, t(), tn(), applyLang), burbujas, partículas, toast, lsGet/lsSet
src/js/02_chars.js   personajes chibi 20×30 (pieles, peinados, colores, ropa, accesorios; poses)
src/js/03_items.js   sprites de muebles (SPR), catálogo CAT, temas/inquilinos THEMES; AL FINAL: frágiles y rarezas
src/js/04_vehicles.js vehículos VEH (furgoneta … mega camión + remolque), geometría abierta/cerrada
src/js/05_levels.js  LEVELS (8), partición guillotina + fusiones en L/T, casas multi-planta (BSP), escaleras, A*, colisiones
src/js/06_audio.js   9 pistas de música procedurales (WebAudio) + efectos (AU.sfx)
src/js/07_house.js   escena casa: llegada, mozos, coger/llevar/soltar, ayudantes, frágiles (QTE), teclado
src/js/08_pack.js    escena camión: encajar piezas (ratón, táctil, cursores de teclado), rotación
src/js/09_ui.js      preguntas, pantallas, resultados/puntos, FAME (salón de la fama), editor de maestros, login de 3 letras, navegación de menús con teclado, HUD
src/js/10_main.js    carrera online (Net, room), entrada de teclado/puntero, botones, bucle principal
```
Los archivos JS se concatenan en orden en un único `<script>` con `'use strict'`: todo comparte ámbito global y **el orden importa** (p. ej. el bloque de frágiles va al final de 03_items.js porque usa `CAT`; las `let/const` de nivel superior no están en `window`).

## Reglas del juego (estado v4)
- Inicio: 3 letras (iniciales) → equipo (personalización) → niveles → casa. Progreso y puntos se guardan solos con esas 3 letras.
- 8 niveles, 10 casas por nivel. Se empieza en el nivel 1; un nivel se abre al completar **3 casas** del anterior (`levelOpen`).
- Puntos globales = suma del mejor resultado en cada nivel. Cada objeto roto resta 250.
- Muebles grandes necesitan 2–3 mozos. Objetos frágiles se tambalean: Espacio/clic para estabilizar; 3 golpes = roto.
- Controles: J1 flechas + Espacio (coger/dejar) + Ctrl (llamar ayudante) + X (despedir ayudantes) + Tab (otro mozo) + F (planta); J2 WASD + Q + E. En el camión: R/Ctrl gira. Esc = pausa/volver. Menús navegables con flechas + Enter.
- Editor de maestros con contraseña **6565** (`btnPass` en 10_main.js): borra jugadores y abre todos los niveles durante la sesión.

## Datos y modo online
- `FAME` (09_ui.js) usa `window.claude.use('db')` si existe (colección `players`, documentos `p_XXX`). Si no existe —p. ej. en **GitHub Pages**— usa `localStorage` (`qq_players`): el salón de la fama es **solo de ese navegador**.
- La carrera online (`Net`, 10_main.js) usa `window.claude.use('room')`; fuera de claude.ai muestra el aviso `net_none` y no funciona.
- Otras claves de localStorage: `qq_lang`, `qq_ini`.

## Cuidado con
- En GitHub Pages el código es público: la contraseña 6565 se puede leer. Solo protege de forma casual.
- Movimiento de mozos: pies ±3 px, `freeSpot` para escapar si quedan en un píxel bloqueado, deslizamiento en esquinas; la ruta por el bordillo solo si el segmento choca con el camión (`segHitsRect`). Cambiar esto puede volver a dejar mozos atascados: prueba todos los niveles en 1J y 2J.
- Las preguntas se encadenan (`askChain`) para que no se solapen.
- No hay marcas reales: los objetos (consolas, etc.) son genéricos.

## Ideas pendientes
- Salón de la fama compartido y carrera online también en GitHub Pages (necesitaría un servicio externo, p. ej. Firebase o Supabase).
- El texto del pie (`foot` en 01_core.js) dice que el modo online funciona con la cuenta de claude.ai; adaptarlo según dónde se publique.
- Ampliar `tests/` con un bot de teclado que juegue niveles completos y detecte mozos atascados (existía en la versión anterior pero se perdió).
