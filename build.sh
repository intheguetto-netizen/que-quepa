#!/usr/bin/env bash
# Construye el juego a partir de src/.
#   index.html          -> página completa (GitHub Pages / abrir en el navegador)
#   dist/artifact.html  -> mismo juego sin <html>/<head>/<body>, para publicarlo como artifact de Claude
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist
script() { echo '<script>'; cat src/js/*.js; echo '</script>'; }
{ cat src/shell-top.html src/head.html; echo '</head>'; echo '<body>'; cat src/body.html; script; echo '</body>'; echo '</html>'; } > index.html
{ cat src/head.html src/body.html; script; } > dist/artifact.html
# comprobación de sintaxis del JS (si hay Node instalado)
if command -v node >/dev/null; then cat src/js/*.js > dist/.check.js && node --check dist/.check.js && rm dist/.check.js; fi
echo "OK: index.html ($(wc -c < index.html) bytes) y dist/artifact.html ($(wc -c < dist/artifact.html) bytes)"
