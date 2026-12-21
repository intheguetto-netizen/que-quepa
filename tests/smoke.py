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
    pg.click('[data-lang="zh"]'); assert pg.title() == '塞得落！', pg.title()
    assert pg.inner_text('#btn1p') == '1 人遊戲', pg.inner_text('#btn1p')
    missing = pg.evaluate("Object.keys(S).filter(k=>S[k].length<3||!S[k][2])"); assert not missing, f'faltan textos en chino: {missing}'
    pg.click('[data-lang="es"]'); assert pg.title() == '¡Que Quepa!', pg.title()
    assert pg.evaluate("[...document.fonts].some(f=>f.family==='Pixelify Sans'&&f.status==='loaded')"), 'la fuente incrustada no carga'
    pg.click('#btnOpts'); pg.click('#opt_cb'); pg.click('#opt_big')
    assert pg.evaluate("document.body.classList.contains('cb')&&document.body.classList.contains('big')"), 'las opciones no se aplican'
    pg.click('#opt_cb'); pg.click('#opt_big'); pg.keyboard.press('Escape'); assert pg.is_hidden('#scrOpts')
    pg.click('#btnCredits'); assert 'CC BY-NC' in pg.inner_text('#scrCredits'); pg.click('#btnCreditsClose')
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
print('OK: título, 3 idiomas, fuente, opciones, créditos, 3 letras, equipo, niveles bloqueados, casa y pausa funcionan sin errores')
