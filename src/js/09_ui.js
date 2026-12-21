/* =====================================================================
   UI: preguntas, pantallas, resultados, salón de la fama, pausa
   ===================================================================== */
const G={player:null,unlockAll:false,scene:'title',mode:'1p',lvl:null,err:0,time:0,timing:false,modal:false,paused:false,race:false,looks:null,best:lsGet('qq_best2',{})};
G.looks=lsGet('qq_looks',null)||[{skin:1,hair:0,hairC:1,outfit:0,acc:1},{skin:3,hair:2,hairC:6,outfit:2,acc:4}];
const FADE={a:0,dir:0,cb:null};
function fadeTo(cb){ FADE.dir=1; FADE.cb=cb; }
const SCREENS=['scrTitle','scrLogin','scrCrew','scrLevels','scrHouses','scrLobby','scrFame'];
function showScreen(id){ for(const s of SCREENS) $(s).hidden=(s!==id); if(id) focusFirst(id); }
function setScene(name){ if(G.scene==='house'&&name!=='house'){ Bub.clear(); $('labels').innerHTML=''; HouseScene.lbls=new Map(); } G.scene=name; const S=SCENES[name]; S.enter&&S.enter();
  const inGame=name==='house'||name==='pack'; $('hud').hidden=!inGame; if(name!=='pack') $('packBar').hidden=true; if(name!=='house') $('floorTabs').hidden=true; if(!inGame) $('helpBar').hidden=true; if(!inGame) AU.play(0); }

/* ---------- opciones de respuesta ---------- */
function makeOptions(n,extra,rng=Math.random){ const out=[n]; for(const v of shuffle(extra.slice(),rng)){ if(v>0&&v!==n&&!out.includes(v)) out.push(v); if(out.length===4) break; }
  let k=2; while(out.length<4){ const v=n+(k%2?-1:1)*Math.ceil(k/2); if(v>0&&!out.includes(v)) out.push(v); k++; } return shuffle(out,rng); }
function areaOptions(a,b){ const n=a*b, first=[a+b,2*(a+b)].filter(v=>v!==n), ex=[n+a,n-a,n+b,n-b,(a+1)*b,a*(b+1),n+10,n-10,n+1,n-1];
  const opts=makeOptions(n,[...first.slice(0,1),...ex]); if(first.length&&!opts.includes(first[0])){ const i=opts.findIndex(v=>v!==n); opts[i]=first[0]; } return opts; }

/* ---------- preguntas ---------- */
let QA=null;
const qctx=$('qcv').getContext('2d'); qctx.imageSmoothingEnabled=false;
let askChain=Promise.resolve();
function ask(cfg){ const pr=askChain.then(()=>askNow(cfg)); askChain=pr.catch(()=>{}); return pr; }
function askNow(cfg){ return new Promise(res=>{
  G.modal=true; $('qTitle').textContent=cfg.title; $('qSub').textContent=cfg.sub||''; const qn=$('qNote'); qn.hidden=!cfg.note; qn.textContent=cfg.note||''; qn.className='qnote'+(cfg.noteFrag?' frag':''); AU.sfx('chime'); $('qPrompt').textContent=cfg.prompt; $('qHint').textContent=''; $('qFeedback').textContent='';
  const opts=$('qOpts'); opts.innerHTML=''; opts.classList.toggle('typed',!!OPT.type); let wrong=0, done=false; QA={cfg,hint:0}; drawQ();
  /* el: botón (o campo de texto) que se marca bien/mal */
  const judge=(v,el)=>{ if(done) return;
    if(v===cfg.answer){ done=true; qStat(cfg.kind,wrong===0); el.classList.remove('bad'); el.classList.add('good'); if(el.tagName==='BUTTON') el.textContent=v+' ✓'; AU.sfx('good'); $('qFeedback').textContent=cfg.good; QA.hint=Math.max(QA.hint,1); drawQ();
      setTimeout(()=>{ $('scrQuestion').hidden=true; G.modal=false; QA=null; res(wrong); },950); return true; }
    wrong++; G.err++; el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); AU.sfx('bad'); QA.hint=Math.min(2,QA.hint+1); $('qHint').textContent=cfg.hints[QA.hint-1]||''; drawQ(); netProgress(); return false; };
  if(OPT.type){ const inp=document.createElement('input'); inp.className='inp qin'; inp.id='qIn'; inp.inputMode='numeric'; inp.autocomplete='off'; inp.maxLength=4; inp.placeholder=t('q_type_ph'); inp.setAttribute('aria-label',cfg.prompt);
    const ok=document.createElement('button'); ok.type='submit'; ok.className='btn green'; ok.textContent=t('q_check');
    const f=document.createElement('form'); f.className='qform'; f.append(inp,ok); f.onsubmit=e=>{ e.preventDefault(); const v=parseInt(inp.value.replace(/\D/g,''),10); if(isNaN(v)){ inp.focus(); return; } if(!judge(v,inp)){ inp.value=''; inp.focus(); } };
    inp.addEventListener('input',()=>{ const v=inp.value.replace(/\D/g,''); if(v!==inp.value) inp.value=v; });
    opts.appendChild(f); }
  else cfg.options.forEach((v,i)=>{ const b=document.createElement('button'); b.type='button'; b.className='btn opt2'; b.textContent=v; b.id='qopt'+i;
    b.onclick=()=>{ if(done||b.disabled) return; if(!judge(v,b)){ b.disabled=true; b.textContent=v+' ✗'; } };
    opts.appendChild(b); });
  $('scrQuestion').hidden=false; setTimeout(()=>{ const f=opts.querySelector('input,button'); f&&f.focus({preventScroll:true}); },60);
}); }
function drawQ(){ if(!QA) return; const c=qctx; c.clearRect(0,0,120,90); QA.cfg.draw(c,QA.hint); }
const PARTCOL=['rgba(255,210,63,0.45)','rgba(87,167,217,0.45)','rgba(124,207,91,0.45)'];
function qGrid(c,ox,oy,cells,w,h,cs,hint,parts){
  if(hint>=1){ if(parts&&parts.length>1) parts.forEach((r,i)=>{ c.fillStyle=PARTCOL[i%3]; c.fillRect(ox+r.x*cs,oy+r.y*cs,r.w*cs,r.h*cs); });
    else for(let j=0;j<h;j++){ c.fillStyle=j%2?'rgba(87,167,217,0.3)':'rgba(255,210,63,0.32)'; c.fillRect(ox,oy+j*cs,w*cs,cs); } }
  c.fillStyle='rgba(255,255,255,0.75)'; for(const [a,b] of cells){ c.fillRect(ox+a*cs,oy+b*cs,cs,1); c.fillRect(ox+a*cs,oy+b*cs,1,cs); }
  outlineCells(c,cells,ox,oy,cs,C.ol,0);
  for(let i=0;i<w;i++){ const s=String(i+1); ptext(c,s,ox+i*cs+Math.floor((cs-ptw(s))/2),oy-7,C.ol); }
  for(let j=0;j<h;j++){ const s=String(j+1); ptext(c,s,ox-3-ptw(s),oy+j*cs+Math.floor((cs-5)/2),C.ol); } }
function qFloor(c){ R(c,0,0,120,90,'#e2d9c8'); for(let y=0;y<90;y+=10) for(let x=0;x<120;x+=10) if(((x+y)/10)%2===0) R(c,x,y,10,10,'#d6ccb9'); }
function drawQFurn(it){ return (c,hint)=>{ qFloor(c); const w=it.w, h=it.h, cs=Math.min(16,Math.floor(Math.min(100/w,72/h))); const ox=Math.floor((120-w*cs)/2)+4, oy=Math.floor((90-h*cs)/2)+4;
  if(it.shaped) drawMask(c,it,ox,oy,cs,it.cells); else drawFurnRaw(c,it,ox,oy,cs); qGrid(c,ox,oy,it.cells,w,h,cs,hint,it.parts); }; }
function drawQTruck(L,pieces){ return (c,hint)=>{ R(c,0,0,120,90,'#4c4855'); const bays=L.bays.map(([W,H])=>({W,H})); let cs=14, geo;
  for(;cs>=3;cs--){ geo=vehGeom(L.veh,{open:true,t:2,cs,bays,cl:12}); if(geo.len<=108&&geo.wid<=76) break; }
  const x=Math.floor((120-geo.len)/2)+3, y=Math.floor((90-geo.wid)/2)+5;
  drawVehicle(c,L.veh,x,y,{open:true,t:2,cs,bays,doors:1,cl:12});
  geo.segs.forEach((s,bi)=>{ const bx=x+s.x0+2, by=y+2; if(pieces) for(const p of pieces) if(p.inTruck&&p.bay===bi) drawPiece(c,p,bx+p.gx*cs,by+p.gy*cs,cs);
    const cells=[]; for(let a=0;a<s.W;a++) for(let b=0;b<s.H;b++) cells.push([a,b]);
    if(cs>=5){ c.fillStyle='rgba(255,255,255,0.5)'; for(const [a,b] of cells){ c.fillRect(bx+a*cs,by+b*cs,cs,1); c.fillRect(bx+a*cs,by+b*cs,1,cs); } }
    if(hint>=1&&!pieces){ c.fillStyle=PARTCOL[bi]; c.fillRect(bx,by,s.W*cs,s.H*cs); }
    if(cs>=6){ for(let i=0;i<s.W;i++){ const ss=String(i+1); if(cs>=8||i%2===0) ptext(c,ss,bx+i*cs+Math.floor((cs-ptw(ss))/2),y-7,'#f7ecd6'); } } });
  }; }
function itemNote(it){ const a=[]; if(it.rare) a.push(t('q_rare',{r:tn(it.rare)})); if(it.fragile&&!it.broken) a.push(t('q_frag')); return a.join(' '); }
function askArea(it){ const n=it.area, note=itemNote(it), noteFrag=!!it.fragile;
  if(!it.shaped){ const w=it.w, h=it.h; if(n<=2&&!note){ toast(t('t_cells',{name:tn(it.name),w,h,n,c:t('cells')}),1800); return Promise.resolve(true); }
    const fil=h===1?t('fila'):t('filas');
    return ask({kind:'area',title:tn(it.name),sub:t('q_size',{w,h}),note,noteFrag,prompt:t('q_cells'),answer:n,options:areaOptions(w,h),good:t('q_good',{w,h,n}),
      hints:[t('h_rows1',{h,fil}),t('h_rows2',{h,fil,w,sum:Array(h).fill(w).join(' + ')})],draw:drawQFurn(it)}).then(()=>true); }
  const parts=it.parts, sum=parts.map(r=>r.w*r.h).join(' + '), ptxt=parts.map(r=>`${r.w} × ${r.h} = ${r.w*r.h}`).join(' · ');
  return ask({kind:'shape',title:tn(it.name),sub:t('q_shape',{s:it.shapeType}),note,noteFrag,prompt:t('q_cells'),answer:n,
    options:makeOptions(n,[it.w*it.h,n+parts[1].w,n-parts[1].w,n+2,n-2,parts[0].w*parts[0].h,it.w+it.h]),good:t('q_goodsh',{sum,n}),
    hints:[t('h_sh1'),t('h_sh2',{parts:ptxt,sum:sum+' = ?'})],draw:drawQFurn(it)}).then(()=>true); }
function askTruck(L){ const n=L.cells;
  if(L.bays.length===1){ const [W,H]=L.bays[0]; return ask({kind:'truck',title:tn(L.vn),sub:t('q_box',{w:W,h:H}),prompt:t('q_truck'),answer:n,options:areaOptions(W,H),good:t('q_truckgood',{eq:`${W} × ${H} = ${n}`}),
      hints:[t('h_rows1',{h:H,fil:t('filas')}),t('h_rows2',{h:H,fil:t('filas'),w:W,sum:Array(H).fill(W).join(' + ')})],draw:drawQTruck(L,null)}); }
  const [a,b]=L.bays, x=a[0]*a[1], y=b[0]*b[1], as=`${a[0]} × ${a[1]}`, bs=`${b[0]} × ${b[1]}`;
  return ask({kind:'truck',title:tn(L.vn),sub:t('q_box2',{a:as,b:bs}),prompt:t('q_truck'),answer:n,options:makeOptions(n,[x,y,n-8,n+8,a[0]+a[1]+b[0]+b[1],x*2,n+10]),good:t('q_truckgood',{eq:`${x} + ${y} = ${n}`}),
    hints:[t('h_t2',{a:as,b:bs,x,y}),t('h_t3',{x,y})],draw:drawQTruck(L,null)}); }

/* ---------- escena de título ---------- */
let titleLv=null;
const TitleScene={
  enter(){ if(!titleLv){ const s=UID; titleLv=buildLevel(2,0,4242); } this.t=this.t||0; },
  update(dt){ this.t+=dt; },
  draw(){ ctx.drawImage(titleLv.floorBG[titleLv.house.gi],0,0); ctx.drawImage(titleLv.roof,0,0);
    const g=vehGeom('truck'), x=((this.t*46)%(VW+220))-110; drawVehicle(ctx,'truck',VW-x-g.len,VAN_Y-g.wid/2,{});
    const b=Math.floor(this.t*4)%2; const L1=G.looks[0], L2=G.looks[1];
    const big=(L,x,y,fr,item,col)=>{ ctx.drawImage(chibiCanvas(L,'f',fr,'carry',false),x-20,y-60,40,60); drawFurnRaw(ctx,{id:item,col,seed:3,w:2,h:2},x-16,y-60-34,16); };
    big(L1,64,248-b*3,b?1:3,'caja','#c4504a'); big(L2,VW-64,248-(1-b)*3,b?3:1,'carnivora','#4f7fb8');
  },
};

/* ---------- equipo (personalización) ---------- */
const OPTS=[{k:'skin',lab:'skin',n:SKINS.length,sw:i=>SKINS[i]},{k:'hair',lab:'hair',n:HAIRS.length,name:i=>tn(HAIRS[i])},{k:'hairC',lab:'hairc',n:HAIRC.length,sw:i=>HAIRC[i]},
  {k:'outfit',lab:'outfit',n:OUTFITS.length,sw:i=>OUTFITS[i]},{k:'acc',lab:'acc',n:ACCS.length,name:i=>tn(ACCS[i])}];
let crewTimer=null;
function openCrew(){ showScreen('scrCrew'); const box=$('crewCards'); box.innerHTML=''; const n=G.mode==='coop'?2:1;
  for(let p=0;p<n;p++){ const card=document.createElement('div'); card.className='panel crewcard p'+(p+1);
    const h=document.createElement('h3'); h.textContent=t('player',{n:p+1}); card.appendChild(h);
    const cnv=document.createElement('canvas'); cnv.width=20; cnv.height=30; cnv.id='crewcv'+p; card.appendChild(cnv);
    const opts=document.createElement('div'); opts.className='opts';
    OPTS.forEach(o=>{ const row=document.createElement('div'); row.className='opt'; const lab=document.createElement('span'); lab.className='lab'; lab.textContent=t(o.lab);
      const prev=document.createElement('button'); prev.type='button'; prev.className='arr'; prev.textContent='◀'; prev.setAttribute('aria-label',t(o.lab)+' −');
      const val=document.createElement('span'); val.className='val'; const next=document.createElement('button'); next.type='button'; next.className='arr'; next.textContent='▶'; next.setAttribute('aria-label',t(o.lab)+' +');
      const upd=()=>{ const i=G.looks[p][o.k]; val.innerHTML=''; if(o.sw){ const s=document.createElement('span'); s.className='sw'; s.style.background=o.sw(i); val.appendChild(s); val.appendChild(document.createTextNode(String(i+1))); } else val.textContent=o.name(i); };
      prev.onclick=()=>{ G.looks[p][o.k]=(G.looks[p][o.k]-1+o.n)%o.n; upd(); AU.sfx('click'); lsSet('qq_looks',G.looks); };
      next.onclick=()=>{ G.looks[p][o.k]=(G.looks[p][o.k]+1)%o.n; upd(); AU.sfx('click'); lsSet('qq_looks',G.looks); };
      upd(); row.append(lab,prev,val,next); opts.appendChild(row); });
    const rnd=document.createElement('button'); rnd.type='button'; rnd.className='btn ghost sm'; rnd.textContent=t('random'); rnd.onclick=()=>{ G.looks[p]=randomLook(); lsSet('qq_looks',G.looks); openCrew(); AU.sfx('click'); }; opts.appendChild(rnd);
    card.appendChild(opts); box.appendChild(card); }
  clearInterval(crewTimer); let f=0; const poses=['walk','walk','walk','walk','cheer','cheer'];
  crewTimer=setInterval(()=>{ if($('scrCrew').hidden){ clearInterval(crewTimer); return; } f++; for(let p=0;p<n;p++){ const c=$('crewcv'+p); if(!c) continue; const cc=c.getContext('2d'); cc.clearRect(0,0,20,30); const pose=poses[Math.floor(f/8)%poses.length]; cc.drawImage(chibiCanvas(G.looks[p],'f',pose==='cheer'?f%2:[1,0,3,0][f%4],pose,f%25===0),0,0); } },160); }

/* ---------- niveles y casas ---------- */
function bestFor(li,k){ return G.best[li+'-'+k]; }
function starHTML(n){ let s=''; for(let i=0;i<3;i++) s+=i<n?'★':'<span class="off">★</span>'; return s; }
function openLevels(){ showScreen('scrLevels'); const grid=$('lvGrid'); grid.innerHTML='';
  LEVELS.forEach((L,i)=>{ const b=document.createElement('button'); b.type='button'; b.className='card'; b.id='lv'+i;
    const cnv=document.createElement('canvas'); cnv.width=112; cnv.height=56; const c=cnv.getContext('2d'); c.imageSmoothingEnabled=false; R(c,0,0,112,56,'#4a4652'); for(let x=0;x<112;x+=14) R(c,x,48,8,2,'#e8d9a8');
    const g=vehGeom(L.veh), sc=Math.min(1,104/g.len); c.save(); c.translate(56-g.len*sc/2,26-g.wid*sc/2); c.scale(sc,sc); drawVehicle(c,L.veh,0,0,{}); c.restore();
    const open=levelOpen(i), done=housesDone(i); let best=0; const r=G.player&&G.player.rec; for(let k=0;k<10;k++){ const v=r&&r.hs?r.hs[i+'-'+k]:0; if(v) best=Math.max(best,v); } b.disabled=!open;
    b.innerHTML=`<span class="num">${t('level')} ${i+1}</span>`; b.appendChild(cnv);
    const v=document.createElement('span'); v.className='veh'; v.textContent=tn(L.vn); b.appendChild(v);
    const m=document.createElement('span'); m.className='meta'; m.innerHTML=`<span>${L.bays.map(([W,H])=>W+' × '+H).join(' + ')} = ${L.cells}</span><span class="stars">${starHTML(best)}</span>`; b.appendChild(m);
    const st=document.createElement('span'); st.className=open?'meta':'lock'; st.textContent=open?t('houses_info',{d:done.length}).split('·')[0]:t('locked',{n:i}); b.appendChild(st);
    b.onclick=()=>{ if(!levelOpen(i)) return; AU.sfx('click'); openHouses(i); }; grid.appendChild(b); }); focusFirst('scrLevels'); }
let houseLevel=0;
function openHouses(li){ houseLevel=li; showScreen('scrHouses'); $('housesTitle').textContent=t('houses_t',{n:li+1}); const grid=$('hsGrid'); grid.innerHTML=''; const L=LEVELS[li]; const done=housesDone(li); $('housesInfo').textContent=t(done.length>=3?'houses_info_ok':'houses_info',{d:done.length});
  for(let k=0;k<10;k++){ const th=THEMES[houseTheme(li,k)]; const b=document.createElement('button'); b.type='button'; b.className='card'; b.id='hs'+k;
    const cnv=document.createElement('canvas'); cnv.width=80; cnv.height=40; const c=cnv.getContext('2d');
    const envc={grass:'#5f9a3e',city:'#9c958c',forest:'#3f7a35',sand:'#e3c98f',garden:'#629f40',snow:'#e8eef3',spooky:'#4a3f55',farm:'#6a9c3c'}[th.env]; R(c,0,0,80,40,envc);
    const rw=24+L.HW, rh=12+Math.round(L.HH*0.9); box(c,40-rw/2,20-rh/2,rw,rh,th.roof); R(c,40-rw/2+2,20,rw-4,2,shade(th.roof,-0.4)); box(c,40+rw/4,20-rh/2+3,4,4,'#9a5a44');
    const kinds=L.floors===1?1:L.floors; for(let i=0;i<kinds;i++) R(c,40-rw/2+3+i*5,20+4,3,3,'#8fb8d8');
    b.appendChild(cnv); const nm=document.createElement('span'); nm.className='tenant'; nm.textContent=houseName(li,k); b.appendChild(nm);
    const fl=(done.includes(k)?'✓ ':'')+(L.floors===1?t('floors_1'):t('floors_n',{n:L.floors})); const r=G.player&&G.player.rec; const hs=r&&r.hs?r.hs[li+'-'+k]||0:0; if(done.includes(k)) b.classList.add('done');
    const m=document.createElement('span'); m.className='meta'; m.innerHTML=`<span>${fl}</span><span class="stars">${starHTML(hs)}</span>`; b.appendChild(m);
    b.onclick=()=>{ AU.init(); AU.sfx('click'); fadeTo(()=>startLevel(li,k)); }; grid.appendChild(b); } focusFirst('scrHouses'); }

/* ---------- flujo ---------- */
function startLevel(li,k,seed,race){ G.race=!!race; G.qs={}; G.err=0; G.broken=0; G.time=0; G.timing=false; Parts.clear(); Bub.clear(); G.paused=false; $('scrPause').hidden=true;
  G.lvl=buildLevel(li,k,seed==null?Math.floor(Math.random()*1e9):seed);
  showScreen(null); $('scrResults').hidden=true; setScene('house'); }
const stars=err=>err===0?3:err<=2?2:1;
function scoreOf(lv,time,err,broken){ const par=lv.cells*5+60; return Math.max(0,Math.round(lv.cells*20+stars(err)*300+Math.max(0,par-time)*5-err*40-(broken||0)*250)); }
const CHEERS={es:['¡Ni una casilla fuera de sitio!','¡Tu equipo está que lo peta!','¡Multiplicaciones de campeonato!','¡Eres el Tetris de los muebles!','¡El camión te pita de alegría!','¡Mudanza exprés!','¡Área dominada!','¡Los mozos piden autógrafos!'],
  en:['Not a single square out of place!','Your crew is on fire!','Champion-level multiplying!','You are the Tetris master of furniture!','The truck honks with joy!','Express removal!','Area: mastered!','The movers want your autograph!']};
function showResults(){ const lv=G.lvl, st=stars(G.err), score=scoreOf(lv,G.time,G.err,G.broken), fin=lv.li===LEVELS.length-1;
  $('resPanel').classList.toggle('final',fin); $('trophy').hidden=!fin; if(fin) drawTrophy();
  $('resTitle').textContent=fin?t('w_final'):t('w_title'); $('resCheer').textContent=fin?t('w_finalcheer'):pick(CHEERS[LANG]);
  $('resStars').innerHTML=starHTML(st); $('resScore').textContent=score; $('resTime').textContent=fmtTime(G.time); $('resErr').textContent=G.err; $('resCells').textContent=`${lv.area} / ${lv.cells}`; $('resBroken').textContent=G.broken?`${G.broken} (−${G.broken*250})`:'0';
  const key=lv.li+'-'+lv.k, b=G.best[key]; if(!G.race&&(!b||score>b.score)){ G.best[key]={stars:Math.max(st,b?b.stars:0),time:Math.round(G.time),score}; lsSet('qq_best2',G.best); }
  $('btnNext').hidden=G.race; $('btnRetry').hidden=G.race; $('btnResMenu').textContent=G.race?t('back_room'):t('menu'); $('btnNext').textContent=t('next_house');
  $('resRace').hidden=!G.race; if(G.race) updateRaceResult();
  $('scrResults').hidden=false; $('hud').hidden=true; $('helpBar').hidden=true;
  G.lastScore={score,lv:lv.li,stars:st,time:Math.round(G.time),err:G.err,house:lv.k,mode:G.mode};
  AU.sfx('cheer'); focusFirst('scrResults');
  if(G.player){ const before=levelOpen(lv.li+1);
    FAME.save(G.player.rec,lv.li,lv.k,score,st,G.mode,G.qs,G.broken,G.time).then(out=>{ G.player.rec=out.rec; fameMine=out.rec.id; const r=FAME.rankOf(out.rec)||1;
      toast(out.ok?t(out.rec.cls?'autosaved_cls':'autosaved',{ini:out.rec.ini,total:out.rec.total,r}):t('save_fail'),4200);
      if(!before&&lv.li+1<LEVELS.length&&levelOpen(lv.li+1)){ setTimeout(()=>{ toast(t('unlocked',{n:lv.li+2}),4000); AU.sfx('sparkle'); },1800); }
      $('btnNext').textContent=(lv.li+1<LEVELS.length&&levelOpen(lv.li+1))?t('next_level'):t('next_house'); }); } }
function drawTrophy(){ const c=$('trophy').getContext('2d'); c.clearRect(0,0,32,32); const g=C.gold, gd=C.goldD;
  box(c,9,3,14,13,g); R(c,10,4,4,1,'#ffe48a'); box(c,3,5,6,7,g); R(c,5,7,3,3,'#2e2238'); box(c,23,5,6,7,g); R(c,24,7,3,3,'#2e2238'); box(c,13,16,6,5,gd); box(c,9,21,14,4,g); box(c,7,25,18,4,'#7a5030'); R(c,14,8,4,4,'#ffffff'); ptext(c,'1',15,8,C.ol); }
function goMenu(){ $('scrResults').hidden=true; $('scrQuestion').hidden=true; $('scrPause').hidden=true; G.modal=false; G.paused=false; QA=null; G.timing=false;
  if(G.race&&Net.named){ G.race=false; Net.named.presence({ph:'sala',done:false,sid:Net.role==='host'?0:null}).catch(()=>{}); setScene('title'); openLobby(); }
  else { G.race=false; setScene('title'); openLevels(); } }

/* ---------- opciones y créditos ---------- */
const OPT_KEYS=['cb','calm','big','type'];
function openOpts(){ $('scrOpts').hidden=false; renderOpts(); focusFirst('scrOpts'); }
function renderOpts(){ const box=$('optList'); box.innerHTML='';
  for(const k of OPT_KEYS){ const b=document.createElement('button'); b.type='button'; b.className='optrow'; b.id='opt_'+k; b.setAttribute('aria-pressed',String(!!OPT[k]));
    const tx=document.createElement('span'); tx.className='optx'; const h=document.createElement('b'); h.textContent=t('o_'+k); const d=document.createElement('small'); d.textContent=t('o_'+k+'d'); tx.append(h,d);
    const sw=document.createElement('span'); sw.className='optsw'; sw.textContent=OPT[k]?t('o_on'):t('o_off'); b.append(tx,sw);
    b.onclick=()=>{ OPT[k]=!OPT[k]; lsSet('qq_opts',OPT); applyOpts(); AU.sfx('click'); renderOpts(); $('opt_'+k).focus({preventScroll:true}); }; box.appendChild(b); } }
function closeOpts(){ $('scrOpts').hidden=true; const L=activeLayer(); if(L) focusFirst(L.id); }
function openCredits(){ $('scrCredits').hidden=false; focusFirst('scrCredits'); }
function closeCredits(){ $('scrCredits').hidden=true; focusFirst('scrTitle'); }

/* ---------- pausa ---------- */
function canPause(){ return (G.scene==='house'||G.scene==='pack')&&$('scrResults').hidden; }
function togglePause(force){ if(!canPause()) return; G.paused=force!=null?force:!G.paused; $('scrPause').hidden=!G.paused; $('scrCtrls').hidden=true; KEYS.clear(); if(G.paused){ updatePauseLabels(); setTimeout(()=>$('btnResume').focus(),30); } else if(document.activeElement) document.activeElement.blur(); }
function updatePauseLabels(){ $('btnPMusic').textContent=AU.musicOn?t('music_on'):t('music_off'); $('btnPLang').textContent=t('lang_btn'); }
function openCtrls(){ const dl=$('ctrlList'); dl.innerHTML=''; const sec=(k)=>{ const h=document.createElement('h4'); h.textContent=t(k); dl.appendChild(h); };
  const row=(a,b)=>{ const dt=document.createElement('dt'); dt.textContent=t(a); const dd=document.createElement('dd'); dd.textContent=t(b); dl.append(dt,dd); };
  sec('c_house'); row('c_click','c_clickd'); row('c_mover','c_moverd'); row('c_p1','c_p1d'); row('c_p2','c_p2d'); row('c_big','c_bigd'); row('c_frag','c_fragd'); row('c_truck','c_truckd'); row('c_stairs','c_stairsd');
  row('c_tab','c_tabd'); sec('c_pack'); row('c_drag','c_dragd'); row('c_kb','c_kbd'); sec('c_any'); row('c_menu','c_menud'); row('c_esc','c_escd'); row('c_num','c_numd');
  $('scrCtrls').hidden=false; setTimeout(()=>$('btnCtrlsOk').focus(),30); }

/* ---------- jugadores: 3 letras + código de clase = progreso y récords ----------
   Todo vive en este navegador: localStorage 'queQuepa1' y una copia de la versión anterior en 'queQuepa1_bak'
   (si la principal se estropea, se recupera la copia). Un jugador es «3 letras + clase» (id = CLASE_INI, o -_INI sin clase).
   En un artifact de claude.ai con `db`, los jugadores se comparten además en la colección 'players'. */
const SAVE_KEY='queQuepa1';
const normCls=v=>String(v||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
function pid(ini,cls){ return (cls||'-')+'_'+ini; }
function blankRec(ini,cls){ return {id:pid(ini,cls),ini,cls:cls||'',best:{},stars:{},done:{},hs:{},q:{},total:0,levels:0,starsTotal:0,bestLv:null,plays:0,broken:0,secs:0,created:Date.now(),at:0}; }
function recalc(r){ r.total=Object.values(r.best).reduce((a,b)=>a+(+b||0),0); r.levels=Object.keys(r.best).length; r.starsTotal=Object.values(r.stars).reduce((a,b)=>a+(+b||0),0);
  let bl=null,bv=-1; for(const [k,v] of Object.entries(r.best)) if(v>bv){ bv=v; bl=Number(k.slice(1)); } r.bestLv=bl; return r; }
function normRec(r){ const o=Object.assign(blankRec(r.ini,r.cls),r); o.cls=o.cls||''; o.id=pid(o.ini,o.cls); for(const k of ['best','stars','done','hs','q']) if(!o[k]||typeof o[k]!=='object') o[k]={}; return recalc(o); }
/* juntar dos copias del mismo jugador sin perder nada: de cada nivel y casa se queda lo mejor */
function mergeRec(a,b){ const o=normRec(JSON.parse(JSON.stringify(b))); if(!a) return o; const r=normRec(JSON.parse(JSON.stringify(a)));
  for(const k of ['best','stars','hs']) for(const [kk,v] of Object.entries(o[k])) r[k][kk]=Math.max(r[k][kk]||0,+v||0);
  for(const [kk,v] of Object.entries(o.done)) if(Array.isArray(v)) r.done[kk]=[...new Set([...(r.done[kk]||[]),...v])].sort((x,y)=>x-y);
  if((o.plays||0)>(r.plays||0)){ r.q=o.q; r.plays=o.plays; r.broken=o.broken; r.secs=o.secs; }
  r.at=Math.max(r.at||0,o.at||0); r.created=Math.min(r.created||Date.now(),o.created||Date.now()); return recalc(r); }
function readSave(k){ try{ const raw=localStorage.getItem(k); if(!raw) return null; const o=JSON.parse(raw); return o&&typeof o==='object'&&o.players?o:null; }catch(e){ return null; } }
const DB=(()=>{ const main=readSave(SAVE_KEY), bak=readSave(SAVE_KEY+'_bak'), d=main||bak||{v:1,players:{},teachers:[],lastCls:''};
  if(typeof d.players!=='object') d.players={}; if(!Array.isArray(d.teachers)) d.teachers=[]; d.teachers.forEach(tc=>{ if(!Array.isArray(tc.classes)) tc.classes=[]; });
  if(!main&&!bak){ const old=lsGet('qq_players',{}); for(const r of Object.values(old||{})) if(r&&r.ini){ const n=normRec(Object.assign({},r,{cls:''})); d.players[n.id]=n; } } /* v4 → jugadores sin clase */
  for(const [id,r] of Object.entries(d.players)){ if(!r||!r.ini){ delete d.players[id]; continue; } d.players[id]=normRec(r); }
  return d; })();
function saveDB(){ try{ DB.v=1; DB.ts=Date.now(); const js=JSON.stringify(DB), prev=localStorage.getItem(SAVE_KEY); if(prev&&prev!==js&&prev.length>20) localStorage.setItem(SAVE_KEY+'_bak',prev); localStorage.setItem(SAVE_KEY,js); return true; }catch(e){ return false; } }
if(!readSave(SAVE_KEY)) saveDB();
function qStat(kind,ok){ if(!kind) return; const q=G.qs||(G.qs={}); const s=q[kind]||(q[kind]={ok:0,bad:0}); s[ok?'ok':'bad']++; }

const FAME={db:null,shared:[],ready:null,
  init(){ if(this.ready) return this.ready; this.ready=(async()=>{ try{ this.db=window.claude&&window.claude.use?await window.claude.use('db'):null; }catch(e){ this.db=null; }
    if(this.db){ try{ this.db.collection('players').orderBy('total','desc').limit(500).onSnapshot(s=>{ this.shared=s.docs.map(d=>d.data()).filter(p=>p&&p.ini); refreshFameViews(); },()=>{ this.db=null; }); }catch(e){ this.db=null; } } })(); return this.ready; },
  all(){ const m=new Map(); for(const r of Object.values(DB.players)) m.set(r.id,r);
    if(this.db) for(const r0 of this.shared){ const r=normRec(r0); m.set(r.id,m.has(r.id)?mergeRec(m.get(r.id),r):r); }
    return [...m.values()].sort((a,b)=>(b.total||0)-(a.total||0)); },
  inClass(cls){ return this.all().filter(p=>(p.cls||'')===(cls||'')); },
  rankOf(rec){ const i=this.inClass(rec.cls).findIndex(p=>p.id===rec.id); return i<0?null:i+1; },
  async load(ini,cls){ await this.init(); const id=pid(ini,cls); let rec=DB.players[id]||null;
    if(this.db){ try{ const s=await this.db.collection('players').doc('p_'+id).get(); if(s.exists) rec=mergeRec(rec,s.data()); }catch(e){} }
    return rec?normRec(rec):blankRec(ini,cls); },
  async save(rec,li,k,score,st,mode,qs,broken,secs){ await this.init();
    const r=normRec(JSON.parse(JSON.stringify(rec))), L='L'+li, old=r.best[L]||0;
    if(score>old) r.best[L]=score; r.stars[L]=Math.max(r.stars[L]||0,st); const d=new Set(r.done[L]||[]); d.add(k); r.done[L]=[...d].sort((a,b)=>a-b); r.hs[li+'-'+k]=Math.max(r.hs[li+'-'+k]||0,st);
    for(const [kk,v] of Object.entries(qs||{})){ const q=r.q[kk]||(r.q[kk]={ok:0,bad:0}); q.ok+=v.ok; q.bad+=v.bad; }
    r.plays++; r.broken+=broken||0; r.secs+=Math.round(secs||0); r.mode=mode; r.at=Date.now(); recalc(r);
    DB.players[r.id]=r; DB.lastCls=r.cls; const ok=saveDB();
    if(this.db){ try{ await this.db.collection('players').doc('p_'+r.id).set(r); }catch(e){} }
    return {rec:r,improved:score>old,old,ok}; },
  async remove(id){ delete DB.players[id]; saveDB(); if(this.db){ try{ await this.db.collection('players').doc('p_'+id).delete(); }catch(e){} this.shared=this.shared.filter(p=>normRec(p).id!==id); } },
};
function refreshFameViews(){ if(!$('scrFame').hidden) renderFame(); if(!$('scrTeacher').hidden&&TVIEW==='panel') renderTeacher(); }
let fameMine=null, fameTab='cls';
function openFame(){ showScreen('scrFame'); FAME.init().then(renderFame); renderFame(); focusFirst('scrFame'); }
function renderFame(){ const body=$('fameBody'); body.innerHTML=''; const me=G.player&&G.player.rec, cls=me&&me.cls, tabs=$('fameTabs'); tabs.innerHTML='';
  if(cls) for(const [k,lab] of [['cls',t('fame_cls',{c:clsLabel(cls)})],['all',t('fame_all')]]){ const b=document.createElement('button'); b.type='button'; b.textContent=lab; b.setAttribute('aria-pressed',String(fameTab===k)); b.onclick=()=>{ fameTab=k; AU.sfx('click'); renderFame(); }; tabs.appendChild(b); }
  tabs.hidden=!cls; const byCls=cls&&fameTab==='cls', top=(byCls?FAME.inClass(cls):FAME.all()).slice(0,15);
  top.forEach((e,i)=>{ const tr=document.createElement('tr'); if(fameMine&&e.id===fameMine) tr.className='me';
    const cells=[String(i+1),String(e.ini||'???').slice(0,3),String(e.total||0),`${e.levels||0}/${LEVELS.length}`,'★ '+(e.starsTotal||0),e.bestLv!=null&&LEVELS[e.bestLv]?`${e.bestLv+1} · ${tn(LEVELS[e.bestLv].vn)}`:'—'];
    cells.forEach((v,j)=>{ const td=document.createElement('td'); td.textContent=v; if(j===1){ td.className='ini'; if(!byCls&&e.cls){ const s=document.createElement('span'); s.className='clstag'; s.textContent=e.cls; td.appendChild(s); } } if(j>=2) td.className='r'; tr.appendChild(td); }); body.appendChild(tr); });
  $('fameNote').textContent=top.length?(FAME.db?t('fame_shared'):t('fame_local')):t('fame_empty'); }

/* ---------- entrada con 3 letras (+ código de clase opcional) ---------- */
const INI_CH='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const INI={ch:[0,0,0],pos:0};
function loginInfo(msg,bad){ const el=$('loginInfo'); el.textContent=msg||''; el.style.color=bad?'var(--brick)':'var(--leaf)'; }
function openLogin(){ const prev=lsGet('qq_ini','AAA'); INI.ch=[...String(prev).padEnd(3,'A')].slice(0,3).map(c=>Math.max(0,INI_CH.indexOf(c))); INI.pos=0;
  $('inCls').value=DB.lastCls||''; loginInfo(G.mode==='coop'?t('login_team'):''); showScreen('scrLogin'); renderIni(); FAME.init(); }
function renderIni(){ const box=$('iniSlots'); box.innerHTML=''; for(let i=0;i<3;i++){ const s=document.createElement('div'); s.className='slot'+(i===INI.pos?' on':'');
    const up=document.createElement('button'); up.type='button'; up.className='arr'; up.textContent='▲'; up.setAttribute('aria-label','▲'); up.tabIndex=-1; up.onclick=()=>{ INI.pos=i; iniStep(1); };
    const ch=document.createElement('div'); ch.className='ch'; ch.textContent=INI_CH[INI.ch[i]]; ch.onclick=()=>{ INI.pos=i; renderIni(); };
    const dn=document.createElement('button'); dn.type='button'; dn.className='arr'; dn.textContent='▼'; dn.setAttribute('aria-label','▼'); dn.tabIndex=-1; dn.onclick=()=>{ INI.pos=i; iniStep(-1); };
    s.append(up,ch,dn); box.appendChild(s); } }
function iniStep(d){ INI.ch[INI.pos]=(INI.ch[INI.pos]+d+INI_CH.length)%INI_CH.length; AU.sfx('tick'); renderIni(); }
function loginKey(e){ const k=e.key; if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#scrLogin .row')&&(k===' '||k==='Enter')) return false;
  if(k==='ArrowUp') iniStep(1); else if(k==='ArrowDown') iniStep(-1);
  else if(k==='ArrowLeft'){ INI.pos=(INI.pos+2)%3; renderIni(); } else if(k==='ArrowRight'){ INI.pos=(INI.pos+1)%3; renderIni(); }
  else if(k==='Enter'){ loginGo(); } else if(k==='Escape'){ showScreen('scrTitle'); focusFirst('scrTitle'); }
  else if(k.length===1&&INI_CH.includes(k.toUpperCase())){ INI.ch[INI.pos]=INI_CH.indexOf(k.toUpperCase()); INI.pos=Math.min(2,INI.pos+1); AU.sfx('tick'); renderIni(); }
  else if(k==='Backspace'){ INI.pos=Math.max(0,INI.pos-1); renderIni(); } else return false; e.preventDefault(); return true; }
let loginBusy=false;
async function loginGo(){ if(loginBusy) return; const raw=$('inCls').value, cls=normCls(raw);
  if(raw.trim()&&cls.length!==4){ loginInfo(t('cls_bad'),true); AU.sfx('bad'); $('inCls').focus(); return; }
  loginBusy=true; const ini=INI.ch.map(i=>INI_CH[i]).join(''); lsSet('qq_ini',ini); DB.lastCls=cls; saveDB(); AU.sfx('good');
  const rec=await FAME.load(ini,cls); G.player={ini,rec}; fameMine=rec.id; fameTab='cls'; const n=LEVELS.filter((L,i)=>levelOpen(i)).length;
  loginInfo((rec.plays?t('login_back',{ini,n,p:rec.total||0}):t('login_new',{ini}))+(cls?' · '+t('fame_cls',{c:clsLabel(cls)}):''));
  setTimeout(()=>{ loginBusy=false; openCrew(); },rec.plays?1300:900); }
function levelOpen(li){ if(li===0||G.unlockAll) return true; const r=G.player&&G.player.rec; return !!r&&(r.done['L'+(li-1)]||[]).length>=3; }
function housesDone(li){ const r=G.player&&G.player.rec; return r?(r.done['L'+li]||[]):[]; }

/* ---------- navegación con teclado por los menús ---------- */
const FOCUSABLE='button:not([disabled]),input:not([type=hidden]),select,[tabindex="0"]';
function visibleEls(root){ return [...root.querySelectorAll(FOCUSABLE)].filter(el=>el.offsetParent!==null&&!el.closest('[hidden]')&&el.tabIndex!==-1); }
function focusFirst(id){ setTimeout(()=>{ const root=$(id); if(!root||root.hidden) return; const els=visibleEls(root); const pref=els.find(e=>e.hasAttribute('data-af'))||els.find(e=>e.classList.contains('green'))||els.find(e=>e.classList.contains('card')&&!e.disabled)||els[0]; if(pref) pref.focus({preventScroll:true}); },40); }
function activeLayer(){ for(const id of ['scrOpts','scrCredits','scrTeacher','scrClass','scrCtrls','scrPause','scrResults']) if(!$(id).hidden) return $(id); for(const id of SCREENS) if(!$(id).hidden) return $(id); return null; }
function spatialMove(root,dx,dy){ const els=visibleEls(root); if(!els.length) return; const cur=document.activeElement; if(!els.includes(cur)){ els[0].focus(); return; }
  const r0=cur.getBoundingClientRect(), c0={x:r0.left+r0.width/2,y:r0.top+r0.height/2}; let best=null,bd=1e9;
  for(const el of els){ if(el===cur) continue; const r=el.getBoundingClientRect(), c={x:r.left+r.width/2,y:r.top+r.height/2}; const vx=c.x-c0.x, vy=c.y-c0.y; const along=vx*dx+vy*dy; if(along<=4) continue;
    const perp=Math.abs(vx*dy)+Math.abs(vy*dx); const d=along+perp*2.2; if(d<bd){ bd=d; best=el; } }
  if(!best){ const i=els.indexOf(cur); best=els[(i+(dx+dy>0?1:-1)+els.length)%els.length]; } best.focus({preventScroll:true}); AU.sfx('tick'); }
const ESC_BACK={scrCrew:'btnCrewBack',scrLevels:'btnLvBack',scrHouses:'btnHsBack',scrLobby:'btnLobbyBack',scrFame:'btnFameBack',scrTeacher:'btnTeacherClose',scrCtrls:'btnCtrlsOk',scrPause:'btnResume'};

/* ---------- HUD ---------- */
const hudCache={};
function setT(id,v){ if(hudCache[id]!==v){ hudCache[id]=v; $(id).innerHTML=v; } }
function updateHud(){ if($('hud').hidden) return; const lv=G.lvl; if(!lv) return;
  setT('hudLevel',`${t('level')} <b>${lv.li+1}</b> · ${tn(lv.L.vn)}`);
  if(G.scene==='house') setT('hudProg',`${t('hud_furn')} <b>${lv.pieces.filter(p=>p.state==='loaded').length}/${lv.pieces.length}</b>`);
  else setT('hudProg',`${t('hud_used')} <b>${PackScene.used()}/${lv.cells}</b> ${t('cells')}`);
  setT('hudTime',fmtTime(G.time)); setT('hudErr',`${t('errors')} <b>${G.err}</b>`);
  const rv=$('hudRival'); rv.hidden=!G.race; if(G.race){ const tx=rivalText(); if(rv.textContent!==tx) rv.textContent=tx; } }
