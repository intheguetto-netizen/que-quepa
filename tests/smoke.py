"""Prueba rápida: abre index.html, recorre los menús y empieza la primera casa.
Uso:  python3 tests/smoke.py        (necesita: pip install playwright && playwright install chromium)
"""
import sys, os, pathlib, http.server, threading, functools
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'

errors = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 760})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errors.append(m.text))
    pg.goto(url); pg.wait_for_timeout(800)
    assert pg.is_visible('#scrTitle'), 'no se ve la pantalla de título'
    pg.click('[data-lang="en"]'); assert pg.title() == 'Make It Fit!', pg.title()
    pg.click('[data-lang="es"]'); assert pg.title() == '¡Que Quepa!', pg.title()
    pg.click('#btn1p'); pg.wait_for_timeout(300)
    assert pg.is_visible('#scrLogin'), 'no aparece la entrada con 3 letras'
    pg.keyboard.type('TST'); pg.click('#btnLoginGo'); pg.wait_for_selector('#scrCrew', state='visible', timeout=5000)
    assert pg.is_visible('#scrCrew'), 'no aparece la pantalla del equipo'
    pg.click('#btnCrewGo'); pg.wait_for_timeout(400)
    assert pg.is_visible('#scrLevels'), 'no aparece la lista de niveles'
    cards = pg.query_selector_all('#lvGrid button')
    assert len(cards) == 8, f'hay {len(cards)} niveles'
    assert not cards[0].is_disabled() and cards[1].is_disabled(), 'el desbloqueo progresivo no funciona'
    cards[0].click(); pg.wait_for_timeout(400)
    assert pg.is_visible('#scrHouses'), 'no aparece la lista de casas'
    pg.query_selector_all('#hsGrid button')[0].click(); pg.wait_for_timeout(2500)
    assert pg.is_visible('#hud'), 'no empieza la partida'
    pg.screenshot(path=str(ROOT / 'tests' / 'smoke.png'))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    assert pg.is_visible('#scrPause'), 'Esc no abre la pausa'
    b.close()
srv.shutdown()
if errors: print('ERRORES:', *errors, sep='\n  '); sys.exit(1)
print('OK: título, idioma, 3 letras, equipo, niveles bloqueados, casa y pausa funcionan sin errores')
