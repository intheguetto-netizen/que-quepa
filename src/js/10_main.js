/* =====================================================================
   ONLINE (carrera) + entrada + bucle principal
   ===================================================================== */
const Net={room:null,ready:false,named:null,role:null,code:null,nick:'',peers:[],lastStart:0,ph:'sala'};
(async()=>{ try{ Net.room=window.claude&&window.claude.use?await window.claude.use('room'):null; }catch(e){ Net.room=null; } Net.ready=true; lobbyStatus(); applyOnline(); })();
/* fuera de claude.ai (p. ej. GitHub Pages) no hay carrera online: se oculta el botón y el pie explica dónde se guarda el progreso */
function applyOnline(){ const off=Net.ready&&!Net.room; $('btnRace').hidden=off; $('btnFame').classList.toggle('wide',off); const f=document.querySelector('.foot'); if(f) f.dataset.i18n=off?'foot_web':'foot'; applyLang(); }
Net.nick=lsGet('qq_nick','');
function rival(){ return Net.peers.find(p=>!p.sameTab&&p.kind==='viewer'&&p.presence&&p.presence.nick!=null)||null; }
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} _.-]/gu,'').slice(0,12)||'Rival';
function lobbyStatus(){ const s=$('lobbyStatus'); if(!s) return;
  if(!Net.ready){ s.textContent=t('net_conn'); return; }
  if(!Net.room){ s.textContent=t('net_none'); $('btnCreate').disabled=true; $('btnJoin').disabled=true; return; }
  $('btnCreate').disabled=false; $('btnJoin').disabled=false; s.textContent=Net.named?t('net_in'):t('net_out'); }
function openLobby(){ showScreen('scrLobby'); $('inNick').value=Net.nick; lobbyStatus(); renderLobby(); }
async function joinRoom(code,role){ if(!Net.room) return; const nick=cleanName($('inNick').value||(role==='host'?'Jugador 1':'Jugador 2')); Net.nick=nick; lsSet('qq_nick',nick);
  try{ if(Net.named){ try{ await Net.named.leave(); }catch(e){} }
    Net.named=await Net.room.join('qq2-'+code.toLowerCase()); Net.code=code.toUpperCase(); Net.role=role; Net.lastStart=0;
    Net.named.onPeers(ch=>{ Net.peers=ch.peers; onNet(); },()=>{ toast(t('t_lost')); });
    await Net.named.presence({nick,role,ph:'sala',sid:0}); lobbyStatus(); renderLobby();
  }catch(e){ Net.named=null; $('lobbyStatus').textContent=t('net_fail'); } }
function renderLobby(){ const inRoom=!!Net.named; $('lobbyJoin').hidden=inRoom; $('lobbyRoom').hidden=!inRoom; if(!inRoom) return;
  $('roomCode').textContent=Net.code; const ul=$('playerList'); ul.innerHTML='';
  const me=document.createElement('li'); me.className='you'; me.textContent=`${Net.nick} (${t('you')})`; const r1=document.createElement('span'); r1.textContent=Net.role==='host'?t('host'):t('guest'); me.appendChild(r1); ul.appendChild(me);
  const rv=rival(); const li=document.createElement('li'); li.textContent=rv?cleanName(rv.presence.nick):t('net_wait'); ul.appendChild(li);
  $('hostCtl').hidden=Net.role!=='host'; $('guestWait').hidden=Net.role==='host'; $('btnStartRace').disabled=!rv;
  const sel=$('selLv'); if(!sel.options.length) LEVELS.forEach((L,i)=>{ if(!levelOpen(i)) return; const o=document.createElement('option'); o.value=i; o.textContent=`${i+1} · ${tn(L.vn)} (${L.cells})`; sel.appendChild(o); }); }
function onNet(){ const rv=rival();
  if(!$('scrLobby').hidden) renderLobby();
  if(rv&&Net.role==='guest'){ const pr=rv.presence; if(pr.role==='host'&&pr.sid&&pr.sid!==Net.lastStart&&typeof pr.seed==='number'){ Net.lastStart=pr.sid; startRace(clamp(pr.lv|0,0,LEVELS.length-1),clamp(pr.k|0,0,9),pr.seed); } }
  if(!$('scrResults').hidden&&G.race) updateRaceResult(); }
function netProgress(ph){ if(!G.race||!Net.named) return; const lv=G.lvl; if(ph) Net.ph=ph;
  const placed=G.scene==='pack'?PackScene.used():0, loaded=lv?lv.pieces.filter(p=>p.state==='loaded').length:0;
  Net.named.presence({ph:Net.ph,ld:loaded,tot:lv?lv.pieces.length:0,pl:placed,cells:lv?lv.cells:0,err:G.err,done:Net.ph==='terminado',t:Math.round(G.time*10)/10}).catch(()=>{}); }
function rivalText(){ const rv=rival(); if(!rv) return t('t_rival_gone'); const p=rv.presence, n=cleanName(p.nick);
  if(p.done) return `${n}: ${t('ph_done')} ${fmtTime(p.t||0)}`; if(p.ph==='cargando') return `${n}: ${t('ph_load')} ${p.ld|0}/${p.tot|0}`; if(p.ph==='colocando') return `${n}: ${t('ph_place')} ${p.pl|0}/${p.cells|0}`; if(p.ph==='llegando') return `${n}: ${t('ph_arrive')}`; return `${n}: ${t('ph_room')}`; }
function startRace(lv,k,seed){ showScreen(null); const cd=$('countdown'); let n=3; cd.textContent=n; cd.hidden=false; AU.init(); AU.sfx('tick');
  const iv=setInterval(()=>{ n--; if(n>0){ cd.textContent=n; AU.sfx('tick'); } else { clearInterval(iv); cd.textContent={es:'¡YA!',en:'GO!',zh:'開始！'}[LANG]; AU.sfx('go'); setTimeout(()=>cd.hidden=true,600); startLevel(lv,k,seed,true); netProgress('llegando'); } },800); }
function updateRaceResult(){ const rv=rival(), el=$('resRace'), me=G.time; if(!rv){ el.textContent=t('t_rival_gone'); return; }
  const p=rv.presence, n=cleanName(p.nick);
  if(p.done&&p.t<me){ $('resTitle').textContent=t('r_lose',{n}); el.textContent=t('r_vs',{a:fmtTime(me),n,b:fmtTime(p.t)}); }
  else if(p.done){ $('resTitle').textContent=t('r_win'); el.textContent=t('r_vs',{a:fmtTime(me),n,b:fmtTime(p.t)}); }
  else { $('resTitle').textContent=t('r_first'); el.textContent=t('r_still',{n,ph:p.ph==='colocando'?t('ph_place'):t('ph_load')}); } }

/* ---------- escenas ---------- */
const SCENES={title:TitleScene,house:HouseScene,pack:PackScene};

/* ---------- entrada ---------- */
function toLocal(e){ const r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*VW, y:(e.clientY-r.top)/r.height*VH}; }
cv.addEventListener('pointerdown',e=>{ AU.init(); if(document.activeElement&&document.activeElement!==document.body) document.activeElement.blur(); if(G.paused) return; const S=SCENES[G.scene]; if(S.down){ try{ cv.setPointerCapture(e.pointerId); }catch(_){} S.down(toLocal(e),e); } });
cv.addEventListener('pointermove',e=>{ if(G.paused) return; const S=SCENES[G.scene]; S.move&&S.move(toLocal(e),e); });
cv.addEventListener('pointerup',e=>{ const S=SCENES[G.scene]; S.up&&S.up(toLocal(e),e); });
cv.addEventListener('pointercancel',e=>{ const S=SCENES[G.scene]; S.up&&S.up(toLocal(e),e); });
cv.addEventListener('contextmenu',e=>e.preventDefault());
const GAMEKEYS=[' ','arrowup','arrowdown','arrowleft','arrowright','control','shift','tab'];
const NAV={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(), tag=(e.target&&e.target.tagName)||'';
  if(activeLayer()===$('scrLogin')&&tag!=='INPUT'){ if(loginKey(e)) return; }
  if(e.key==='Escape'){ e.preventDefault();
    if(!$('scrTeacher').hidden){ closeTeacher(); return; }
    if(!$('scrClass').hidden){ closeClass(); return; }
    if(!$('scrOpts').hidden){ closeOpts(); return; }
    if(!$('scrCredits').hidden){ closeCredits(); return; }
    if(!$('scrCtrls').hidden){ $('scrCtrls').hidden=true; focusFirst('scrPause'); return; }
    if(canPause()&&!QA){ togglePause(); return; }
    const L=activeLayer(); if(L&&ESC_BACK[L.id]&&$(ESC_BACK[L.id])) $(ESC_BACK[L.id]).click(); return; }
  if(tag==='INPUT'||tag==='SELECT'){ if((k==='arrowup'||k==='arrowdown')&&!(tag==='SELECT'&&!e.altKey&&false)){ const L=activeLayer(); if(L&&tag==='INPUT'){ e.preventDefault(); spatialMove(L,0,k==='arrowup'?-1:1); } } return; }
  if(QA&&/^[1-4]$/.test(e.key)){ const b=$('qopt'+(Number(e.key)-1)); b&&b.click(); return; }
  if(QA&&!$('scrQuestion').hidden){ const nav={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[k];
    if(nav){ e.preventDefault(); const bs=[...document.querySelectorAll('#qOpts button')]; let i=bs.indexOf(document.activeElement); if(i<0) i=0; else { let c=i%2, r=Math.floor(i/2); c=clamp(c+nav[0],0,1); r=clamp(r+nav[1],0,Math.ceil(bs.length/2)-1); i=Math.min(bs.length-1,r*2+c); }
      let n=0; while(bs[i]&&bs[i].disabled&&n++<4) i=(i+1)%bs.length; bs[i]&&bs[i].focus(); AU.sfx('tick'); return; }
    if(e.key==='Enter'||e.key===' '){ const b=document.activeElement; e.preventDefault(); if(b&&b.closest&&b.closest('#qOpts')) b.click(); else { const f=document.querySelector('#qOpts button:not([disabled])'); f&&f.focus(); } } return; }
  const inGame=(G.scene==='house'||G.scene==='pack')&&!G.paused&&$('scrResults').hidden&&$('scrTeacher').hidden;
  if(!inGame){ const L=activeLayer(); if(!L) return; if(NAV[k]){ e.preventDefault(); spatialMove(L,NAV[k][0],NAV[k][1]); return; }
    if((k==='enter'||k===' ')&&!L.contains(document.activeElement)){ e.preventDefault(); focusFirst(L.id); } return; }
  if(GAMEKEYS.includes(k)&&!QA) e.preventDefault();
  if(document.activeElement&&document.activeElement!==document.body&&document.activeElement.closest&&document.activeElement.closest('#hud,#packBar,#floorTabs')) document.activeElement.blur();
  if(!KEYS.has(k)&&!e.repeat){ const coop=G.mode==='coop';
    if(k==='m'){ AU.init(); const on=AU.toggle(); $('btnMusic').classList.toggle('off',!on); }
    if(G.scene==='house'){ if(k===' '||(!coop&&k==='q')) HouseScene.act(1); else if(k==='q') HouseScene.act(2); if(k==='control'||k==='shift'||(!coop&&k==='e')) HouseScene.help(1); else if(k==='e') HouseScene.help(2);
      if(k==='x') HouseScene.dismiss(1); if(k==='z'&&coop) HouseScene.dismiss(2);
      if(k==='tab') HouseScene.cycleCtrl(e.shiftKey?-1:1); if(k==='f'||k==='pageup'||k==='pagedown') HouseScene.cycleFloor(k==='pageup'?1:-1); }
    if(G.scene==='pack'){ if(k===' '||(!coop&&k==='q')) PackScene.kbAct(1); else if(k==='q') PackScene.kbAct(2); if(k==='control'||k==='shift'||(!coop&&k==='e')) PackScene.kbRot(1); else if(k==='e') PackScene.kbRot(2);
      if(k==='r'){ const P=PackScene; if(P.drags.mouse) P.rotate(P.drags.mouse.p); else if(P.drags.k1||P.cur[1].on) P.kbRot(1); else if(P.sel) P.rotate(P.sel); } } }
  KEYS.add(k); });
window.addEventListener('keyup',e=>{ KEYS.delete(e.key.toLowerCase()); if(e.key===' '&&(G.scene==='house'||G.scene==='pack')&&!QA&&document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#hud,#packBar,#floorTabs')) e.preventDefault(); });
window.addEventListener('blur',()=>KEYS.clear());

/* ---------- botones ---------- */
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{ setLang(b.dataset.lang); AU.sfx('click'); });
function onLangChange(){ if(!$('scrCrew').hidden) openCrew(); if(!$('scrLevels').hidden) openLevels(); if(!$('scrHouses').hidden) openHouses(houseLevel); if(!$('scrFame').hidden) renderFame(); if(!$('scrLobby').hidden){ $('selLv').innerHTML=''; renderLobby(); } lobbyStatus();
  if(G.scene==='house'){ HouseScene.buildTabs(); $('floorTabs').hidden=HouseScene.phase!=='play'||G.lvl.house.floors.length<2; $('helpBar').innerHTML=t(G.mode==='coop'?'hb_coop':'hb_house'); }
  if(G.scene==='pack') $('helpBar').innerHTML=t(G.mode==='coop'?'hb_packcoop':'hb_pack'); updatePauseLabels(); for(const k in hudCache) delete hudCache[k]; if(!$('scrCtrls').hidden) openCtrls(); }
const go=(fn)=>()=>{ AU.init(); AU.sfx('click'); fn(); };
$('btn1p').onclick=go(()=>{ G.mode='1p'; openLogin(); });
$('btnCoop').onclick=go(()=>{ G.mode='coop'; openLogin(); });
$('btnRace').onclick=go(()=>{ G.mode='race'; openLogin(); });
$('btnFame').onclick=go(()=>openFame());
$('btnFameBack').onclick=go(()=>showScreen('scrTitle'));
$('btnCrewBack').onclick=go(()=>openLogin());
$('btnCrewGo').onclick=go(()=>{ lsSet('qq_looks',G.looks); if(G.mode==='race') openLobby(); else openLevels(); });
$('btnLvBack').onclick=go(()=>openCrew());
$('btnHsBack').onclick=go(()=>openLevels());
$('btnHsRandom').onclick=go(()=>{ const k=Math.floor(Math.random()*10); fadeTo(()=>startLevel(houseLevel,k)); });
$('btnLobbyBack').onclick=go(async()=>{ if(Net.named){ try{ await Net.named.leave(); }catch(e){} Net.named=null; Net.peers=[]; } showScreen('scrTitle'); });
$('btnCreate').onclick=go(()=>{ const al='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code=''; for(let i=0;i<4;i++) code+=al[Math.floor(Math.random()*al.length)]; joinRoom(code,'host'); });
$('btnJoin').onclick=go(()=>{ const code=($('inCode').value||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(code.length!==4){ $('lobbyStatus').textContent=t('net_code'); return; } joinRoom(code,'guest'); });
$('btnStartRace').onclick=()=>{ if(!Net.named||!rival()) return; const lv=Number($('selLv').value)||0, k=Math.floor(Math.random()*10), seed=Math.floor(Math.random()*1e9), sid=Date.now(); Net.lastStart=sid;
  Net.named.presence({lv,k,seed,sid}).catch(()=>{}); startRace(lv,k,seed); };
$('btnNext').onclick=go(()=>{ const li=G.lvl.li, n=(li+1<LEVELS.length&&levelOpen(li+1))?li+1:li; $('scrResults').hidden=true; fadeTo(()=>{ G.modal=false; G.timing=false; setScene('title'); openHouses(n); }); });
$('btnRetry').onclick=go(()=>{ const lv=G.lvl; $('scrResults').hidden=true; fadeTo(()=>startLevel(lv.li,lv.k)); });
$('btnResMenu').onclick=go(()=>fadeTo(goMenu));
$('btnLoginGo').onclick=()=>loginGo();
$('btnLoginBack').onclick=go(()=>showScreen('scrTitle'));
$('btnTeacher').onclick=go(()=>openTeacher()); $('btnTeachT').onclick=go(()=>openTeacher());
$('btnTeacherClose').onclick=go(()=>closeTeacher());
$('btnMyClass').onclick=go(()=>openClass());
$('btnOpts').onclick=go(()=>openOpts()); $('btnPOpts').onclick=go(()=>openOpts()); $('btnOptsClose').onclick=go(()=>closeOpts());
$('btnCredits').onclick=go(()=>openCredits()); $('btnCreditsClose').onclick=go(()=>closeCredits());
$('btnClassClose').onclick=go(()=>closeClass());
$('clsJoin').addEventListener('submit',e=>{ e.preventDefault(); joinClass(); });
$('btnClsSend').onclick=()=>sendMine();
$('btnClsLoad').onclick=()=>$('clsFile').click();
$('clsFile').addEventListener('change',async()=>{ const f=[...$('clsFile').files]; $('clsFile').value=''; if(f.length) await loadMine(f); });
for(const id of ['inCls','inClsCode']) $(id).addEventListener('input',e=>{ const v=normCls(e.target.value); if(e.target.value!==v) e.target.value=v; if(id==='inCls'&&$('loginInfo').style.color.includes('brick')) loginInfo(''); });
$('inCls').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); loginGo(); } });
$('btnMusic').onclick=()=>{ AU.init(); const on=AU.toggle(); $('btnMusic').classList.toggle('off',!on); $('btnMusic').blur(); };
$('btnPause').onclick=()=>{ togglePause(true); };
$('btnResume').onclick=go(()=>togglePause(false));
$('btnCtrls').onclick=go(()=>openCtrls());
$('btnCtrlsOk').onclick=go(()=>{ $('scrCtrls').hidden=true; });
$('btnPMusic').onclick=()=>{ AU.init(); const on=AU.toggle(); $('btnMusic').classList.toggle('off',!on); updatePauseLabels(); };
$('btnPLang').onclick=()=>{ setLang(LANGS[(LANGS.indexOf(LANG)+1)%LANGS.length]); };
$('btnPRestart').onclick=go(()=>{ const lv=G.lvl; togglePause(false); $('scrQuestion').hidden=true; G.modal=false; QA=null; fadeTo(()=>startLevel(lv.li,lv.k)); });
$('btnPQuit').onclick=go(()=>{ togglePause(false); fadeTo(goMenu); });
$('btnRotate').onclick=()=>{ const P=PackScene; if(P.sel) P.rotate(P.sel); else toast(t('t_tapfirst')); $('btnRotate').blur(); };

/* ---------- bucle ---------- */
let last=performance.now();
function frame(now){ const dt=Math.min(0.05,(now-last)/1000)*(window.__speed||1); last=now; const S=SCENES[G.scene];
  try{ if(!G.paused&&S.update){ const r=S.update(dt); if(r&&r.catch) r.catch(err=>console.error(err)); } ctx.clearRect(0,0,VW,VH); S.draw(); }catch(err){ console.error(err); }
  Parts.draw(ctx,G.paused?0:dt,viewFloor());
  if(FADE.dir===1){ FADE.a+=dt*3.2; if(FADE.a>=1){ FADE.a=1; FADE.dir=-1; const cb=FADE.cb; FADE.cb=null; try{ cb&&cb(); }catch(err){ console.error(err); } } } else if(FADE.dir===-1){ FADE.a-=dt*3.2; if(FADE.a<=0){ FADE.a=0; FADE.dir=0; } }
  if(FADE.a>0){ ctx.fillStyle='#0f0a14'; for(let y=0;y<VH;y+=4) for(let x=0;x<VW;x+=4){ if(((x/4+y/4*2)%5)/5<FADE.a) ctx.fillRect(x,y,4,4); } }
  Bub.update(G.paused?0:dt); updateHud(); requestAnimationFrame(frame); }
applyOpts(); applyLang(); setScene('title'); showScreen('scrTitle'); FAME.init(); requestAnimationFrame(frame);
