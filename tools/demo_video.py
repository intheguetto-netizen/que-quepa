"""Graba un vídeo demo del juego (para CUE, el distrito o la página de maestros) jugando como un alumno, con el ratón.
Uso:  python3 tools/demo_video.py [es|en|zh] [salida.mp4]     (necesita playwright y ffmpeg; CHROME=/ruta/a/chrome opcional)
"""
import sys, os, pathlib, http.server, threading, functools, subprocess, tempfile, shutil
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
LANG = sys.argv[1] if len(sys.argv) > 1 else 'es'
OUT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else ROOT / 'img' / 'demo.mp4').resolve()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT)))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
W, H = 1280, 768
vdir = pathlib.Path(tempfile.mkdtemp())

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': W, 'height': H}, record_video_dir=str(vdir), record_video_size={'width': W, 'height': H})
    pg = ctx.new_page(); pg.goto(url); pg.evaluate(f"localStorage.setItem('qq_lang','{LANG}')"); pg.reload(); pg.wait_for_timeout(2600)
    wait = pg.wait_for_timeout
    def to_page(x, y):  # coordenadas del canvas (480×288) → página
        r = pg.evaluate("(()=>{const r=cv.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        return r[0] + x / 480 * r[2], r[1] + y / 288 * r[3]
    def click_el(sel, pause=700):
        bb = pg.locator(sel).bounding_box(); pg.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2, steps=14); wait(250); pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); wait(pause)
    def answer(wrong_first=False):
        pg.wait_for_selector('#scrQuestion:not([hidden])', timeout=30000); wait(1500)
        a = pg.evaluate('QA.cfg.answer'); opts = pg.locator('#qOpts button')
        texts = [opts.nth(i).inner_text() for i in range(opts.count())]
        if wrong_first:
            bad = next(i for i, t in enumerate(texts) if t != str(a)); click_el(f'#qopt{bad}', 1800)
        click_el(f'#qopt{texts.index(str(a))}', 1400)

    click_el('#btn1p', 900); pg.keyboard.type('MAR', delay=260); wait(500); click_el('#btnLoginGo', 1600)
    click_el('#btnCrewGo', 1200)
    pg.evaluate('G.unlockAll=true; openLevels()'); wait(900); click_el('#lv2', 1300); click_el('#hs3', 300)
    pg.wait_for_function("G.scene==='house'&&HouseScene.phase==='play'", timeout=30000); wait(1200)
    pg.evaluate("setInterval(()=>{ if(G.scene==='house') for(const g of HouseScene.groups) if(g.qte) HouseScene.steady(g); },300)")  # los frágiles no se rompen en el vídeo
    # casa: tocar cada mueble y responder (el primero, con un fallo para que se vea la pista)
    n = pg.evaluate('G.lvl.pieces.length')
    for i in range(n):
        c = pg.evaluate(f"(()=>{{const it=G.lvl.pieces[{i}],h=G.lvl.house; HouseScene.viewF=it.f; const [a,b]=it.cells[0]; return [h.ix+(it.hx+a+.5)*HC,h.iy+(it.hy+b+.5)*HC]}})()")
        x, y = to_page(*c); pg.mouse.move(x, y, steps=18); wait(400); pg.mouse.click(x, y)
        wait(700)
        if pg.evaluate("!$('scrQuestion').hidden"): answer(wrong_first=(i == 0))
        else: wait(600)
        wait(500)
    pg.wait_for_function("G.scene==='pack'&&!$('scrQuestion').hidden", timeout=120000)
    answer()  # ¿cuántas casillas caben en el camión?
    pg.wait_for_function("PackScene.phase==='play'", timeout=20000); wait(900)
    # camión: girar con un toque si hace falta y arrastrar cada pieza a su sitio
    key = "(p=>p.cells.map(c=>c.join(':')).sort().join(','))"
    for i in range(n):
        for _ in range(4):
            if pg.evaluate(f"{key}(PackScene.P[{i}])===PackScene.P[{i}].sol.k"): break
            wait(500); c = pg.evaluate(f"(()=>{{const p=PackScene.P[{i}],cs=PackScene.lay.cs,[a,b]=p.cells[0];return [p.sx+(a+.5)*cs,p.sy+(b+.5)*cs]}})()")
            x, y = to_page(*c); pg.mouse.move(x, y, steps=10); wait(200); pg.mouse.down(); pg.mouse.up(); wait(500)
        wait(400)
        g = pg.evaluate(f"""(()=>{{const P=PackScene,p=P.P[{i}],cs=P.lay.cs,g=P.geo(),B=g.bays[p.sol.bay],[a,b]=p.cells[0];
              return [p.sx+(a+.5)*cs,p.sy+(b+.5)*cs,B.x+(p.sol.x+a+.5)*cs,B.y+(p.sol.y+b+.5)*cs]}})()""")
        x0, y0 = to_page(g[0], g[1]); x1, y1 = to_page(g[2], g[3])
        pg.mouse.move(x0, y0, steps=12); wait(250); pg.mouse.down(); pg.mouse.move(x1, y1, steps=30); wait(250); pg.mouse.up(); wait(600)
    if pg.evaluate("!$('scrQuestion').hidden||PackScene.L.cells>PackScene.used()"): answer()  # casillas libres
    pg.wait_for_selector('#scrResults:not([hidden])', timeout=40000); wait(4500)
    ctx.close(); b.close()
srv.shutdown()
webm = next(vdir.glob('*.webm'))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(webm), '-ss', '1.2', '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-movflags', '+faststart', '-an', str(OUT)], check=True)
shutil.rmtree(vdir, ignore_errors=True)
print(f'OK: {OUT} ({OUT.stat().st_size // 1024} KB)')
