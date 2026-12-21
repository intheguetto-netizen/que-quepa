"""Bot que juega niveles completos: responde las preguntas, estabiliza los frágiles, encaja el camión (con la solución
guardada en cada pieza, p.sol) y comprueba que la partida llega a la pantalla de resultados. Si el equipo deja de
avanzar 60 s de juego seguidos, lo da por atascado y guarda una captura.
Uso:  python3 tests/bot.py                 (8 niveles en 1 jugador y en 2 jugadores, respuestas con botones y escritas)
      python3 tests/bot.py 1p 0 3          (solo esos niveles; modos: 1p, coop)
Necesita playwright; CHROME=/ruta/a/chrome si no usas el Chromium de playwright.
"""
import sys, os, pathlib, http.server, threading, functools, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT)))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'

BOT = r"""async ([mode,li,k,seed,typed,speed])=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms)), key=p=>p.cells.map(c=>c.join(':')).sort().join(',');
  G.mode=mode; OPT.type=!!typed; window.__speed=speed; startLevel(li,k,seed);
  const answer=()=>{ if($('scrQuestion').hidden||!QA) return; const a=QA.cfg.answer;
    if(OPT.type){ const i=$('qIn'); if(i&&!i.value){ i.value=String(a); i.form.requestSubmit(); } }
    else { const b=[...document.querySelectorAll('#qOpts button')].find(b=>b.textContent===String(a)); b&&b.click(); } };
  let last=-1, lastT=0; const t0=performance.now();
  for(;;){
    if(performance.now()-t0>240000) return {ok:false,why:'tiempo real agotado',scene:G.scene,phase:(G.scene==='house'?HouseScene:PackScene).phase};
    answer();
    if(G.scene==='house'){ const H=HouseScene; for(const g of H.groups) if(g.qte) H.steady(g);
      if(H.phase==='play'){ const prog=H.loaded*1000+H.groups.length*100+H.jobs.length*10+G.lvl.pieces.filter(p=>p.reserved).length;
        if(prog!==last){ last=prog; lastT=G.time; }
        else if(G.time-lastT>60) return {ok:false,why:'atascado',loaded:H.loaded,of:G.lvl.pieces.length,jobs:H.jobs.length,groups:H.groups.length,queue:H.queue.length,
          movers:H.movers.map(m=>m.state+'@'+m.f+':'+Math.round(m.x)+','+Math.round(m.y)).join(' ')};
        if(!G.modal){ const it=G.lvl.pieces.find(p=>p.state==='house'&&!p.reserved&&!p.asking); if(it){ H.viewF=it.f; H.clickItem(it); } } } }
    else if(G.scene==='pack'&&PackScene.phase==='play'){ const P=PackScene;
      for(const p of P.P){ if(p.inTruck) continue; let n=0; while(key(p)!==p.sol.k&&n++<4) rotP(p); if(key(p)!==p.sol.k) return {ok:false,why:'pieza sin solución'};
        if(!P.fits(p,p.sol.bay,p.sol.x,p.sol.y)) return {ok:false,why:'solapa'}; p.inTruck=true; p.bay=p.sol.bay; p.gx=p.sol.x; p.gy=p.sol.y; }
      P.reflow(); P.checkWin(); }
    if(!$('scrResults').hidden) return {ok:true,time:Math.round(G.time),err:G.err,broken:G.broken,pieces:G.lvl.pieces.length,floors:G.lvl.house.floors.length};
    await sleep(40);
  } }"""

args = sys.argv[1:]
modes = [args[0]] if args else ['1p', 'coop']
levels = [int(a) for a in args[1:]] or list(range(8))
errors, fails = [], []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    pg = b.new_page(viewport={'width': 1200, 'height': 720})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errors.append(m.text))
    pg.goto(url); pg.wait_for_timeout(500)
    for mode in modes:
        for li in levels:
            k, seed = (li * 3 + (mode == 'coop')) % 10, 1000 + li * 17 + (mode == 'coop') * 7
            typed = (li % 2 == 1)
            t = time.time(); r = pg.evaluate(BOT, [mode, li, k, seed, typed, 8])
            tag = f'{mode} nivel {li+1} casa {k+1}' + (' (escribiendo)' if typed else '')
            if r.get('ok'):
                print(f"OK  {tag}: {r['pieces']} muebles, {r['floors']} plantas, {r['time']//60}:{r['time']%60:02d} de juego, {r['err']} errores ({time.time()-t:.0f} s)", flush=True)
            else:
                shot = ROOT / 'tests' / f'bot_fallo_{mode}_{li+1}.png'; pg.screenshot(path=str(shot))
                print(f'MAL {tag}: {r}  → {shot.name}', flush=True); fails.append(tag)
    b.close()
srv.shutdown()
if errors: print('ERRORES DE CONSOLA:', *errors[:10], sep='\n  ')
if fails or errors: sys.exit(1)
print('OK: todos los niveles se completan sin atascos ni errores')
