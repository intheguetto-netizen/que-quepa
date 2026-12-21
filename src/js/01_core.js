'use strict';
/* =====================================================================
   ¡QUE QUEPA! v2 — núcleo
   ===================================================================== */
const VW=480, VH=288, HC=12;
const $=id=>document.getElementById(id);
const cv=$('cv'), ctx=cv.getContext('2d'); ctx.imageSmoothingEnabled=false;

function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const easeOut=t=>1-Math.pow(1-t,3);
const pick=(arr,rng=Math.random)=>arr[Math.floor(rng()*arr.length)];
function shuffle(arr,rng=Math.random){ for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];} return arr; }
const shadeCache=new Map();
function shade(hex,amt){ const k=hex+amt; let o=shadeCache.get(k); if(o) return o;
  const n=parseInt(hex.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255;
  if(amt<0){r*=1+amt;g*=1+amt;b*=1+amt;} else {r+=(255-r)*amt;g+=(255-g)*amt;b+=(255-b)*amt;}
  o='#'+((1<<24)|(Math.round(r)<<16)|(Math.round(g)<<8)|Math.round(b)).toString(16).slice(1); shadeCache.set(k,o); return o; }

/* ---------- pixel helpers ---------- */
function R(c,x,y,w,h,col){ if(w<=0||h<=0) return; c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
const C={ol:'#2a1e2b',wood:'#b07a4a',woodD:'#7f5233',woodL:'#d39a62',card:'#c9955b',cardD:'#9c6c3c',cardL:'#e0b47e',tape:'#ead9a2',
  white:'#ece6da',whiteD:'#b9b2a6',metal:'#8d93a0',metalD:'#5f6573',metalL:'#b7bcc6',black:'#2d2733',green:'#5f9e3e',greenD:'#3f7330',greenL:'#86c25a',
  pot:'#b4573c',water:'#5aa9d6',waterL:'#a8dcef',waterD:'#3b7fae',glass:'#34506e',glassL:'#8fb8d8',yellow:'#ffd23f',red:'#c4504a',gold:'#e9b93a',goldD:'#b0811e',pink:'#f08bb0'};
const FABRICS=['#c4504a','#4f7fb8','#6e9e4f','#d08a3a','#8b5fa8','#3f9a95','#c76b9a','#d9b23c'];
const BOOKS=['#c4504a','#4f7fb8','#e3c35a','#6e9e4f','#8b5fa8','#e8e0cc','#3f9a95'];
const RAINBOW=['#e8574b','#ff9a4a','#ffd23f','#7ccf5b','#57a7d9','#8b5fa8','#f08bb0'];
function box(c,x,y,w,h,fill,ol=C.ol){ R(c,x,y,w,h,ol); R(c,x+1,y+1,w-2,h-2,fill); }
function sbox(c,x,y,w,h,fill,light,dark){ box(c,x,y,w,h,fill); R(c,x+1,y+1,w-2,1,light||shade(fill,0.25)); R(c,x+1,y+h-2,w-2,1,dark||shade(fill,-0.25)); }
function disc(c,cx,cy,r,col){ cx=Math.round(cx); cy=Math.round(cy); r=Math.max(0,Math.round(r)); for(let y=-r;y<=r;y++){ const w=Math.floor(Math.sqrt(r*r-y*y)+0.35); R(c,cx-w,cy+y,2*w+1,1,col);} }
function ell(c,cx,cy,rx,ry,col){ rx=Math.max(1,rx); ry=Math.max(1,ry); for(let y=-ry;y<=ry;y++){ const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry)))+0.3); R(c,Math.round(cx)-w,Math.round(cy)+y,2*w+1,1,col);} }
function oell(c,cx,cy,rx,ry,col,ol=C.ol){ ell(c,cx,cy,rx,ry,ol); ell(c,cx,cy,rx-1,ry-1,col); }
function odisc(c,cx,cy,r,col,ol=C.ol){ disc(c,cx,cy,r,ol); disc(c,cx,cy,r-1,col); }

/* 3x5 bitmap font for numbers on the canvas */
const F3={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001111','x':'000101010101000','/':'001001010100100',':':'000010000010000','+':'000010111010000','=':'000111000111000','?':'111001011000010','-':'000000111000000','!':'010010010000010',' ':'000000000000000','P':'110101110100100','L':'100100100100111','T':'111010010010010'};
function ptext(c,s,x,y,col,sc=1){ s=String(s); let cx=Math.round(x); c.fillStyle=col; for(const ch of s){ const g=F3[ch]||F3[' ']; for(let i=0;i<15;i++) if(g[i]==='1') c.fillRect(cx+(i%3)*sc,Math.round(y)+Math.floor(i/3)*sc,sc,sc); cx+=4*sc; } }
const ptw=(s,sc=1)=>String(s).length*4*sc-sc;
function ptextO(c,s,x,y,col,sc=1,ol=C.ol){ for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[1,1]]) ptext(c,s,x+dx,y+dy,ol,sc); ptext(c,s,x,y,col,sc); }

/* ---------- i18n ---------- */
const LANGS=['es','en','zh'], LIDX={es:0,en:1,zh:2}, LTAG={es:'es',en:'en',zh:'zh-HK'}, GAME_TITLE={es:'¡Que Quepa!',en:'Make It Fit!',zh:'塞得落！'};
let LANG='es'; try{ const l=localStorage.getItem('qq_lang'); if(LANGS.includes(l)) LANG=l; }catch(e){}
const S={
  title_sub:['MUDANZAS DE ÁREA Y MULTIPLICACIÓN','MOVING DAY: AREA & MULTIPLICATION'],
  m_1p:['1 jugador','1 player'], m_coop:['2 jugadores · mismo teclado','2 players · same keyboard'], m_race:['Carrera online','Online race'], m_fame:['Salón de la fama','Hall of Fame'],
  how:['Recoge los muebles marcados, calcula cuántas casillas ocupan y hazlos caber en el camión.','Grab the marked furniture, work out how many squares it covers, and make everything fit in the truck.'],
  foot:['Toca o haz clic para jugar · Esc = pausa · El modo online funciona con tu cuenta de claude.ai','Tap or click to play · Esc = pause · Online mode works with your claude.ai account'],
  crew_t:['Tu equipo de mudanzas','Your moving crew'], skin:['Piel','Skin'], hair:['Peinado','Hairstyle'], hairc:['Color de pelo','Hair colour'], outfit:['Ropa','Outfit'], acc:['Accesorio','Accessory'],
  player:['Jugador {n}','Player {n}'], continue:['Continuar','Continue'], back:['Volver','Back'], random:['Al azar','Random'],
  levels_t:['Elige vehículo','Choose a vehicle'], level:['Nivel','Level'], house_rand:['Casa sorpresa','Surprise house'], floors_n:['{n} plantas','{n} floors'], floors_1:['1 planta','1 floor'],
  houses_t:['Nivel {n} · Elige casa','Level {n} · Choose a house'], basement:['con sótano','with basement'],
  hud_furn:['Muebles','Furniture'], hud_used:['Ocupado','Filled'], cells:['casillas','squares'], errors:['Errores','Mistakes'], menu:['Menú','Menu'], pause:['Pausa','Pause'], rotate:['Girar ⟳','Rotate ⟳'],
  resume:['Continuar','Resume'], controls:['Controles','Controls'], music_on:['Música: sí','Music: on'], music_off:['Música: no','Music: off'], lang_btn:['Idioma: Español','Language: English','語言：中文'],
  restart:['Reiniciar nivel','Restart level'], quit:['Salir al menú','Quit to menu'],
  f_name:['Nombre','Name'], f_score:['Puntos','Score'], f_time:['Tiempo','Time'], f_mode:['Modo','Mode'], r_cells:['Casillas llenas','Squares filled'],
  next:['Siguiente','Next'], retry:['Repetir','Retry'], newrec:['Guarda tus puntos','Save your points'], ini_help:['Escribe tus iniciales con ▲ ▼ y ◀ ▶ (o tecleándolas). Enter para guardar.','Enter your initials with ▲ ▼ and ◀ ▶ (or type them). Enter to save.'], save:['Guardar','Save'],
  fame_shared:['Récords de toda la clase (compartidos).','Records for the whole class (shared).'], fame_local:['Récords guardados en este navegador.','Records saved in this browser.'], fame_empty:['Todavía no hay nadie. ¡Sé el primero!','Nobody here yet. Be the first!'],
  race_t:['Carrera de mudanzas','Moving race'], your_name:['Tu nombre','Your name'], create_room:['Crear sala','Create room'], or:['o','or'], join:['Unirse','Join'], room_code:['Código de la sala (compártelo):','Room code (share it):'], start:['¡Empezar!','Start!'],
  guest_wait:['Esperando a que quien creó la sala pulse «Empezar»…','Waiting for the host to press "Start"…'],
  net_none:['El modo online necesita abrir el juego desde claude.ai con tu cuenta. Mientras tanto, juega en este ordenador.','Online mode needs the game opened from claude.ai with your account. Meanwhile, play on this computer.'],
  net_in:['Comparte el código. Los dos haréis la misma mudanza: gana quien termine antes.','Share the code. You both get the same move: first to finish wins.'],
  net_out:['Crea una sala o escribe el código que te pasen.','Create a room or type the code you were given.'], net_conn:['Conectando…','Connecting…'], net_fail:['No se pudo entrar en la sala. Inténtalo otra vez.','Could not join the room. Try again.'],
  net_code:['El código tiene 4 letras o números.','The code has 4 letters or numbers.'], net_wait:['Esperando rival…','Waiting for a rival…'], you:['tú','you'], host:['creó la sala','host'], guest:['invitado','guest'],
  q_cells:['¿Cuántas casillas ocupa?','How many squares does it cover?'], q_size:['Mide {w} × {h}','It is {w} × {h}'], q_shape:['Forma de {s}','{s} shape'],
  q_good:['¡Bien! {w} × {h} = {n}','Well done! {w} × {h} = {n}'], q_goodsh:['¡Bien! {sum} = {n}','Well done! {sum} = {n}'],
  h_rows1:['Mira la cuadrícula: tiene {h} {fil}. ¿Cuántas casillas hay en cada fila?','Look at the grid: it has {h} {fil}. How many squares in each row?'],
  h_rows2:['{h} {fil} de {w}: {sum}','{h} {fil} of {w}: {sum}'], fila:['fila','row'], filas:['filas','rows'],
  h_sh1:['Pártelo en rectángulos (mira los colores) y suma sus áreas.','Split it into rectangles (look at the colours) and add their areas.'],
  h_sh2:['{parts} → {sum}','{parts} → {sum}'],
  q_truck:['¿Cuántas casillas caben en total?','How many squares fit in total?'], q_box:['La caja mide {w} × {h}','The cargo box is {w} × {h}'],
  q_box2:['Cabina {a} y remolque {b}','Truck {a} and trailer {b}'], q_truckgood:['¡Eso es! {eq}','That\'s it! {eq}'],
  h_t2:['Calcula cada parte: {a} = {x} y {b} = {y}','Work out each part: {a} = {x} and {b} = {y}'], h_t3:['{x} + {y} = ?','{x} + {y} = ?'],
  q_free:['Los muebles ocupan {u}. ¿Cuántas casillas quedan libres?','The furniture fills {u}. How many squares are still free?'], q_allin:['¡Todo dentro!','All in!'], q_has:['El vehículo tiene {w} × {h} = {n} casillas','The vehicle has {w} × {h} = {n} squares'],
  h_free1:['Cuenta las casillas vacías del camión.','Count the empty squares in the truck.'],
  t_level:['Nivel {n} · {house}','Level {n} · {house}'], t_tap:['Toca un mueble marcado o un mozo (y muévelo con las flechas)','Tap a marked item, or a mover (then use the arrow keys)'],
  t_stays:['{name}: ese se queda en la casa','{name}: that one stays in the house'], t_cells:['{name}: {w} × {h} = {n} {c}','{name}: {w} × {h} = {n} {c}'],
  t_drag:['Arrastra los muebles al camión. Tócalos para girarlos.','Drag the furniture into the truck. Tap to rotate.'], t_norot:['No hay sitio para girarlo aquí','No room to rotate it here'],
  t_noroom:['No cabe ahí: se choca con otra cosa','It doesn\'t fit there: it hits something'], t_perfect:['¡Encaje perfecto! No sobra ni una casilla','Perfect fit! Not a single square left'],
  t_tapfirst:['Primero toca un mueble','Tap a piece of furniture first'], t_nobody:['No queda nadie libre para ayudar','Nobody is free to help'], t_dismiss:['Ayudantes: ¡descanso!','Helpers: take a break!'],
  t_need:['Este pesa mucho: hacen falta {n} personas. Pulsa {k} para pedir ayuda.','This one is heavy: it needs {n} people. Press {k} to call for help.'],
  t_busy:['Ese mueble ya lo están llevando','Someone is already carrying that'], t_ctrl:['Controlas a este mozo','You are controlling this mover'],
  t_rival_gone:['Tu rival se ha ido de la sala.','Your rival left the room.'], t_lost:['Se perdió la conexión con la sala','Lost connection to the room'],
  b_uf:['¡Uf!','Oof!'], b_go:['¡Vamos!','Let\'s go!'], b_heavy:['¡Cómo pesa!','So heavy!'], b_help:['¡Ayuda! ({n})','Help! ({n})'], b_coming:['¡Voy!','Coming!'], b_truck:['¡Al camión!','To the truck!'],
  b_achis:['¡Achís!','Achoo!'], b_woof:['¡GUAU GUAU!','WOOF WOOF!'], b_plof:['¡Plof!','Plop!'], b_prr:['¡PRRRUUU!','TOOOT!'], b_nam:['¡ÑAM!','CHOMP!'], b_cuac:['¡Cuac! ¡Mudanza!','Squawk! Moving day!'],
  b_bip:['¡Bip bup!','Beep boop!'], b_buu:['¡No me despiertes!','Don\'t wake me!'], b_boing:['¡Boing!','Boing!'], b_oink:['¡Oink!','Oink!'], b_ok:['¡Hecho!','Done!'], b_wow:['¡Toma ya!','Woohoo!'],
  b_kiki:['¡Kikirikí!','Cock-a-doodle-doo!'], b_bubble:['¡Blub!','Blub!'], b_shine:['¡Brilli brilli!','Bling bling!'],
  w_title:['¡Mudanza completada!','Move complete!'], w_final:['¡LEYENDA DE LAS MUDANZAS!','MOVING LEGEND!'],
  w_finalcheer:['Has llenado el mega camión con remolque: ¡120 casillas sin que sobre ni falte nada! Tu equipo te lleva a hombros.','You filled the mega truck and trailer: 120 squares, nothing left over! Your crew carries you on their shoulders.'],
  r_win:['¡Has ganado!','You win!'], r_lose:['Ganó {n}','{n} wins'], r_first:['¡Has llegado primero!','You finished first!'], r_vs:['Tú {a} · {n} {b}','You {a} · {n} {b}'], r_still:['{n} todavía está {ph}…','{n} is still {ph}…'],
  ph_load:['cargando','loading'], ph_place:['colocando','packing'], ph_arrive:['llegando','arriving'], ph_room:['en la sala','in the room'], ph_done:['¡terminó!','finished!'],
  back_room:['Volver a la sala','Back to room'],
  fl_b:['Sótano','Basement'], fl_g:['Planta baja','Ground'], fl_u:['1ª planta','1st floor'], fl_u2:['2ª planta','2nd floor'],
  hb_house:['<kbd>Clic</kbd> mueble: lo lleva el equipo · <kbd>↑↓←→</kbd> mover · <kbd>Espacio</kbd> coger/dejar · <kbd>Ctrl</kbd> ayuda · <kbd>Tab</kbd> otro mozo','<kbd>Click</kbd> item: crew carries it · <kbd>↑↓←→</kbd> move · <kbd>Space</kbd> pick/drop · <kbd>Ctrl</kbd> help · <kbd>Tab</kbd> next mover'],
  hb_coop:['J1: <kbd>↑↓←→</kbd> <kbd>Espacio</kbd> <kbd>Ctrl</kbd> · J2: <kbd>WASD</kbd> <kbd>Q</kbd> <kbd>E</kbd>','P1: <kbd>↑↓←→</kbd> <kbd>Space</kbd> <kbd>Ctrl</kbd> · P2: <kbd>WASD</kbd> <kbd>Q</kbd> <kbd>E</kbd>'],
  hb_pack:['Ratón: arrastra, toca para girar · Teclado: <kbd>↑↓←→</kbd> mueve la mano, <kbd>Espacio</kbd> coge/suelta, <kbd>R</kbd> o <kbd>Ctrl</kbd> gira','Mouse: drag, tap to rotate · Keyboard: <kbd>↑↓←→</kbd> move the hand, <kbd>Space</kbd> grab/drop, <kbd>R</kbd> or <kbd>Ctrl</kbd> rotate'],
  hb_packcoop:['J1: <kbd>↑↓←→</kbd> <kbd>Espacio</kbd> coge · <kbd>Ctrl</kbd> gira · J2: <kbd>WASD</kbd> <kbd>Q</kbd> coge · <kbd>E</kbd> gira','P1: <kbd>↑↓←→</kbd> <kbd>Space</kbd> grab · <kbd>Ctrl</kbd> rotate · P2: <kbd>WASD</kbd> <kbd>Q</kbd> grab · <kbd>E</kbd> rotate'],
  c_house:['En la casa','In the house'], c_pack:['En el camión','In the truck'], c_any:['Siempre','Anytime'],
  c_click:['Clic en un mueble marcado','Click a marked item'], c_clickd:['Pregunta de área y el equipo lo lleva solo','Area question, then the crew carries it'],
  c_mover:['Clic en un mozo','Click a mover'], c_moverd:['Lo controlas tú','You control them'],
  c_p1:['J1: ↑ ↓ ← →','P1: ↑ ↓ ← →'], c_p1d:['Mover · Espacio coger/dejar en el camión · Ctrl llamar ayudante · X que descansen','Move · Space pick up / drop at truck · Ctrl call a helper · X send helpers off'],
  c_p2:['J2: W A S D','P2: W A S D'], c_p2d:['Mover · Q coger/dejar · E llamar ayudante','Move · Q pick up / drop · E call a helper'],
  c_big:['Muebles grandes','Big furniture'], c_bigd:['Necesitan 2 o 3 personas: llama ayudantes y pulsa coger al lado del mueble','Need 2 or 3 people: call helpers and press pick up next to it'],
  c_stairs:['Escaleras','Stairs'], c_stairsd:['Camina sobre ellas para cambiar de planta. Las pestañas de abajo cambian la vista.','Walk onto them to change floor. The tabs at the bottom change the view.'],
  c_drag:['Arrastrar','Drag'], c_dragd:['Mueve piezas al camión. Toca para girar, o pulsa R.','Move pieces into the truck. Tap to rotate, or press R.'],
  c_kb:['Teclado','Keyboard'], c_kbd:['J1 flechas + Espacio (coger/soltar) + Ctrl (girar). J2 WASD + Q + E.','P1 arrows + Space (grab/drop) + Ctrl (rotate). P2 WASD + Q + E.'],
  c_esc:['Esc','Esc'], c_escd:['Pausa / volver','Pause / back'], c_tab:['Tab · F','Tab · F'], c_tabd:['Cambiar de mozo · cambiar de planta','Switch mover · switch floor'], c_menu:['Menús','Menus'], c_menud:['Flechas para moverte, Enter o Espacio para elegir, Esc para volver','Arrows to move, Enter or Space to choose, Esc to go back'], c_num:['1 2 3 4','1 2 3 4'], c_numd:['Responder preguntas','Answer questions'],
  mode_1p:['1J','1P'], mode_coop:['2J','2P'], mode_race:['Online','Online'],
  st_shape:['L','L'],
  logo:['¡QUE QUEPA!','MAKE IT FIT!'],
  login_t:['¿Quién juega?','Who\'s playing?'], login_help:['Escribe tus 3 letras. Con ellas se guardan tu progreso y tus puntos (y puedes seguir otro día).','Enter your 3 letters. They save your progress and points (so you can carry on another day).'],
  login_new:['¡Hola, {ini}! Empiezas en el nivel 1.','Hi, {ini}! You start at level 1.'], login_back:['¡Hola otra vez, {ini}! {n} niveles abiertos · {p} puntos.','Welcome back, {ini}! {n} levels open · {p} points.'],
  login_team:['Escribid las 3 letras del equipo.','Type your team\'s 3 letters.'],
  locked:['🔒 Completa 3 casas del nivel {n}','🔒 Finish 3 houses of level {n}'], houses_info:['Casas hechas: {d}/10 · hacen falta 3 para abrir el siguiente nivel','Houses done: {d}/10 · finish 3 to open the next level'],
  houses_info_ok:['Casas hechas: {d}/10 · ¡siguiente nivel abierto!','Houses done: {d}/10 · next level open!'],
  unlocked:['¡Nivel {n} desbloqueado!','Level {n} unlocked!'], next_house:['Otra casa','Another house'], next_level:['Siguiente nivel','Next level'],
  foot_web:['Toca o haz clic para jugar · Esc = pausa · Tu progreso se guarda en este navegador','Tap or click to play · Esc = pause · Your progress is saved in this browser'],
  autosaved_cls:['Guardado para {ini}: {total} puntos · puesto #{r} en tu clase','Saved for {ini}: {total} points · #{r} in your class'],
  save_fail:['No se ha podido guardar en este navegador (¿modo incógnito o sin espacio?)','Could not save in this browser (private mode or out of space?)'],
  login_cls:['Código de clase (si tienes)','Class code (if you have one)'], cls_bad:['El código de clase tiene 4 letras.','The class code has 4 letters.'],
  my_class:['Mi clase','My class'], cls_none:['todavía no está en ninguna clase.','is not in a class yet.'], cls_in:['está en la clase {c}.','is in class {c}.'],
  cls_code_lab:['Código de clase:','Class code:'], cls_join:['Unirme','Join'], cls_joined:['¡Listo! Ahora estás en la clase {c}.','Done! You are now in class {c}.'],
  cls_send:['Entregar mi progreso','Hand in my progress'], cls_send_help:['Se descarga un archivo con tu progreso: súbelo a la tarea de Google Classroom que te diga tu maestro. Con «Cargar» recuperas tu progreso en otro ordenador.','A file with your progress downloads: upload it to the Google Classroom assignment your teacher tells you. Use «Load» to bring your progress to another computer.'],
  cls_load:['Cargar','Load'], cls_sent:['Archivo descargado. ¡Ahora entrégalo en Classroom!','File downloaded. Now hand it in on Classroom!'],
  cls_loaded:['Progreso cargado.','Progress loaded.'], cls_loaded_other:['Archivo cargado, pero es de otro jugador o de otra clase.','File loaded, but it belongs to another player or class.'],
  file_bad:['Ese archivo no es de ¡Que Quepa!.','That is not a Make It Fit! file.'], file_tamper:['Ese archivo se ha cambiado a mano y no se puede cargar.','That file was edited by hand and cannot be loaded.'],
  fame_cls:['Clase {c}','Class {c}'], fame_all:['Todos','Everyone'], fame_nocls:['Sin clase','No class'],
  t_login_note:['Elige tu cuenta y escribe tu contraseña.','Choose your account and type your password.'], t_none:['En este ordenador todavía no hay cuentas de maestro.','There are no teacher accounts on this computer yet.'],
  t_who:['Cuenta','Account'], t_pw:['Contraseña','Password'], t_pw2:['Repite la contraseña','Repeat the password'], t_name:['Tu nombre','Your name'],
  t_new:['Crear cuenta de maestro','Create teacher account'], t_forgot:['He olvidado la contraseña','I forgot my password'], t_forgot_note:['Elige tu cuenta y escribe una contraseña nueva.','Choose your account and type a new password.'],
  t_adult:['Para seguir, resuelve: {q} =','To continue, solve: {q} ='], t_adult_bad:['No es correcto. Inténtalo otra vez.','Not correct. Try again.'],
  t_pw_short:['La contraseña necesita al menos 4 caracteres.','The password needs at least 4 characters.'], t_pw_diff:['Las contraseñas no coinciden.','The passwords don\'t match.'],
  t_create:['Crear cuenta','Create account'], t_save:['Guardar','Save'], t_welcome:['¡Bienvenido/a, {n}! Crea tu primera clase.','Welcome, {n}! Create your first class.'], t_pw_reset:['Contraseña cambiada. Ya puedes entrar.','Password changed. You can log in now.'],
  t_no_crypto:['Este navegador no puede guardar contraseñas de forma segura. Ábrelo en Chrome.','This browser cannot store passwords safely. Open it in Chrome.'],
  t_hello:['Hola, {n}','Hi, {n}'], t_admin:['Administración','Administration'], t_logout:['Cerrar sesión','Log out'],
  t_help:['1. Crea una clase y da a tus alumnos su código de 4 letras. 2. Cada alumno entra con sus 3 letras y ese código; al terminar, en «Mi clase» pulsa «Entregar mi progreso» y sube el archivo a Google Classroom. 3. Descarga esos archivos y cárgalos aquí (puedes elegir varios a la vez).','1. Create a class and give your students its 4-letter code. 2. Each student logs in with their 3 letters and that code; afterwards, in «My class» they press «Hand in my progress» and upload the file to Google Classroom. 3. Download those files and load them here (you can pick several at once).'],
  t_classes:['Mis clases','My classes'], t_allclasses:['Todas las clases','All classes'], t_cls_name:['Clase','Class'], t_cls_ph:['Nombre de la clase (p. ej. 4.º B)','Class name (e.g. Room 12)'], t_cls_new:['Crear clase','Create class'],
  t_cls_code:['Código','Code'], t_cls_n:['Alumnos','Students'], t_cls_owner:['Maestro','Teacher'], t_cls_made:['Clase «{n}» creada. Código: {c}','Class «{n}» created. Code: {c}'], t_cls_gone:['Clase {c} borrada (sus alumnos no se borran).','Class {c} deleted (its students are kept).'],
  t_no_cls:['Todavía no tienes clases. Crea una abajo.','You have no classes yet. Create one below.'], t_no_cls_adm:['No hay clases en este ordenador.','There are no classes on this computer.'],
  t_students:['Alumnos','Students'], t_filter_all:['Todas','All'], t_load:['Cargar archivos de alumnos','Load student files'], t_csv:['Descargar CSV','Download CSV'], t_backup:['Copia de seguridad','Backup'],
  t_loaded:['Alumnos cargados: {n}.','Students loaded: {n}.'], t_tamper_n:['Archivos cambiados a mano (no se cargan): {n}.','Hand-edited files (not loaded): {n}.'], t_bad_n:['Archivos que no son del juego: {n}.','Files that are not game files: {n}.'],
  t_no_students:['Todavía no hay alumnos aquí. Carga sus archivos.','No students here yet. Load their files.'],
  t_area:['Área ✓','Area ✓'], t_shape:['L y T ✓','L & T ✓'], t_truck:['Camión ✓','Truck ✓'], t_free:['Libres ✓','Free ✓'], t_last:['Último día','Last played'], t_games:['Partidas','Games'], t_minutes:['Minutos','Minutes'],
  t_pct_note:['✓ = preguntas acertadas a la primera: área de rectángulos, formas en L y T y capacidad del camión.','✓ = questions right first time: rectangle area, L and T shapes, and truck capacity.'],
  t_teachers:['Cuentas de maestro','Teacher accounts'], t_teacher_gone:['Cuenta de {n} borrada.','{n}\'s account deleted.'],
  opts_t:['Opciones','Options','設定'], m_opts:['Opciones','Options','設定'], m_credits:['Créditos','Credits','製作人員'], m_teach:['Guía para maestros','Teacher guide','老師指南'], m_tpanel:['Panel de maestros','Teacher panel','老師面板'],
  o_on:['Sí','On','開'], o_off:['No','Off','關'],
  o_cb:['Colores para daltonismo','Colour-blind friendly','色盲友善顏色'], o_cbd:['Azul y naranja en vez de verde y rojo','Blue and orange instead of green and red','用藍色和橙色代替綠色和紅色'],
  o_calm:['Modo tranquilo','Calm mode','平靜模式'], o_calmd:['Menos animaciones, destellos y fuegos artificiales','Fewer animations, flashes and fireworks','減少動畫、閃光和煙花'],
  o_big:['Texto más grande','Bigger text','字體放大'], o_bigd:['Etiquetas, ayudas y preguntas más grandes','Bigger labels, hints and questions','標籤、提示和問題放大'],
  o_type:['Escribir las respuestas','Type the answers','自己輸入答案'], o_typed:['Más difícil: sin opciones, escribes tú el número','Harder: no choices, you type the number','較難：沒有選項，自己輸入數字'],
  q_type_ph:['Escribe el número','Type the number','輸入數字'], q_check:['Comprobar','Check','檢查'],
  cr_t:['Créditos','Credits','製作人員'],
  cr_author:['¡Que Quepa! · Make It Fit! · 塞得落！ — creado por Xavi, maestro en San Francisco, con la ayuda de Claude (Anthropic).','¡Que Quepa! · Make It Fit! · 塞得落！ — made by Xavi, a teacher in San Francisco, with help from Claude (Anthropic).','¡Que Quepa! · Make It Fit! · 塞得落！— 由三藩市老師 Xavi 在 Claude（Anthropic）的幫助下製作。'],
  cr_lic:['Licencia CC BY-NC 4.0: puedes usarlo, copiarlo y adaptarlo, por ejemplo en tu clase, citando al autor y sin fines comerciales.','CC BY-NC 4.0 licence: you may use, copy and adapt it, for example in your classroom, with credit and for non-commercial purposes.','CC BY-NC 4.0 授權：可以使用、複製和改編（例如在你的課室），但要註明作者，而且不可作商業用途。'],
  cr_art:['Gráficos, música y sonidos generados por el propio juego. Fuente Pixelify Sans © The Pixelify Sans Project Authors (SIL Open Font License 1.1).','Graphics, music and sounds are generated by the game itself. Pixelify Sans font © The Pixelify Sans Project Authors (SIL Open Font License 1.1).','圖像、音樂和聲效都由遊戲自己產生。Pixelify Sans 字型 © The Pixelify Sans Project Authors（SIL Open Font License 1.1）。'],
  cr_zh:['Traducción al chino (cantonés): pendiente de revisión.','Chinese (Cantonese) translation: awaiting review.','中文（廣東話）翻譯：有待校對。'],
  cr_code:['Código y guía para maestros:','Code and teacher guide:','程式碼和老師指南：'],
  autosaved:['Guardado para {ini}: {total} puntos · puesto #{r}','Saved for {ini}: {total} points · rank #{r}'],
  teacher:['Maestros','Teachers'], teacher_t:['Panel de maestros','Teacher panel'], close:['Cerrar','Close'], pass:['Contraseña','Password'], enter:['Entrar','Enter'],
  bad_pass:['Contraseña incorrecta','Wrong password'], teacher_help:['Borra cualquier nombre que no sea adecuado. Al borrarlo también se borra su progreso.','Delete any name that isn\'t appropriate. Deleting it also deletes that player\'s progress.'],
  del:['Borrar','Delete'], del_sure:['¿Seguro? Pulsa otra vez','Sure? Press again'], deleted:['{ini} borrado','{ini} deleted'],
  unlock_all_on:['Todos los niveles abiertos (esta sesión): sí','All levels open (this session): yes'], unlock_all_off:['Abrir todos los niveles para probar (esta sesión)','Open all levels for testing (this session)'],
  f_total:['Puntos','Points'], f_levels:['Niveles','Levels'], f_stars:['Estrellas','Stars'], f_bestlv:['Mejor nivel','Best level'],
  fame_rules:['Tus puntos = la suma de tu mejor mudanza en cada nivel. ¡Juega todos los niveles para subir!','Your points = the sum of your best move on each level. Play every level to climb!'],
  r_broken:['Cosas rotas','Broken items'], skip:['Saltar','Skip'],
  ini_pts:['+{s} puntos en el nivel {n}. ¿De quién son?','+{s} points on level {n}. Whose are they?'],
  saved_total:['{ini}: {total} puntos en total · puesto #{r}','{ini}: {total} points in total · rank #{r}'],
  saved_same:['Tu récord en el nivel {n} sigue siendo {b}. Total de {ini}: {total}','Your best on level {n} is still {b}. {ini} total: {total}'],
  fragile:['FRÁGIL','FRAGILE'], b_wobble:['¡Se tambalea! ¡Espacio o clic!','It\'s wobbling! Space or click!'], b_saved:['¡Uf, salvado!','Phew, saved!'], b_crack:['¡Crac!','Crack!'], b_crash:['¡CRASH!','CRASH!'],
  b_careful:['¡Cuidado con las paredes!','Mind the walls!'], t_broken:['{name} se ha roto: −{p} puntos','{name} broke: −{p} points'], b_voy:['¡Voy a ayudar!','I\'ll help!'], b_behind:['¡Por detrás del camión!','Round the back of the truck!'],
  t_allhelp:['Ya te siguen {n} ayudantes (X para que descansen)','{n} helpers already following you (X to send them off)'],
  t_queued:['Ya está en la lista: el equipo irá cuando haya {n} mozos libres','Already on the list: the crew goes when {n} movers are free'],
  q_rare:['★ Rareza: {r}','★ Oddity: {r}'], q_frag:['Frágil: si se tambalea, pulsa Espacio o haz clic encima. 3 golpes y se rompe (−250 puntos).','Fragile: if it wobbles, press Space or click it. 3 knocks and it breaks (−250 points).'],
  c_frag:['Cosas frágiles','Fragile items'], c_fragd:['Cuando se tambalean pulsa Espacio o haz clic encima. No choques con las paredes. 3 golpes = roto (−250 puntos).','When they wobble press Space or click them. Don\'t bump into walls. 3 knocks = broken (−250 points).'],
  c_truck:['El camión','The truck'], c_truckd:['No se puede atravesar: deja las cosas por la parte de atrás.','You can\'t walk through it: drop things at the back.'],
};
function t(k,v){ const e=S[k]; let s=e?(e[LIDX[LANG]]!=null?e[LIDX[LANG]]:e[1]):k; if(v) s=s.replace(/\{(\w+)\}/g,(m,n)=>v[n]!=null?v[n]:m); return s; }
function tn(o){ return o?(o[LANG]||o.en||o.es):''; }
function applyLang(){ document.title=GAME_TITLE[LANG]; document.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent=t(el.dataset.i18n); }); document.documentElement.lang=LTAG[LANG]; document.body.classList.toggle('zh',LANG==='zh');
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===LANG))); }
function setLang(l){ LANG=l; try{ localStorage.setItem('qq_lang',l); }catch(e){} applyLang(); if(typeof onLangChange==='function') onLangChange(); }

/* ---------- speech bubbles (HTML, crisp text) ---------- */
const Bub={list:[],
  add(text,ent,dur=1.6,cls=''){ for(const b of this.list) if(b.ent===ent&&!ent.static){ b.t=0; } const el=document.createElement('div'); el.className='bub '+cls; el.textContent=text; $('bubbles').appendChild(el); const b={el,ent,t:dur}; this.list.push(b); this.update(0); return b; },
  at(text,f,x,y,dur=1.6,cls=''){ return this.add(text,{f,x,y,static:true},dur,cls); },
  update(dt){ const vf=(typeof viewFloor==='function')?viewFloor():null;
    for(const b of this.list){ b.t-=dt; const e=b.ent; const vis=G.scene==='house'&&!e.hidden&&(e.f==null||e.f===vf);
      const y=e.static?e.y:e.y-30; b.el.style.left=(e.x/VW*100)+'%'; b.el.style.top=(y/VH*100)+'%'; b.el.hidden=!vis; if(b.t<=0) b.el.remove(); }
    this.list=this.list.filter(b=>b.t>0); },
  clear(){ this.list.forEach(b=>b.el.remove()); this.list=[]; } };

/* ---------- particles ---------- */
const Parts={list:[],
  add(o){ this.list.push(Object.assign({vx:0,vy:0,life:1,col:'#fff',s:1,g:0,f:null,fade:true},o)); },
  puff(x,y,n,col,spread=1,f=null){ for(let i=0;i<n;i++) this.add({x,y,vx:(Math.random()-0.5)*30*spread,vy:(Math.random()-0.8)*20*spread,life:0.4+Math.random()*0.5,col:col||'#e8e0d0',s:1+Math.floor(Math.random()*2),g:10,f}); },
  confetti(x,y,n){ if(OPT.calm) n=Math.round(n*0.25); for(let i=0;i<n;i++) this.add({x,y,vx:(Math.random()-0.5)*160,vy:-60-Math.random()*120,life:1.5+Math.random(),col:pick(RAINBOW),s:2,g:120}); },
  firework(x,y){ const col=pick(RAINBOW), m=OPT.calm?12:34; for(let i=0;i<m;i++){ const a=i/m*Math.PI*2, v=50+Math.random()*30; this.add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1+Math.random()*0.5,col,s:2,g:30}); } },
  draw(c,dt,vf){ for(const p of this.list){ p.life-=dt; p.vy+=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.life>0&&(p.f==null||vf==null||p.f===vf)){ c.globalAlpha=p.fade?Math.min(1,p.life*2):1; R(c,p.x,p.y,p.s,p.s,p.col); } } c.globalAlpha=1; this.list=this.list.filter(p=>p.life>0); },
  clear(){ this.list=[]; } };

const fmtTime=s=>{ s=Math.max(0,Math.floor(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
let toastTimer=null;
function toast(msg,ms=2800){ const el=$('toast'); el.textContent=msg; el.hidden=false; clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.hidden=true,ms); }
function lsGet(k,def){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):def; }catch(e){ return def; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
/* opciones de accesibilidad y dificultad (qq_opts): cb = colores para daltonismo, calm = menos animación, big = texto grande, type = escribir respuestas */
const OPT=Object.assign({cb:false,calm:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),big:false,type:false},lsGet('qq_opts',{}));
function applyOpts(){ for(const k of ['cb','calm','big']) document.body.classList.toggle(k,!!OPT[k]); }
const OKC=()=>OPT.cb?'#3f8fd6':'#7ccf5b', BADC=()=>OPT.cb?'#f08a24':'#e8574b';
