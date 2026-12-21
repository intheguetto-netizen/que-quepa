# ¡Que Quepa! / Make It Fit! — contexto para Claude

Juego educativo en pixel art (navegador, sin dependencias ni frameworks) para practicar **área y multiplicación** con una mudanza. Lo crea Xavi, maestro, para su clase. Habla con él en **español**; el juego está en español, inglés y chino (cantonés, caracteres tradicionales).

## Cómo se trabaja
- **Edita siempre en `src/`** y luego ejecuta `./build.sh`. `index.html` y `dist/artifact.html` se generan: no los edites a mano.
- Después de cada cambio: `./build.sh && python3 tests/smoke.py && python3 tests/classes.py` y, si tocas niveles, casas, mozos o el camión, `python3 tests/bot.py` (necesita `pip install playwright` y `playwright install chromium`; con otro Chrome: `CHROME=/usr/bin/google-chrome`).
- `index.html` (en la raíz) es la página completa que sirve **GitHub Pages**. Hay que hacer commit de él después de construir.
- `dist/artifact.html` es el mismo juego sin `<html>/<head>/<body>`, para publicarlo como **artifact de claude.ai** con las capabilities `db` y `room`.

## Estructura
```
src/shell-top.html   doctype, meta y estilos base (solo para index.html)
src/head.html        <title>, fuente Pixelify Sans incrustada (base64, SIL OFL; el juego no pide nada a Google) y todo el CSS (también .cb/.calm/.big/.zh)
src/body.html        marcado: #stage (canvas 480×288 + capas HTML) y todas las pantallas/modales
src/js/01_core.js    utilidades de píxel, fuente 3×5 (ptext), i18n (S = [es,en,zh], t(), tn(), applyLang, LANGS), opciones OPT/applyOpts/OKC/BADC, burbujas, partículas, toast, lsGet/lsSet
src/js/02_chars.js   personajes chibi 20×30 (pieles, peinados, colores, ropa, accesorios; poses)
src/js/03_items.js   sprites de muebles (SPR), catálogo CAT, temas/inquilinos THEMES; AL FINAL: frágiles y rarezas
src/js/04_vehicles.js vehículos VEH (furgoneta … mega camión + remolque), geometría abierta/cerrada
src/js/05_levels.js  LEVELS (8), partición guillotina + fusiones en L/T, casas multi-planta (BSP), escaleras, A*, colisiones
src/js/06_audio.js   9 pistas de música procedurales (WebAudio) + efectos (AU.sfx)
src/js/07_house.js   escena casa: llegada, mozos, coger/llevar/soltar, ayudantes, frágiles (QTE), teclado
src/js/08_pack.js    escena camión: encajar piezas (ratón, táctil, cursores de teclado), rotación
src/js/09_ui.js      preguntas, pantallas, resultados/puntos, guardado (DB, saveDB, FAME), salón de la fama con pestaña de clase, login de 3 letras + código de clase, navegación de menús con teclado, HUD
src/js/09z_zh.js     chino (LANG='zh'): ZH_S (tercer elemento de cada S) y campo zh de catálogos, inquilinos, casas, vehículos, rarezas, ánimos
src/js/09b_classes.js cuentas de maestro, clases, «Mi clase» del alumno, archivos de progreso (entregar/cargar), panel de maestros, CSV
src/js/10_main.js    carrera online (Net, room), entrada de teclado/puntero, botones, bucle principal
```
Los archivos JS se concatenan en orden en un único `<script>` con `'use strict'`: todo comparte ámbito global y **el orden importa** (p. ej. el bloque de frágiles va al final de 03_items.js porque usa `CAT`; las `let/const` de nivel superior no están en `window`).

## Reglas del juego (estado v4)
- Inicio: 3 letras (iniciales) + código de clase opcional (4 letras) → equipo → niveles → casa. Progreso y puntos se guardan solos con «3 letras + clase».
- 8 niveles, 10 casas por nivel. Se empieza en el nivel 1; un nivel se abre al completar **3 casas** del anterior (`levelOpen`).
- Puntos globales = suma del mejor resultado en cada nivel. Cada objeto roto resta 250.
- Muebles grandes necesitan 2–3 mozos. Objetos frágiles se tambalean: Espacio/clic para estabilizar; 3 golpes = roto.
- Controles: J1 flechas + Espacio (coger/dejar) + Ctrl (llamar ayudante) + X (despedir ayudantes) + Tab (otro mozo) + F (planta); J2 WASD + Q + E. En el camión: R/Ctrl gira. Esc = pausa/volver. Menús navegables con flechas + Enter.
- Ya no hay contraseña única (la antigua 6565 desapareció): ver **Clases y maestros**.

## Datos y guardado (09_ui.js)
- Todo en `localStorage['queQuepa1']` = `DB` `{v,players:{id:rec},teachers:[…],lastCls}`. `saveDB()` guarda antes la versión anterior en `queQuepa1_bak`; al cargar, si la principal está estropeada se usa la copia. Migra desde v4 (`qq_players` → jugadores sin clase).
- Jugador: id `CLASE_INI` (sin clase: `-_INI`), con `best/stars/done/hs` por nivel y casa, `q` (aciertos a la primera por tipo de pregunta: `area`, `shape`, `truck`, `free`; los cuenta `qStat` desde `askNow` con `cfg.kind`), `plays`, `broken`, `secs`, `at`.
- `mergeRec(a,b)` junta dos copias sin perder nada (lo mejor de cada nivel/casa; `q` y contadores de la que tenga más partidas). Se usa al cargar archivos y al cambiar de clase.
- Descargas (`download()` en 09b): en el artifact de claude.ai van por la capability `downloads` (el usuario confirma); en la web, enlace normal. El artifact (slug 7c7fcdd4-7dae-49aa-9ccc-03ffd6f5482a) declara `db`, `room` y `downloads` y se actualiza subiendo `index.html`.
- `FAME` lee/guarda jugadores; si existe `window.claude.use('db')` (artifact de claude.ai) los comparte además en la colección `players` (doc `p_<id>`). En **GitHub Pages** todo es local a cada navegador.
- Otras claves: `qq_lang`, `qq_ini`, `qq_looks`, `qq_best2` (antigua).

## Clases y maestros (09b_classes.js) — mismo sistema que Samurai Pizza, sin servidor
- Cuentas de maestro por ordenador (`DB.teachers`), contraseña con PBKDF2-SHA256 + sal (`makePw`/`checkPw`). Crear cuenta o «He olvidado la contraseña» piden una multiplicación de 3×2 cifras (`adult`).
- Administrador: `ADMIN_KEY`, **la misma contraseña de administrador que Samurai Pizza**. Ve todas las clases y alumnos (también sin clase) y puede borrar cuentas de maestro.
- Clases `{code,name}`: código de **4 consonantes** (`newClsCode`, sin vocales para que no salgan palabras). El alumno lo escribe al entrar (`#inCls`) o en «Mi clase» (`#scrClass`, botón en la pantalla de niveles).
- Flujo: el alumno pulsa «Entregar mi progreso» (archivo `que-quepa_INI_CLASE_fecha.json`) y lo sube a Google Classroom; el maestro carga muchos a la vez en su panel, filtra por clase, ve % de aciertos a la primera y descarga CSV (con BOM para Excel) o una copia de seguridad.
- Archivos `{app:'que-quepa',v:1,date,sig,data:{players}}` con firma ligera `sigOf` (detecta retoques a mano: `readPlayersFile` devuelve -2). No es seguridad real.
- «Abrir todos los niveles (esta sesión)» está dentro del panel.

## Modo online
- La carrera online (`Net`, 10_main.js) usa `window.claude.use('room')`; fuera de claude.ai se oculta el botón (`applyOnline`) y el pie usa `foot_web`.

## Idiomas
- `LANGS=['es','en','zh']`. Cada clave de `S` es `[es,en]` en 01_core.js y el chino se añade en 09z_zh.js (`ZH_S`): **toda clave nueva necesita las tres**. Catálogos con `{es,en,zh}`; `tn()` usa el inglés si falta.
- Chino: caracteres tradicionales; instrucciones en chino escrito estándar, vocabulario de Hong Kong/Cantón (雪櫃, 梳化, 枱, 波波池…), bocadillos coloquiales cantoneses. Pendiente de revisión por un maestro cantonés.
- Pixelify Sans no tiene caracteres chinos: van con la fuente del sistema (en Chromebook, Noto Sans CJK). Así dibuja Pixelify el «1» y la «E», no es un error.

## Opciones (`OPT`, localStorage `qq_opts`; pantalla #scrOpts en el título y en la pausa)
- `cb` colores para daltonismo (azul/naranja; `OKC()`/`BADC()`, y aspa blanca en las casillas donde no cabe una pieza), `calm` menos confeti, fuegos, temblores y parpadeos (por defecto si el sistema pide menos movimiento), `big` texto grande, `type` escribir las respuestas en vez de 4 botones.

## Público
- `maestros.html`: guía para maestros ES/EN/中文 (estándares, uso en clase, clases, privacidad) con el vídeo de cada idioma: `img/demo.mp4`, `img/demo-en.mp4`, `img/demo-zh.mp4` (se graban con `tools/demo_video.py es|en|zh`).
- Título: botones Opciones · Créditos · **Panel de maestros** (`btnTeachT`, abre el mismo panel que Salón de la fama → Maestros) · Guía para maestros (enlace a Pages).
- Sin conexión: `sw.js` (primero la red y, si no hay, la copia guardada; los .mp4 no se guardan) + `manifest.webmanifest` (se puede instalar en el Chromebook). Solo se registra en la web, no en claude.ai. Si cambias la lista de archivos, sube `CACHE` de versión.
- `img/cover.png` (vista previa al compartir, og:image) e `img/icon-*.png`. Créditos en el juego (#scrCredits). Licencia CC BY-NC 4.0 (`LICENSE.md`).
- Cada pieza guarda su sitio en la solución (`p.sol` = bahía, x, y, forma); lo usan `tests/bot.py` y el vídeo.

## Cuidado con
- En GitHub Pages el código es público: las contraseñas de maestro van con hash y sal, pero todo vive en el navegador; es protección ligera pensada para alumnos.
- Movimiento de mozos: pies ±3 px, `freeSpot` para escapar si quedan en un píxel bloqueado, deslizamiento en esquinas; la ruta por el bordillo solo si el segmento choca con el camión (`segHitsRect`). Cambiar esto puede volver a dejar mozos atascados: prueba todos los niveles en 1J y 2J.
- Las preguntas se encadenan (`askChain`) para que no se solapen.
- No hay marcas reales: los objetos (consolas, etc.) son genéricos.

## Ideas pendientes
- Salón de la fama compartido y carrera online también en GitHub Pages (necesitaría un servicio externo, p. ej. Firebase o Supabase).
