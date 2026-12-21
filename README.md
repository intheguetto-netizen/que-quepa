# ¡Que Quepa! · Make It Fit! · 塞得落！

![¡Que Quepa!](img/cover.png)

**▶ Jugar / Play:** https://intheguetto-netizen.github.io/que-quepa/ · **Guía para maestros / Teacher guide:** https://intheguetto-netizen.github.io/que-quepa/maestros.html

Juego de mudanzas en pixel art para practicar **área y multiplicación**. Un equipo de mozos llega en camión a casas con inquilinos muy raros: recoges los muebles marcados respondiendo cuántas casillas ocupan y luego los encajas en el camión para que quepa todo.

*A pixel-art moving-day game to practise area and multiplication: answer how many squares each piece of furniture covers, then pack everything into the truck.*

## Jugar
Abre `index.html` en el navegador, o la versión publicada en GitHub Pages.

- 8 niveles, de una furgoneta a un mega camión con remolque (120 casillas), con 10 casas cada uno.
- Formas en L y en T, muebles pesados para 2–3 mozos y objetos frágiles.
- 1 jugador o 2 en el mismo teclado. Ratón, teclado o táctil.
- Progreso guardado con 3 letras (y el código de clase, si hay); los niveles se desbloquean al completar 3 casas.
- Panel de maestros: clases con código de 4 letras, progreso de cada alumno y % de aciertos por tipo de pregunta, CSV.
- Español, inglés y chino (cantonés, caracteres tradicionales).
- Opciones: colores para daltonismo, modo tranquilo, texto grande y «escribir las respuestas» (más difícil).
- Sin conexiones externas: la fuente va incluida; nada sale del navegador.
- Funciona sin internet una vez abierto (y se puede instalar en el Chromebook como app).
- Guía para maestros en español, inglés y chino, con vídeo demo en cada idioma.

## Para maestros
1. En **Salón de la fama → Maestros**, crea tu cuenta (se guarda en ese ordenador) y crea una clase: te da un código de 4 letras.
2. Tus alumnos entran con sus 3 letras y ese código. Al terminar, en **Mi clase** pulsan **Entregar mi progreso** y suben el archivo a Google Classroom.
3. Descarga esos archivos y cárgalos en tu panel (varios a la vez): verás puntos, niveles, estrellas y % de aciertos a la primera, y puedes descargar un CSV.

No hay servidor ni cuentas en la nube: nada sale del navegador. Estándares (3.MD.C.5–7, 3.OA.C.7, 3.OA.D.8, 4.MD.A.3) y más detalles en la [guía para maestros](maestros.html).

*For teachers: create an account and a class under Hall of Fame → Teachers. Students log in with their 3 letters and the 4-letter class code, then hand in their progress file via Google Classroom; load those files in your panel. Nothing leaves the browser.*

## Desarrollo
```bash
./build.sh                 # genera index.html y dist/artifact.html a partir de src/
python3 tests/smoke.py     # prueba rápida (requiere playwright)
python3 tests/classes.py   # cuentas de maestro, clases y archivos de progreso
python3 tests/bot.py       # un bot juega los 8 niveles en 1 y 2 jugadores y detecta atascos
python3 tools/demo_video.py es img/demo.mp4   # graba el vídeo demo (también en / zh)
```
Detalles del código en [`CLAUDE.md`](CLAUDE.md).

## Publicar en GitHub Pages
Settings → Pages → *Deploy from a branch* → rama `main`, carpeta `/ (root)`.

En GitHub Pages el salón de la fama se guarda en cada navegador y la carrera online no aparece (necesita las funciones de un artifact de claude.ai).

## Licencia / License
[CC BY-NC 4.0](LICENSE.md) © 2026 Xavi: puedes usarlo y adaptarlo citando al autor y sin fines comerciales. La fuente Pixelify Sans va con la SIL Open Font License ([fonts/](fonts/)).
*You may use and adapt it with credit, for non-commercial purposes.*
