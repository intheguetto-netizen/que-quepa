"""Prueba del sistema de clases: cuenta de maestro, clase, alumno con código, archivo de progreso, carga en el panel,
archivo retocado, CSV, migración desde v4 (qq_players) y recuperación de la copia si el guardado se estropea.
Uso:  python3 tests/classes.py      (necesita playwright; CHROME=/ruta/a/chrome si no usas el Chromium de playwright)
"""
import sys, os, re, json, pathlib, http.server, threading, functools, tempfile
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'tests'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT)))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
errors, tmp = [], pathlib.Path(tempfile.mkdtemp())

def watch(pg):
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errors.append(m.text))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    ctx = b.new_context(viewport={'width': 1366, 'height': 768}, accept_downloads=True)
    pg = ctx.new_page(); watch(pg); pg.goto(url); pg.wait_for_timeout(600)
    assert pg.is_hidden('#btnRace'), 'la carrera online debería estar oculta fuera de claude.ai'

    # 1. maestro: crear cuenta (multiplicación de adulto) y una clase
    pg.click('#btnFame'); pg.click('#btnTeacher'); pg.wait_for_timeout(200)
    pg.click('text=Crear cuenta de maestro')
    x, y = map(int, re.findall(r'(\d+) × (\d+)', pg.inner_text('#tBody'))[0])
    pg.fill('#tBody input', '1'); pg.click('#tBody button[type=submit]'); pg.wait_for_timeout(150)
    assert 'No es correcto' in pg.inner_text('#tBody'), 'la multiplicación incorrecta debería fallar'
    x, y = map(int, re.findall(r'(\d+) × (\d+)', pg.inner_text('#tBody'))[0])
    pg.fill('#tBody input', str(x * y)); pg.click('#tBody button[type=submit]'); pg.wait_for_timeout(150)
    ins = pg.query_selector_all('#tBody input')
    ins[0].fill('Xavi'); ins[1].fill('clave1'); ins[2].fill('clave1'); pg.click('#tBody button[type=submit]'); pg.wait_for_timeout(900)
    assert 'Hola, Xavi' in pg.inner_text('#tBody'), 'no entra en el panel tras crear la cuenta'
    pg.fill('#tBody input[placeholder]', '4.º B'); pg.click('text=Crear clase'); pg.wait_for_timeout(200)
    code = pg.inner_text('#tBody td.code')
    assert re.fullmatch(r'[BCDFGHJKLMNPQRSTVWXZ]{4}', code), code
    pg.screenshot(path=str(OUT / 'classes_panel.png'))
    stored = pg.evaluate("JSON.parse(localStorage.getItem('queQuepa1')).teachers[0]")
    assert 'clave1' not in json.dumps(stored) and stored['h'], 'la contraseña no debe guardarse en texto'
    pg.click('#btnTeacherClose'); pg.click('#btnTeacher'); pg.wait_for_timeout(150)
    pg.fill('#tBody input[type=password]', 'mala'); pg.click('#tBody button[type=submit]'); pg.wait_for_timeout(900)
    assert 'incorrecta' in pg.inner_text('#tBody'), 'una contraseña mala debería fallar'
    pg.click('#btnTeacherClose'); pg.click('#btnFameBack')

    # 2. alumno: 3 letras + código de clase
    pg.click('#btn1p'); pg.wait_for_timeout(200); pg.keyboard.type('ANA')
    pg.fill('#inCls', 'bc'); pg.click('#btnLoginGo'); pg.wait_for_timeout(150)
    assert '4 letras' in pg.inner_text('#loginInfo'), 'un código corto debería avisar'
    pg.fill('#inCls', code.lower()); assert pg.input_value('#inCls') == code
    pg.screenshot(path=str(OUT / 'classes_login.png'))
    pg.click('#btnLoginGo'); pg.wait_for_selector('#scrCrew', state='visible', timeout=5000)
    assert pg.evaluate('G.player.rec.id') == code + '_ANA'
    # partida simulada (rápida): 3 preguntas de área, una fallada
    pg.evaluate("FAME.save(G.player.rec,0,4,1500,2,'1p',{area:{ok:2,bad:1},truck:{ok:1,bad:0}},0,95).then(o=>{G.player.rec=o.rec})"); pg.wait_for_timeout(200)
    pg.click('#btnCrewGo'); pg.wait_for_timeout(200)
    pg.click('#btnMyClass'); pg.wait_for_timeout(200)
    assert code in pg.inner_text('#clsCur'), pg.inner_text('#clsCur')
    pg.screenshot(path=str(OUT / 'classes_mine.png'))
    with pg.expect_download() as d: pg.click('#btnClsSend')
    f = tmp / d.value.suggested_filename; d.value.save_as(f)
    assert f.name.startswith(f'que-quepa_ANA_{code}_'), f.name
    data = json.loads(f.read_text()); assert data['data']['players'][0]['ini'] == 'ANA'
    pg.click('#btnClassClose'); pg.wait_for_timeout(150)
    assert pg.is_visible('#scrLevels')

    # 3. en el ordenador del maestro: el alumno no está hasta cargar su archivo
    pg.evaluate("FAME.remove(G.player.rec.id)")
    pg.click('#btnLvBack'); pg.click('#btnCrewBack'); pg.click('#btnLoginBack'); pg.click('#btnFame'); pg.click('#btnTeacher'); pg.wait_for_timeout(150)
    pg.fill('#tBody input[type=password]', 'clave1'); pg.click('#tBody button[type=submit]'); pg.wait_for_timeout(900)
    assert 'ANA' not in pg.inner_text('#tBody table:nth-of-type(2)')
    bad = tmp / 'retocado.json'; dd = json.loads(f.read_text()); dd['data']['players'][0]['best']['L0'] = 99999; bad.write_text(json.dumps(dd))
    junk = tmp / 'otro.json'; junk.write_text('{"hola":1}')
    pg.set_input_files('#tBody input[type=file]', [str(f), str(bad), str(junk)]); pg.wait_for_timeout(400)
    txt = pg.inner_text('#tBody')
    assert 'Alumnos cargados: 1' in txt and 'a mano' in txt and 'no son del juego' in txt, txt[:400]
    row = pg.inner_text('#tBody table:nth-of-type(2) tbody tr')
    assert 'ANA' in row and '1500' in row and '67%' in row and '100%' in row, row
    pg.screenshot(path=str(OUT / 'classes_loaded.png'))
    pg.eval_on_selector('.tpanel','e=>e.scrollTop=e.scrollHeight'); pg.wait_for_timeout(100); pg.screenshot(path=str(OUT / 'classes_students.png'))
    with pg.expect_download() as d2: pg.click('text=Descargar CSV')
    csv = (tmp / 'x.csv'); d2.value.save_as(csv); body = csv.read_text(encoding='utf-8-sig')
    assert 'ANA' in body and '4.º B' in body, body
    # volver a cargar el mismo archivo no duplica ni suma dos veces
    pg.set_input_files('#tBody input[type=file]', [str(f)]); pg.wait_for_timeout(300)
    assert pg.evaluate(f"FAME.all().filter(p=>p.ini==='ANA').length") == 1
    assert pg.evaluate(f"DB.players['{code}_ANA'].q.area.ok") == 2
    # salón de la fama con pestaña de clase
    pg.click('#btnTeacherClose'); pg.click('#btnFameBack')
    pg.click('#btn1p'); pg.wait_for_timeout(200); pg.keyboard.type('ANA'); pg.fill('#inCls', code); pg.click('#btnLoginGo'); pg.wait_for_selector('#scrCrew', state='visible')
    assert '¡Hola otra vez' in pg.inner_text('#loginInfo') or pg.evaluate('G.player.rec.plays') == 1
    pg.click('#btnCrewBack'); pg.click('#btnLoginBack'); pg.click('#btnFame'); pg.wait_for_timeout(200)
    assert pg.is_visible('#fameTabs') and code in pg.inner_text('#fameTabs') and 'ANA' in pg.inner_text('#fameBody')
    pg.screenshot(path=str(OUT / 'classes_fame.png'))

    # 4. migración desde v4 y recuperación de la copia
    pg2 = ctx.new_page(); watch(pg2); pg2.goto(url); pg2.evaluate("localStorage.clear(); localStorage.setItem('qq_players', JSON.stringify({OLD:{ini:'OLD',best:{L0:800,L1:900},stars:{L0:3},done:{L0:[0,1,2]},hs:{},total:1700,plays:4}}))")
    pg2.reload(); pg2.wait_for_timeout(400)
    assert pg2.evaluate("DB.players['-_OLD'].total") == 1700, 'no migra los jugadores de v4'
    pg2.evaluate("saveDB(); DB.lastCls='ZZZZ'; saveDB(); localStorage.setItem('queQuepa1','{roto')"); pg2.reload(); pg2.wait_for_timeout(400)
    assert pg2.evaluate("DB.players['-_OLD'].total") == 1700, 'no recupera la copia _bak'
    b.close()
srv.shutdown()
if errors: print('ERRORES:', *errors, sep='\n  '); sys.exit(1)
print('OK: cuenta de maestro, clase, código del alumno, entregar/cargar archivo, archivos retocados, CSV, pestaña de clase, migración v4 y copia de seguridad')
