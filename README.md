# ¡Que Quepa! · Make It Fit!

Juego de mudanzas en pixel art para practicar **área y multiplicación**. Un equipo de mozos llega en camión a casas con inquilinos muy raros: recoges los muebles marcados respondiendo cuántas casillas ocupan y luego los encajas en el camión para que quepa todo.

*A pixel-art moving-day game to practise area and multiplication: answer how many squares each piece of furniture covers, then pack everything into the truck.*

## Jugar
Abre `index.html` en el navegador, o la versión publicada en GitHub Pages.

- 8 niveles, de una furgoneta a un mega camión con remolque (120 casillas), con 10 casas cada uno.
- Formas en L y en T, muebles pesados para 2–3 mozos y objetos frágiles.
- 1 jugador o 2 en el mismo teclado. Ratón, teclado o táctil.
- Progreso guardado con 3 letras; los niveles se desbloquean al completar 3 casas.
- Español e inglés.

## Desarrollo
```bash
./build.sh                 # genera index.html y dist/artifact.html a partir de src/
python3 tests/smoke.py     # prueba rápida (requiere playwright)
```
Detalles del código en [`CLAUDE.md`](CLAUDE.md).

## Publicar en GitHub Pages
Settings → Pages → *Deploy from a branch* → rama `main`, carpeta `/ (root)`.

En GitHub Pages el salón de la fama se guarda en cada navegador y la carrera online no está disponible (necesitan las funciones de un artifact de claude.ai).
