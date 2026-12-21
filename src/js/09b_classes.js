/* =====================================================================
   CLASES Y MAESTROS — sin servidor, igual que Samurai Pizza
   - Cada ordenador guarda sus cuentas de maestro (DB.teachers), cada una con sus clases {code,name}.
   - Crear una cuenta pide antes una multiplicación de 3×2 cifras (barrera para alumnos).
   - Contraseñas con PBKDF2-SHA256 y sal (no se guardan en texto).
   - Código de clase: 4 consonantes (sin vocales: no salen palabras feas). El alumno lo escribe al entrar o en «Mi clase».
   - El alumno entrega su progreso como archivo (Google Classroom); el maestro carga muchos a la vez y ve su clase.
   - Administrador: ADMIN_KEY, la misma contraseña de administrador que Samurai Pizza. Ve todo y gestiona las cuentas.
   ===================================================================== */
const ADMIN_KEY='pbkdf2$210000$205baca85b8c93ba8f7eb18e92cb37db$cdd0f76fa4c894a2d35e02deb986fc8b03f291d291460962754603b26e156069';
const PW_ITER=100000, FILE_SEED=40817;
const hexOf=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function pbkdf2(pw,saltHex,it){ const enc=new TextEncoder(), salt=new Uint8Array(saltHex.match(/../g).map(h=>parseInt(h,16)));
  const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']); return hexOf(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},key,256)); }
const canCrypto=()=>!!(window.crypto&&crypto.subtle);
async function isAdminPw(pw){ if(!ADMIN_KEY||!pw||!canCrypto()) return false; try{ const [,it,salt,h]=ADMIN_KEY.split('$'); return await pbkdf2(pw,salt,+it)===h; }catch(e){ return false; } }
async function makePw(pw){ const s=hexOf(crypto.getRandomValues(new Uint8Array(16))); return {s,h:await pbkdf2(pw,s,PW_ITER)}; }
async function checkPw(tc,pw){ try{ return !!(tc&&tc.s&&tc.h)&&await pbkdf2(pw,tc.s,PW_ITER)===tc.h; }catch(e){ return false; } }
/* firma ligera de los archivos: detecta archivos retocados a mano (no es seguridad real) */
function qhash(str,seed){ let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed; for(let i=0;i<str.length;i++){ const c=str.charCodeAt(i); h1=Math.imul(h1^c,2654435761); h2=Math.imul(h2^c,1597334677); }
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909); h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909); return (4294967296*(2097151&h2)+(h1>>>0)).toString(36); }
const sigOf=list=>qhash(JSON.stringify(list),FILE_SEED);
const dstr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const rnd=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;

/* ---------- archivos ---------- */
/* en un artifact de claude.ai las descargas pasan por la capability `downloads` (el usuario confirma); en la web, enlace normal */
let DLNS=null; const dlns=()=>DLNS||(DLNS=window.claude&&window.claude.use?Promise.resolve(window.claude.use('downloads')).catch(()=>null):Promise.resolve(null));
async function download(name,text,type){ const d=await dlns();
  if(d){ try{ await d.save({filename:name,data:text}); return true; }catch(e){ return false; } }
  const url=URL.createObjectURL(new Blob([text],{type})), a=document.createElement('a'); a.href=url; a.download=name; document.body.append(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); },500); return true; }
setTimeout(dlns,0);
function playersFile(list,name){ const players=JSON.parse(JSON.stringify(list)); download(name,JSON.stringify({app:'que-quepa',v:1,date:dstr(new Date()),sig:sigOf(players),data:{players}},null,1),'application/json'); }
/* devuelve nº de jugadores leídos, -1 si no es un archivo del juego, -2 si se ha retocado a mano */
function readPlayersFile(o){ if(!o||o.app!=='que-quepa'||!o.data||!Array.isArray(o.data.players)) return -1; if(o.sig!==sigOf(o.data.players)) return -2; let n=0;
  for(const p of o.data.players){ if(!p||!/^[A-Z0-9]{3}$/.test(p.ini||'')) continue; const cls=normCls(p.cls); if(p.cls&&cls.length!==4) continue;
    const r=normRec(Object.assign({},p,{cls})); DB.players[r.id]=mergeRec(DB.players[r.id],r); n++; }
  saveDB(); return n; }
async function readFiles(files){ const out={n:0,bad:0,tam:0}; for(const f of files){ let k=-1; try{ k=readPlayersFile(JSON.parse(await f.text())); }catch(e){} if(k===-2) out.tam++; else if(k<0) out.bad++; else out.n+=k; } return out; }
const safeName=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'clase';

/* ---------- clases ---------- */
function allClasses(){ return DB.teachers.flatMap(tc=>tc.classes.map(c=>({...c,owner:tc}))); }
function clsLabel(c){ if(!c) return t('fame_nocls'); const k=allClasses().find(x=>x.code===c); return k&&k.name?`${k.name} · ${c}`:c; }
function newClsCode(){ const A='BCDFGHJKLMNPQRSTVWXZ', used=new Set([...allClasses().map(c=>c.code),...Object.values(DB.players).map(p=>p.cls)]); let c;
  do{ c=''; for(let i=0;i<4;i++) c+=A[rnd(A.length)]; }while(used.has(c)); return c; }

/* ---------- «Mi clase» (alumno) ---------- */
function openClass(){ if(!G.player) return; $('scrClass').hidden=false; $('inClsCode').value=''; $('clsMsg').textContent=''; renderClass(); focusFirst('scrClass'); }
function closeClass(){ $('scrClass').hidden=true; openLevels(); }
function renderClass(){ const r=G.player.rec; $('clsWho').textContent=r.ini; $('clsCur').textContent=r.cls?t('cls_in',{c:clsLabel(r.cls)}):t('cls_none'); $('btnClsSend').disabled=!r.plays; }
function clsMsg(s,bad){ const m=$('clsMsg'); m.textContent=s; m.style.color=bad?'var(--brick)':'var(--leaf)'; }
function joinClass(){ const c=normCls($('inClsCode').value); if(c.length!==4){ clsMsg(t('cls_bad'),true); AU.sfx('bad'); return; }
  const r=G.player.rec; if(r.cls===c){ clsMsg(t('cls_in',{c:clsLabel(c)})); return; }
  const moved=normRec(Object.assign(JSON.parse(JSON.stringify(r)),{cls:c})), merged=mergeRec(DB.players[moved.id],moved);
  if(DB.players[r.id]) delete DB.players[r.id]; if(merged.plays) DB.players[merged.id]=merged; DB.lastCls=c; saveDB();
  G.player.rec=merged; fameMine=merged.id; AU.sfx('good'); clsMsg(t('cls_joined',{c:clsLabel(c)})); $('inClsCode').value=''; renderClass(); }
function sendMine(){ const r=G.player.rec; if(!r.plays) return; playersFile([r],`que-quepa_${r.ini}_${r.cls||'sin-clase'}_${dstr(new Date())}.json`); AU.sfx('good'); clsMsg(t('cls_sent')); }
async function loadMine(files){ const r=G.player.rec; let k=-1, mine=null; try{ const o=JSON.parse(await files[0].text()); k=readPlayersFile(o); if(k>0) mine=DB.players[r.id]; }catch(e){}
  if(k===-2){ clsMsg(t('file_tamper'),true); AU.sfx('bad'); return; } if(k<0){ clsMsg(t('file_bad'),true); AU.sfx('bad'); return; }
  if(mine){ G.player.rec=normRec(mine); } clsMsg(mine?t('cls_loaded'):t('cls_loaded_other')); AU.sfx('good'); renderClass(); }

/* ---------- panel de maestros ---------- */
let TS=null, TVIEW='login', TF='*', TQ=null, TNEXT=null, TMSG=null; const TARM={};
const isAdm=()=>!!(TS&&TS.role==='admin');
const curT=()=>TS&&TS.role==='teacher'?DB.teachers.find(x=>x.id===TS.tid)||null:null;
function myClasses(){ if(isAdm()) return allClasses(); const me=curT(); return me?me.classes.map(c=>({...c,owner:me})):[]; }
function myStudents(all){ const codes=myClasses().map(c=>c.code), list=FAME.all().filter(p=>isAdm()||(p.cls&&codes.includes(p.cls))); return all?list:list.filter(p=>TF==='*'||(TF==='-'?!p.cls:p.cls===TF)); }
function el(tag,props,...kids){ const e=document.createElement(tag); for(const [k,v] of Object.entries(props||{})){ if(k==='on') for(const [ev,fn] of Object.entries(v)) e.addEventListener(ev,fn); else if(k in e) e[k]=v; else e.setAttribute(k,v); }
  for(const k of kids.flat()) if(k!=null&&k!==false) e.append(k instanceof Node?k:String(k)); return e; }
const tbtn=(cls,label,fn,type='button')=>el('button',{className:'btn sm '+cls,type,on:fn?{click:fn}:{}},label);
function armBtn(key,fn){ const b=tbtn('pink',TARM[key]?t('del_sure'):t('del'),async()=>{ if(!TARM[key]){ TARM[key]=1; b.textContent=t('del_sure'); AU.sfx('warn'); return; } delete TARM[key]; b.disabled=true; await fn(); AU.sfx('crash'); }); return b; }
function tGo(v,msg){ TVIEW=v; if(msg!==undefined) TMSG=msg; renderTeacher(); }
function openTeacher(){ $('scrTeacher').hidden=false; TVIEW=TS?'panel':'login'; TMSG=canCrypto()?null:[t('t_no_crypto'),false]; renderTeacher(); }
function closeTeacher(){ $('scrTeacher').hidden=true; TS=null; TVIEW='login'; for(const k in TARM) delete TARM[k]; if(!$('scrFame').hidden){ renderFame(); focusFirst('scrFame'); } else focusFirst('scrTitle'); }
function renderTeacher(){ const box=$('tBody'); box.innerHTML='';
  if(TMSG){ box.append(el('p',{className:'tmsg'+(TMSG[1]?'':' bad')},TMSG[0])); TMSG=null; }
  ({login:vLogin,adult:vAdult,create:vCreate,forgot:vForgot,panel:vPanel}[TVIEW]||vLogin)(box);
  if(!box.querySelector('[data-focus]')) focusFirst('scrTeacher'); }
const focusSoon=e=>{ e.dataset.focus='1'; setTimeout(()=>e.focus({preventScroll:true}),40); return e; };
const field=(label,input)=>el('label',{className:'tfield'},el('span',{},label),input);
function adult(next){ const x=213+rnd(277), y=23+rnd(27); TQ={x,y}; TNEXT=next; tGo('adult'); }

function vLogin(box){ const T=DB.teachers;
  box.append(el('p',{className:'small'},T.length?t('t_login_note'):t('t_none')));
  const sel=el('select',{className:'inp'},T.map(tc=>el('option',{value:tc.id},tc.name||'—'))), pw=focusSoon(el('input',{className:'inp',type:'password',autocomplete:'current-password'}));
  box.append(el('form',{className:'tform',on:{submit:async e=>{ e.preventDefault(); const v=pw.value; if(!v) return; const tc=T.find(x=>x.id===sel.value);
      if(tc&&await checkPw(tc,v)){ TS={role:'teacher',tid:tc.id}; TF='*'; AU.sfx('good'); return tGo('panel'); }
      if(await isAdminPw(v)){ TS={role:'admin'}; TF='*'; AU.sfx('good'); return tGo('panel'); }
      AU.sfx('bad'); tGo('login',[t('bad_pass'),false]); }}},
    T.length?field(t('t_who'),sel):null, field(t('t_pw'),pw), tbtn('green',t('enter'),null,'submit')));
  box.append(el('div',{className:'row'},tbtn('blue',t('t_new'),()=>adult('create')),T.length?tbtn('ghost',t('t_forgot'),()=>adult('forgot')):null)); }
function vAdult(box){ const inp=focusSoon(el('input',{className:'inp',inputMode:'numeric',autocomplete:'off'}));
  box.append(el('form',{className:'tform',on:{submit:e=>{ e.preventDefault(); if(Number(inp.value.replace(/\D/g,''))===TQ.x*TQ.y){ AU.sfx('good'); tGo(TNEXT); } else { AU.sfx('bad'); inp.value=''; tGo('adult',[t('t_adult_bad'),false]); } }}},
    field(t('t_adult',{q:`${TQ.x} × ${TQ.y}`}),inp), tbtn('green',t('continue'),null,'submit')),
    el('div',{className:'row'},tbtn('ghost',t('back'),()=>tGo('login')))); }
function pwPair(){ return [el('input',{className:'inp',type:'password',autocomplete:'new-password'}),el('input',{className:'inp',type:'password',autocomplete:'new-password'})]; }
function pwCheck(a,b){ if(a.length<4) return t('t_pw_short'); if(a!==b) return t('t_pw_diff'); return null; }
function vCreate(box){ const name=focusSoon(el('input',{className:'inp',maxLength:30,autocomplete:'off'})), [p1,p2]=pwPair();
  box.append(el('form',{className:'tform',on:{submit:async e=>{ e.preventDefault(); const n=name.value.trim().slice(0,30); if(!n){ name.focus(); return; } const bad=pwCheck(p1.value,p2.value); if(bad){ AU.sfx('bad'); p1.value=p2.value=''; TMSG=[bad,false]; return renderTeacher(); }
      if(!canCrypto()) return tGo('create',[t('t_no_crypto'),false]); const id='t'+Date.now().toString(36)+rnd(1296).toString(36);
      DB.teachers.push(Object.assign({id,name:n,classes:[]},await makePw(p1.value))); saveDB(); TS={role:'teacher',tid:id}; TF='*'; AU.sfx('good'); tGo('panel',[t('t_welcome',{n}),true]); }}},
    field(t('t_name'),name), field(t('t_pw'),p1), field(t('t_pw2'),p2), tbtn('green',t('t_create'),null,'submit')),
    el('div',{className:'row'},tbtn('ghost',t('back'),()=>tGo('login')))); }
function vForgot(box){ const T=DB.teachers, sel=el('select',{className:'inp'},T.map(tc=>el('option',{value:tc.id},tc.name||'—'))), [p1,p2]=pwPair(); focusSoon(p1);
  box.append(el('p',{className:'small'},t('t_forgot_note')), el('form',{className:'tform',on:{submit:async e=>{ e.preventDefault(); const bad=pwCheck(p1.value,p2.value); if(bad){ AU.sfx('bad'); p1.value=p2.value=''; TMSG=[bad,false]; return renderTeacher(); }
      const tc=T.find(x=>x.id===sel.value); if(!tc) return; Object.assign(tc,await makePw(p1.value)); saveDB(); AU.sfx('good'); tGo('login',[t('t_pw_reset'),true]); }}},
    field(t('t_who'),sel), field(t('t_pw'),p1), field(t('t_pw2'),p2), tbtn('green',t('t_save'),null,'submit')),
    el('div',{className:'row'},tbtn('ghost',t('back'),()=>tGo('login')))); }

const pct=q=>{ const n=q?q.ok+q.bad:0; return n?Math.round(q.ok/n*100)+'%':'—'; };
const lastDay=ms=>ms?new Date(ms).toLocaleDateString({es:'es-ES',en:'en-US',zh:'zh-HK'}[LANG],{day:'numeric',month:'short'}):'—';
function vPanel(box){ const me=curT(); if(!me&&!isAdm()){ TS=null; return vLogin(box); }
  const adm=isAdm(), cls=myClasses(), all=FAME.all();
  box.append(el('div',{className:'row tbar'},el('b',{},adm?t('t_admin'):t('t_hello',{n:me.name})),tbtn('ghost',t('t_logout'),()=>{ TS=null; tGo('login'); })));
  box.append(el('p',{className:'small'},t('t_help')));
  /* clases */
  box.append(el('h3',{},adm?t('t_allclasses'):t('t_classes')));
  const ctb=el('tbody'); for(const c of cls) ctb.append(el('tr',{},el('td',{},c.name||'—'),el('td',{className:'code'},c.code),el('td',{className:'r'},all.filter(p=>p.cls===c.code).length),adm?el('td',{},c.owner.name):null,
    el('td',{className:'r'},armBtn('c'+c.code,()=>{ c.owner.classes=c.owner.classes.filter(x=>x.code!==c.code); saveDB(); if(TF===c.code) TF='*'; tGo('panel',[t('t_cls_gone',{c:c.code}),true]); }))));
  if(!cls.length) ctb.append(el('tr',{},el('td',{colSpan:5,className:'small'},adm?t('t_no_cls_adm'):t('t_no_cls'))));
  box.append(el('table',{className:'fame tt'},el('thead',{},el('tr',{},el('th',{},t('t_cls_name')),el('th',{},t('t_cls_code')),el('th',{className:'r'},t('t_cls_n')),adm?el('th',{},t('t_cls_owner')):null,el('th',{}))),ctb));
  if(me){ const inp=el('input',{className:'inp',maxLength:30,placeholder:t('t_cls_ph'),autocomplete:'off'});
    box.append(el('form',{className:'row',on:{submit:e=>{ e.preventDefault(); const name=inp.value.trim().slice(0,30)||`${t('my_class')} ${me.classes.length+1}`, code=newClsCode();
      me.classes.push({code,name}); saveDB(); AU.sfx('good'); tGo('panel',[t('t_cls_made',{c:code,n:name}),true]); }}},inp,tbtn('green',t('t_cls_new'),null,'submit'))); }
  /* alumnos */
  box.append(el('h3',{},t('t_students')));
  const fsel=el('select',{className:'inp',on:{change:()=>{ TF=fsel.value; tGo('panel'); }}},el('option',{value:'*'},t('t_filter_all')),cls.map(c=>el('option',{value:c.code},`${c.name} · ${c.code}`)),adm?el('option',{value:'-'},t('fame_nocls')):null);
  fsel.value=[...fsel.options].some(o=>o.value===TF)?TF:'*';
  const fin=el('input',{type:'file',accept:'.json,application/json',multiple:true,hidden:true,on:{change:async()=>{ const r=await readFiles([...fin.files]); fin.value='';
    const msg=[t('t_loaded',{n:r.n}),r.tam?t('t_tamper_n',{n:r.tam}):'',r.bad?t('t_bad_n',{n:r.bad}):''].filter(Boolean).join(' '); AU.sfx(r.n&&!r.bad&&!r.tam?'good':'bad'); tGo('panel',[msg,!r.bad&&!r.tam]); }}});
  const list=myStudents(false);
  box.append(el('div',{className:'row'},fsel,tbtn('blue',t('t_load'),()=>fin.click()),fin,tbtn('ghost',t('t_csv'),()=>csvFile(list)),tbtn('ghost',t('t_backup'),()=>playersFile(myStudents(true),`que-quepa_copia_${dstr(new Date())}.json`))));
  const stb=el('tbody'); for(const p of list){ const q=p.q||{};
    stb.append(el('tr',{},el('td',{className:'ini'},p.ini),el('td',{className:'small'},p.cls||'—'),el('td',{className:'r'},p.total||0),el('td',{className:'r'},`${p.levels||0}/${LEVELS.length}`),el('td',{className:'r'},'★ '+(p.starsTotal||0)),
      el('td',{className:'r'},pct(q.area)),el('td',{className:'r'},pct(q.shape)),el('td',{className:'r'},pct(q.truck)),el('td',{className:'r small'},lastDay(p.at)),
      el('td',{className:'r'},armBtn('p'+p.id,async()=>{ await FAME.remove(p.id); tGo('panel',[t('deleted',{ini:p.ini}),true]); })))); }
  if(!list.length) stb.append(el('tr',{},el('td',{colSpan:10,className:'small'},t('t_no_students'))));
  box.append(el('table',{className:'fame tt'},el('thead',{},el('tr',{},[t('f_name'),t('t_cls_code'),t('f_total'),t('f_levels'),t('f_stars'),t('t_area'),t('t_shape'),t('t_truck'),t('t_last'),''].map((h,i)=>el('th',{className:i>=2&&i<9?'r':''},h)))),stb));
  box.append(el('p',{className:'small'},t('t_pct_note')));
  box.append(el('div',{className:'row'},tbtn('pink',G.unlockAll?t('unlock_all_on'):t('unlock_all_off'),()=>{ G.unlockAll=!G.unlockAll; AU.sfx('click'); tGo('panel'); })));
  /* administrador: cuentas de maestro */
  if(adm){ box.append(el('h3',{},t('t_teachers'))); const ttb=el('tbody');
    for(const tc of DB.teachers) ttb.append(el('tr',{},el('td',{},tc.name||'—'),el('td',{className:'r'},tc.classes.length),el('td',{className:'r'},armBtn('t'+tc.id,()=>{ DB.teachers=DB.teachers.filter(x=>x!==tc); saveDB(); tGo('panel',[t('t_teacher_gone',{n:tc.name}),true]); }))));
    if(!DB.teachers.length) ttb.append(el('tr',{},el('td',{colSpan:3,className:'small'},t('t_none'))));
    box.append(el('table',{className:'fame tt'},el('thead',{},el('tr',{},el('th',{},t('t_name')),el('th',{className:'r'},t('t_classes')),el('th',{}))),ttb)); } }
function csvFile(list){ const esc=v=>'"'+String(v).replace(/"/g,'""')+'"', q=(p,k)=>pct((p.q||{})[k]);
  const head=[t('f_name'),t('t_cls_code'),t('t_cls_name'),t('f_total'),t('f_levels'),t('f_stars'),t('t_area'),t('t_shape'),t('t_truck'),t('t_free'),t('t_games'),t('r_broken'),t('t_minutes'),t('t_last')];
  const rows=list.map(p=>[p.ini,p.cls||'',p.cls?(allClasses().find(c=>c.code===p.cls)||{}).name||'':'',p.total||0,p.levels||0,p.starsTotal||0,q(p,'area'),q(p,'shape'),q(p,'truck'),q(p,'free'),p.plays||0,p.broken||0,Math.round((p.secs||0)/60),p.at?dstr(new Date(p.at)):'']);
  download(`que-quepa_${safeName(TF==='*'?'alumnos':TF)}_${dstr(new Date())}.csv`,'\ufeff'+[head,...rows].map(r=>r.map(esc).join(',')).join('\n'),'text/csv'); AU.sfx('good'); }
