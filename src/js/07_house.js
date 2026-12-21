/* =====================================================================
   ESCENA CASA: llegada, recoger muebles (auto o con teclado), cargar
   ===================================================================== */
const KEYS=new Set();
const PL={1:{m:null},2:{m:null}};
const KEYMAP={1:{up:'arrowup',down:'arrowdown',left:'arrowleft',right:'arrowright',act:' ',help:'control'},2:{up:'w',down:'s',left:'a',right:'d',act:'q',help:'e'}};
function inputVec(p){ const k=KEYMAP[p]; let x=0,y=0; const chk=(kk)=>KEYS.has(kk); const alt=G.mode!=='coop'&&p===1?KEYMAP[2]:null;
  if(chk(k.left)||(alt&&chk(alt.left))) x-=1; if(chk(k.right)||(alt&&chk(alt.right))) x+=1; if(chk(k.up)||(alt&&chk(alt.up))) y-=1; if(chk(k.down)||(alt&&chk(alt.down))) y+=1;
  if(x&&y){ x*=0.71; y*=0.71; } return {x,y}; }
function viewFloor(){ return G.scene==='house'?HouseScene.viewF:null; }
const OFFS={1:[[0,0]],2:[[-8,0],[8,0]],3:[[-12,1],[0,-2],[12,1]],4:[[-14,1],[-5,-2],[5,-2],[14,1]]};
const PCOL={1:'#ff9a4a',2:'#5fd6c0'};

const HouseScene={
  enter(){ const lv=G.lvl, h=lv.house, V=VEH[lv.L.veh];
    this.t=0; this.phase='arrive'; this.roofA=1; this.hover=null; this.jobs=[]; this.groups=[]; this.queue=[]; this.loaded=0; this.going=false; this.rearOpen=false;
    this.viewF=h.gi; lv.decals=[];
    const g=vehGeom(lv.L.veh); this.vlen=g.len; this.vwid=g.wid;
    this.doorOut={f:h.gi,x:h.ix+(h.dc+1)*HC,y:h.iy+h.HH*HC+10};
    const rear=clamp(this.doorOut.x+3*HC+10,this.vlen+8,VW-28); this.rear=rear; this.park=rear-this.vlen; this.vanX=VW+30; this.vanRear={f:h.gi,x:rear+10,y:VAN_Y};
    lv.curb={f:h.gi,x:rear+10,y:ROAD-6}; lv.truckRect=null; rebuildMask(lv,h.gi); this.beeped=false; this.lbls=new Map(); $('labels').innerHTML=''; G.broken=0;
    // sitios libres cerca de la puerta
    const spots=[]; const seen=new Set(); const q=[[h.dc,h.HH-1],[h.dc+1,h.HH-1]]; q.forEach(([x,y])=>seen.add(x+','+y));
    while(q.length&&spots.length<12){ const [x,y]=q.shift(); if(h.occ[h.gi][y*h.HW+x]<0&&!stairsAt(lv,h.gi,x,y)&&(x+y)%2===0) spots.push(nodePt(lv,nodeKey(h.gi,x,y)));
      for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]]){ const nx=x+dx, ny=y+dy, k=nx+','+ny; if(nx<0||ny<0||nx>=h.HW||ny>=h.HH||seen.has(k)) continue; if(h.occ[h.gi][ny*h.HW+nx]>=0||wallBetween(h.floors[h.gi].walls,x,y,nx,ny)) continue; seen.add(k); q.push([nx,ny]); } }
    this.spots=spots;
    const rng=mulberry32(lv.seed+77);
    this.movers=[]; for(let i=0;i<lv.L.movers;i++){ const look=i===0?G.looks[0]:(i===1&&G.mode==='coop')?G.looks[1]:randomLook(rng);
      this.movers.push({id:i,look,x:this.vanRear.x+i*4,y:this.vanRear.y,f:h.gi,dir:'f',flip:false,frame:0,ft:0,pose:'idle',path:[],state:'hidden',hidden:true,ctrl:null,job:null,group:null,lead:null,blinkT:2+rng()*3,emoteT:5+rng()*8,sweatT:0,stepT:0,onSt:false,followAfter:null,idle:spots[i%Math.max(1,spots.length)]||this.doorOut}); }
    PL[1].m=null; PL[2].m=null;
    for(const it of lv.pieces){ it.state='house'; it.reserved=false; it.asked=false; it.asking=false; it.grabbers=[]; it.cracks=0; it.behT=3+Math.random()*5; }
    G.timing=false; G.time=0; netProgress('llegando');
    toast(t('t_level',{n:lv.li+1,house:houseName(lv.li,lv.k)}),3000);
    this.buildTabs(); AU.play(lv.li+1);
    $('helpBar').innerHTML=t(G.mode==='coop'?'hb_coop':'hb_house'); $('helpBar').hidden=true;
  },
  buildTabs(){ const lv=G.lvl, h=lv.house, el=$('floorTabs'); el.innerHTML=''; if(h.floors.length<2){ el.hidden=true; return; }
    const lab=k=>k==='b'?t('fl_b'):k==='g'?t('fl_g'):t('fl_u');
    h.floors.forEach((F,fi)=>{ const b=document.createElement('button'); b.type='button'; b.dataset.fi=fi; b.onclick=()=>{ this.viewF=fi; AU.sfx('click'); }; b.textContent=lab(F.kind); el.appendChild(b); });
    el.hidden=true; },
  updateTabs(){ const lv=G.lvl, el=$('floorTabs'); if(el.hidden) return; const lab=k=>k==='b'?t('fl_b'):k==='g'?t('fl_g'):t('fl_u');
    [...el.children].forEach(b=>{ const fi=Number(b.dataset.fi); const n=lv.pieces.filter(p=>p.f===fi&&(p.state==='house')).length; const txt=`${lab(lv.house.floors[fi].kind)} · ${n}`; if(b.textContent!==txt) b.textContent=txt; b.setAttribute('aria-pressed',String(fi===this.viewF)); }); },
  // ------------------------------------------------------------------
  update(dt){ const lv=G.lvl; this.t+=dt;
    if(this.phase==='arrive'){ const k=Math.min(1,this.t/2.2); this.vanX=lerp(VW+30,this.park,easeOut(k)); if(Math.random()<0.4) Parts.puff(this.vanX+this.vlen+2,VAN_Y+this.vwid/2-3,1,'#cfc7b8');
      if(k>0.55&&!this.beeped){ this.beeped=true; AU.sfx('reverse'); }
      if(k>=1){ this.phase='unload'; this.t=0; AU.sfx('horn'); setTimeout(()=>AU.sfx('creak'),350); this.rearOpen=true;
        lv.truckRect={x:this.park-2,y:VAN_Y-Math.round(this.vwid/2)-3,w:this.vlen+6,h:this.vwid+5}; rebuildMask(lv,lv.house.gi);
        this.movers.forEach((m,i)=>{ m.state='walk'; m.hidden=true; m.emerge=true; m.x=this.vanRear.x-2; m.y=this.vanRear.y+((i%2)?3:-3); m.dir='s'; m.flip=false;
          m.path=pathTo(lv,m,new Set([posNode(lv,{x:m.idle.x,y:m.idle.y,f:lv.house.gi})]))||[{...lv.curb},{...this.doorOut},{...m.idle}]; m.delay=0.6+i*0.55; }); } }
    else if(this.phase==='unload'){ if(this.t>1.6+this.movers.length*0.55){ this.phase='reveal'; this.t=0; } }
    else if(this.phase==='reveal'){ this.roofA=Math.max(0,1-this.t/0.8); if(this.roofA<=0){ this.phase='play'; G.timing=true; toast(t('t_tap')); $('helpBar').hidden=false; $('floorTabs').hidden=lv.house.floors.length<2; netProgress('cargando');
        if(G.mode==='coop'){ PL[1].m=this.movers[0]; this.movers[0].ctrl=1; PL[2].m=this.movers[1]; this.movers[1].ctrl=2; } } }
    else if(this.phase==='play'){ if(this.loaded===lv.pieces.length&&!this.groups.length){ this.phase='leave'; this.t=0; $('helpBar').hidden=true; $('floorTabs').hidden=true;
        for(const m of this.movers){ m.ctrl=null; m.state='walk'; m.job=null; m.lead=null; m.path=pathTo(lv,m,new Set([OUT]),[{...lv.curb},{...this.vanRear},{act:'hide'}])||[{...lv.curb},{...this.vanRear},{act:'hide'}]; } PL[1].m=PL[2].m=null; this.viewF=lv.house.gi; } }
    else if(this.phase==='leave'){ this.roofA=Math.min(1,Math.max(0,(this.t-1)/0.9)); if(this.t>2.6&&!this.going){ this.going=true; fadeTo(()=>{ setScene('pack'); }); } }
    if(G.modal) return;
    if(G.timing) G.time+=dt;
    if(this.phase==='play'){ this.controls(dt); this.autoGrab(); this.runJobs(dt); }
    this.moveGroups(dt);
    for(const m of this.movers) this.updMover(m,dt);
    if(this.phase==='play') this.behaviours(dt);
    this.updateTabs();
  },
  controls(dt){ const lv=G.lvl;
    for(const p of [1,2]){ if(p===2&&G.mode!=='coop') continue; let m=PL[p].m; const v=inputVec(p);
      if(!m&&(v.x||v.y)&&p===1){ m=this.movers.find(mm=>!mm.ctrl&&mm.state!=='hidden'&&!mm.job&&!mm.group); if(m){ this.setCtrl(1,m); } }
      if(!m||!(v.x||v.y)) continue;
      if(m.group&&m.group.leader!==m) continue; if(m.job) continue;
      if(m.state==='grab'){ this.cancelGrab(m); }
      const sp=(m.group?52-m.group.carriers.length*3:72)*dt;
      m.stepSnd=(m.stepSnd||0)-dt; if(m.stepSnd<=0){ m.stepSnd=m.group?0.36:0.27; AU.sfx(m.group&&m.group.carriers.length>1?'grunt':'step'); }
      if(m.group){ const g=m.group, a=g.anchor, bx=a.x, by=a.y; this.manualStep(a,v.x*sp,v.y*sp,lv); for(const c of g.carriers) this.face(c,v.x,v.y);
        if(g.item.fragile&&!g.item.broken&&Math.hypot(a.x-bx,a.y-by)<0.35*sp&&(g.bumpCd||0)<=0){ g.bumpCd=1.4; Bub.add(t('b_careful'),m,1.2,'loud'); this.crack(g); } }
      else { m.state='idle'; m.path=[]; this.manualStep(m,v.x*sp,v.y*sp,lv); this.face(m,v.x,v.y); m.moving=true; }
    } },
  manualStep(o,dx,dy,lv){ const f=o.f; let stuck=feetBlocked(lv,f,o.x,o.y);
    if(stuck){ const sp=freeSpot(lv,f,o.x,o.y); if(Math.hypot(sp.x-o.x,sp.y-o.y)<30&&!feetBlocked(lv,f,sp.x,sp.y)){ o.x=sp.x; o.y=sp.y; stuck=false; } }
    const free=(x,y)=>stuck||!feetBlocked(lv,f,x,y);
    if(dx){ if(free(o.x+dx,o.y)) o.x+=dx; else if(!dy){ for(const n of [1,-1,2,-2,3,-3,4,-4,5,-5]){ if(free(o.x+dx,o.y+n)&&free(o.x,o.y+Math.sign(n))){ o.y+=Math.sign(n)*Math.min(Math.abs(dx),1.5); break; } } } }
    if(dy){ if(free(o.x,o.y+dy)) o.y+=dy; else if(!dx){ for(const n of [1,-1,2,-2,3,-3,4,-4,5,-5]){ if(free(o.x+n,o.y+dy)&&free(o.x+Math.sign(n),o.y)){ o.x+=Math.sign(n)*Math.min(Math.abs(dy),1.5); break; } } } }
    o.x=clamp(o.x,6,VW-6); o.y=clamp(o.y,26,VH-6);
    const c=cellOf(lv,o.x,o.y); const s=c?stairsAt(lv,f,c[0],c[1]):null;
    if(s&&!o.onSt){ o.f=s.to; o.onSt=true; AU.sfx('stairs'); if(o.carriers) o.carriers.forEach(cc=>{ cc.f=s.to; }); this.viewF=s.to; Parts.puff(o.x,o.y,5,'#e8e0d0',1,o.f); }
    else if(!s) o.onSt=false; },
  face(m,vx,vy){ if(Math.abs(vy)>Math.abs(vx)*0.8){ m.dir=vy<0?'b':'f'; } else if(vx){ m.dir='s'; m.flip=vx<0; } m.moving=true; },
  setCtrl(p,m){ if(PL[p].m&&PL[p].m!==m) PL[p].m.ctrl=null; if(m.ctrl&&m.ctrl!==p) return; PL[p].m=m; m.ctrl=p; if(m.state==='follow'){ m.state='idle'; m.lead=null; } if(!m.job&&!m.group){ m.path=[]; m.state='idle'; } this.viewF=m.f; Bub.add(p===1?'J1':'J2',m,1,'help'); },
  cycleCtrl(d){ if(this.phase!=='play') return; const list=this.movers.filter(m=>!m.hidden&&m.ctrl!==2); if(!list.length) return; const cur=PL[1].m; let i=list.indexOf(cur); i=(i+d+list.length)%list.length; this.setCtrl(1,list[i]); AU.sfx('click'); },
  cycleFloor(d){ const n=G.lvl.house.floors.length; if(n<2) return; this.viewF=(this.viewF+d+n)%n; AU.sfx('click'); },
  cancelGrab(m){ const it=m.grabItem; if(it){ it.grabbers=it.grabbers.filter(x=>x!==m); } m.grabItem=null; if(m.state==='grab') m.state='idle'; },
  itemCenter(it){ const h=G.lvl.house; return {x:h.ix+(it.hx+it.w/2)*HC,y:h.iy+(it.hy+it.h/2)*HC}; },
  atTruck(a){ return a.f===G.lvl.house.gi&&Math.abs(a.y-this.vanRear.y)<18&&a.x>=this.rear-3&&a.x<this.rear+44; },
  autoGrab(){ for(const p of [1,2]){ const m=PL[p].m; if(!m||m.state!=='grab'||!m.grabItem) continue; const it=m.grabItem; if(it.asking||it.reserved) continue; const c=this.itemCenter(it);
      const waiting=it.grabbers.filter(x=>x.state==='grab'&&x.grabItem===it); const near=this.movers.filter(x=>x.state==='follow'&&waiting.includes(x.lead)&&x.f===it.f&&Math.hypot(x.x-c.x,x.y-c.y)<HC*(3+Math.max(it.w,it.h)/2));
      if(waiting.length+near.length>=it.need) this.act(p); } },
  steady(g){ g.qte=null; g.wobT=3+Math.random()*3; AU.sfx('good'); Bub.add(t('b_saved'),g.carriers[0],1.1); },
  crack(g){ const it=g.item; if(it.broken) return; it.cracks=(it.cracks||0)+1; const a=g.anchor; AU.sfx('crack'); for(let i=0;i<6;i++) Parts.add({x:a.x+(Math.random()-0.5)*it.w*HC,y:a.y-22-Math.random()*it.h*HC,vx:(Math.random()-0.5)*40,vy:-20,life:0.6,col:'#ffffff',s:1,g:120,f:a.f});
    if(it.cracks>=3) this.breakItem(g); else Bub.add(t('b_crack')+` ${it.cracks}/3`,g.carriers[g.carriers.length-1],1.1,'loud'); },
  breakItem(g){ const it=g.item, a=g.anchor; it.broken=true; it.fragile=false; g.qte=null; const old=tn(it.name); it.origName=it.name;
    it.name={es:'Trozos de '+it.name.es.charAt(0).toLowerCase()+it.name.es.slice(1),en:'Broken '+it.name.en.charAt(0).toLowerCase()+it.name.en.slice(1),zh:'打爛了的'+(it.name.zh||it.name.en)}; it.id='trozos'; it.anim=false; it.beh=null; G.broken=(G.broken||0)+1;
    AU.sfx('crash'); for(let i=0;i<30;i++) Parts.add({x:a.x+(Math.random()-0.5)*it.w*HC,y:a.y-22-Math.random()*it.h*HC,vx:(Math.random()-0.5)*120,vy:-40-Math.random()*60,life:0.9,col:pick(['#ffffff','#d8f2ff','#9fd3e8','#3f6fc0']),s:2,g:220,f:a.f});
    Bub.add(t('b_crash'),g.carriers[0],1.6,'loud'); toast(t('t_broken',{name:old,p:250}),3000); netProgress(); },
  // ------- acciones de teclado -------
  async act(p){ if(this.phase!=='play'||G.modal) return; const lv=G.lvl, m=PL[p].m;
    const q=this.groups.find(g=>g.qte&&m&&g.carriers.includes(m))||this.groups.find(g=>g.qte); if(q){ this.steady(q); return; }
    if(!m) return;
    if(m.group){ if(m.group.leader!==m) return; const a=m.group.anchor; if(this.atTruck(a)) this.dropGroup(m.group); else Bub.add(t(Math.hypot(a.x-this.vanRear.x,a.y-this.vanRear.y)<70?'b_behind':'b_truck'),m,1.3); return; }
    if(m.job) return;
    const it=this.itemNear(m); if(!it){ return; }
    if(it.decoy){ toast(t('t_stays',{name:tn(it.name)})); AU.sfx('drop'); return; }
    if(it.state!=='house'){ toast(t('t_busy')); return; }
    if(it.reserved){ toast(t('t_queued',{n:it.need})); return; }
    if(it.asking) return;
    const waiting=it.grabbers.filter(x=>x!==m&&x.state==='grab'&&x.grabItem===it), leads=[...waiting,m];
    const helpers=this.movers.filter(x=>x.state==='follow'&&leads.includes(x.lead));
    const crew=[...waiting,m,...helpers];
    if(crew.length<it.need){ if(!it.grabbers.includes(m)) it.grabbers.push(m); m.state='grab'; m.grabItem=it; m.path=[];
      Bub.add(t('b_help',{n:it.need}),m,2.5,'help'); toast(t('t_need',{n:it.need,k:p===1?'Ctrl':'E'})); AU.sfx('grunt'); return; }
    it.asking=true; const ok=await this.askItem(it); it.asking=false; if(!ok||it.state!=='house'||it.reserved) return;
    const lead=waiting[0]||m, mv=[lead,...crew.filter(x=>x!==lead)].slice(0,it.need);
    for(const x of crew) if(x.state==='grab'){ x.state='idle'; x.grabItem=null; }
    for(const x of mv){ if(x.state==='follow') x.followAfter=x.lead; x.state='job'; x.grabItem=null; }
    it.grabbers=[]; this.startJob(it,mv,lead); },
  help(p){ if(this.phase!=='play'||G.modal) return; const m=PL[p].m; if(!m) return; const lv=G.lvl;
    const free=this.movers.filter(x=>!x.ctrl&&(x.state==='idle'||x.state==='walk')&&!x.job&&!x.group&&!x.hidden);
    if(free.length){ free.sort((a,b)=>(a.f!==m.f)-(b.f!==m.f)||Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y)); const h=free[0]; h.state='follow'; h.lead=m; h.repath=0; h.path=[]; Bub.add(t('b_coming'),h,1.2); AU.sfx('pick');
      if(m.state==='grab'&&m.grabItem){ /* se re-evalúa al llegar */ } return; }
    const mine=this.movers.filter(x=>x.state==='follow'&&x.lead===m); toast(mine.length?t('t_allhelp',{n:mine.length}):t('t_nobody')); },
  dismiss(p){ if(this.phase!=='play'||G.modal) return; const m=PL[p].m; if(!m) return; const lv=G.lvl; const mine=this.movers.filter(x=>x.state==='follow'&&x.lead===m);
    if(!mine.length) return; mine.forEach(x=>{ x.state='idle'; x.lead=null; x.path=pathTo(lv,x,new Set([posNode(lv,{x:x.idle.x,y:x.idle.y,f:lv.house.gi})]))||[]; if(x.path.length) x.state='walk'; }); toast(t('t_dismiss')); AU.sfx('drop'); },
  itemNear(m){ const lv=G.lvl, h=lv.house; let best=null, bd=1e9;
    for(const it of [...lv.pieces,...lv.decoys]){ if(it.f!==m.f||it.state!=='house') continue;
      for(const [cx,cy] of it.cells){ const x=h.ix+(it.hx+cx)*HC+HC/2, y=h.iy+(it.hy+cy)*HC+HC/2; const d=Math.max(Math.abs(m.x-x),Math.abs(m.y-3-y)); if(d<bd){ bd=d; best=it; } } }
    return bd<=HC*1.6?best:null; },
  async askItem(it){ if(it.asked) return true; const ok=await askArea(it); it.asked=true; return ok; },
  // ------- trabajos automáticos -------
  async clickItem(it){ if(it.decoy){ toast(t('t_stays',{name:tn(it.name)})); AU.sfx('drop'); return; }
    if(it.state!=='house'){ toast(t('t_busy')); return; } if(it.reserved){ toast(t('t_queued',{n:it.need})); return; } if(it.asking) return;
    for(const g of it.grabbers.slice()) this.cancelGrab(g); it.grabbers=[];
    AU.sfx('click'); it.asking=true; const ok=await this.askItem(it); it.asking=false; if(!ok||it.state!=='house'||it.reserved) return; it.reserved=true; this.queue.push(it); },
  runJobs(dt){ const lv=G.lvl;
    // asignar cola
    for(let i=0;i<this.queue.length;i++){ const it=this.queue[i];
      const free=x=>!x.job&&!x.group&&!x.hidden&&x.state!=='grab'&&x.state!=='hidden';
      const pools=[x=>!x.ctrl&&x.state==='idle',x=>!x.ctrl&&x.state==='walk',x=>!x.ctrl&&x.state==='follow',x=>x.ctrl&&(x.state==='idle'||x.state==='walk')].map(fn=>this.movers.filter(x=>free(x)&&fn(x)));
      const crew=[]; for(const pool of pools){ const ipx=lv.house.ix+it.hx*HC, ipy=lv.house.iy+it.hy*HC; pool.sort((a,b)=>(a.f!==it.f)-(b.f!==it.f)||Math.hypot(a.x-ipx,a.y-ipy)-Math.hypot(b.x-ipx,b.y-ipy)); for(const x of pool){ if(crew.length<it.need&&!crew.includes(x)) crew.push(x); } if(crew.length>=it.need) break; }
      const avail=this.movers.filter(x=>x.state!=='hidden').length;
      if(crew.length>=Math.min(it.need,avail)){ this.queue.splice(i,1); i--; for(const x of crew){ if(x.state==='follow') x.followAfter=x.lead; if(x.ctrl) Bub.add(t('b_voy'),x,1.2,'help'); x.state='job'; } this.startJob(it,crew,null); } }
    for(const j of this.jobs){ j.t+=dt;
      if(j.phase==='gather'){ const done=j.movers.every(x=>!x.path.length); if(done||j.t>12){ j.movers.forEach(x=>{ if(x.path.length){ const s=x.slot; x.path=[]; x.x=s.x; x.y=s.y; x.f=s.f; } }); j.phase='blow'; j.t=0; const m0=j.movers[0]; m0.pose='blow'; this.lookAt(m0,j.c);
          const c=j.c; for(let i=0;i<14;i++) Parts.add({x:c.x+(Math.random()-0.5)*j.w,y:c.y+(Math.random()-0.5)*j.h,vx:(c.x-m0.x)*1.2+(Math.random()-0.5)*20,vy:-15-Math.random()*15,life:0.7+Math.random()*0.5,col:'#d8cfc0',s:2,g:-5,f:j.item.f});
          if(Math.random()<0.25){ Bub.add(t('b_achis'),pick(j.movers),1.2,'loud'); AU.sfx('sneeze'); } } }
      else if(j.phase==='blow'&&j.t>0.6){ j.phase='done'; this.lift(j); } }
    this.jobs=this.jobs.filter(j=>j.phase!=='done'); },
  lookAt(m,c){ const dx=c.x-m.x, dy=c.y-m.y; if(Math.abs(dy)>Math.abs(dx)) m.dir=dy<0?'b':'f'; else { m.dir='s'; m.flip=dx<0; } },
  startJob(it,crew,leader){ const lv=G.lvl, h=lv.house; it.reserved=true;
    const c={x:h.ix+(it.hx+it.w/2)*HC,y:h.iy+(it.hy+it.h/2)*HC+4};
    const slots=[...slotsAround(lv,it)]; const usedS=new Set();
    for(const x of crew){ x.job=null; let best=null,bd=1e9; for(const s of slots){ if(usedS.has(s)) continue; const p=nodePt(lv,s); const d=Math.hypot(p.x-x.x,p.y-x.y)+(p.f!==x.f?400:0); if(d<bd){bd=d;best=s;} }
      if(best!=null) usedS.add(best); const sp=best!=null?nodePt(lv,best):{f:it.f,x:c.x,y:c.y};
      x.slot=sp; if(x===leader&&Math.hypot(x.x-sp.x,x.y-sp.y)<HC*1.5&&x.f===sp.f){ x.slot={f:x.f,x:x.x,y:x.y}; x.path=[]; } else x.path=(best!=null?pathTo(lv,x,new Set([best])):null)||[{...sp}]; }
    const j={item:it,movers:crew,leader,phase:'gather',t:0,c,w:it.w*HC,h:it.h*HC}; crew.forEach(x=>x.job=j); this.jobs.push(j); },
  lift(j){ const lv=G.lvl, it=j.item; it.state='carried'; freeItemCells(lv,it); AU.sfx(it.need>1?'scrape':'lift'); if(it.need>1) AU.sfx('grunt'); if(it.fragile) setTimeout(()=>AU.sfx('clink'),250);
    const ac=freeSpot(lv,it.f,j.c.x,j.c.y+3), anchor={f:it.f,x:ac.x,y:ac.y,onSt:!!(cellOf(lv,ac.x,ac.y)&&stairsAt(lv,it.f,...cellOf(lv,ac.x,ac.y)))}; const g={item:it,carriers:j.movers,leader:j.leader,anchor,path:[],auto:!j.leader,wobT:2+Math.random()*2,qte:null,bumpCd:0}; anchor.carriers=g.carriers;
    for(const x of j.movers){ x.job=null; x.group=g; x.state='carry'; x.pose='carry'; x.path=[]; }
    if(g.auto) g.path=this.truckPath(anchor);
    Bub.add(it.need>1?t('b_heavy'):t('b_uf'),j.movers[0],1.2);
    this.behOn(it,anchor,true); this.groups.push(g); netProgress('cargando'); },
  truckPath(a){ const lv=G.lvl; return pathTo(lv,a,new Set([OUT]),[{...lv.curb},{...this.vanRear}])||[{...this.doorOut},{...lv.curb},{...this.vanRear}]; },
  dropGroup(g){ const lv=G.lvl, it=g.item; it.state='loaded'; this.loaded++; AU.sfx(it.need>1?'thud':'place'); if(it.fragile&&!it.broken) AU.sfx('clink'); Parts.puff(this.vanRear.x,this.vanRear.y,8,'#e8e0d0');
    this.groups=this.groups.filter(x=>x!==g);
    g.carriers.forEach((x,i)=>{ x.group=null; x.pose='idle'; x.f=g.anchor.f; const sp=freeSpot(lv,x.f,g.anchor.x+(i-(g.carriers.length-1)/2)*9,g.anchor.y); x.x=sp.x; x.y=sp.y;
      if(x.followAfter&&!x.ctrl){ x.state='follow'; x.lead=x.followAfter; x.followAfter=null; x.repath=0; }
      else if(!x.ctrl){ x.state='walk'; x.path=pathTo(lv,x,new Set([posNode(lv,{x:x.idle.x,y:x.idle.y,f:lv.house.gi})]))||[{...lv.curb},{...this.doorOut},{...x.idle}]; }
      else x.state='idle'; });
    if(Math.random()<0.5) Bub.add(pick([t('b_ok'),t('b_wow')]),g.carriers[0],1.2); netProgress('cargando'); },
  moveGroups(dt){ const lv=G.lvl;
    for(const g of this.groups.slice()){ const a=g.anchor, n=g.carriers.length; let moving=false;
      if(!g.auto&&(!g.leader||!g.leader.ctrl)){ g.auto=true; g.path=this.truckPath(a); }
      g.bumpCd=Math.max(0,(g.bumpCd||0)-dt);
      if(g.item.fragile&&!g.item.broken&&this.phase==='play'){ if(!g.qte){ g.wobT-=dt; if(g.wobT<=0){ g.qte={t:1.9}; AU.sfx('warn'); Bub.add(t('b_wobble'),g.carriers[0],1.9,'loud'); } }
        else { g.qte.t-=dt; if(g.qte.t<=0){ g.qte=null; g.wobT=2.5+Math.random()*2.5; this.crack(g); } } }
      if(g.auto&&g.path.length){ let budget=dt*(50-n*3); while(g.path.length&&budget>0){ const s=g.path[0]; if(s.f!=null&&s.f!==a.f){ a.f=s.f; } const dx=s.x-a.x, dy=s.y-a.y, d=Math.hypot(dx,dy); moving=true; for(const c of g.carriers) this.face(c,dx,dy);
          if(d<=budget){ a.x=s.x; a.y=s.y; budget-=d; g.path.shift(); } else { a.x+=dx/d*budget; a.y+=dy/d*budget; budget=0; } }
        if(!g.path.length){ this.dropGroup(g); continue; } }
      else if(!g.auto){ moving=g.carriers.some(c=>c.moving); }
      const offs=OFFS[Math.min(4,n)]||OFFS[4]; g.carriers.forEach((c,i)=>{ c.x=a.x+offs[i][0]; c.y=a.y+offs[i][1]; c.f=a.f; c.moving=moving||c.moving; });
    } },
  updMover(m,dt){ const lv=G.lvl;
    if(m.state==='hidden'){ return; }
    if(m.delay>0){ m.delay-=dt; if(m.delay>0) return; if(m.emerge){ m.emerge=false; m.hidden=false; Parts.puff(m.x,m.y,6,'#e8e0d0'); AU.sfx('step'); if(m.id===0) Bub.add(t('b_go'),m,1.3); } }
    // seguir a un jugador
    if(m.state==='follow'&&m.lead){ const L=m.lead.group?m.lead.group.anchor:m.lead; m.repath=(m.repath||0)-dt; const far=L.f!==m.f||Math.hypot(L.x-m.x,L.y-m.y)>26;
      if(far&&m.repath<=0){ m.repath=0.45; const goal=posNode(lv,L), off=((m.id%3)-1)*10;
        if(goal===OUT){ const tgt={f:lv.house.gi,x:L.x+off,y:L.y+(m.id%2?4:-2)}; const base=posNode(lv,m)===OUT?[]:(pathTo(lv,m,new Set([OUT]))||[]); const from=base.length?base[base.length-1]:m; m.path=[...base,...outsideRoute(lv,from,tgt)]; }
        else { const gs=new Set([goal]); for(const nb of neighbors(lv,goal,new Set())) gs.add(nb); m.path=pathTo(lv,m,gs)||[{f:L.f,x:L.x+8,y:L.y}]; } }
      if(!far) m.path=[]; }
    let moving=false;
    if(m.state!=='carry'&&m.path.length){ let budget=dt*70;
      while(m.path.length&&budget>0){ const s=m.path[0];
        if(s.act){ if(s.act==='hide') m.hidden=true, m.state='hidden'; m.path.shift(); continue; }
        if(s.f!=null&&s.f!==m.f){ m.f=s.f; if(m.ctrl) this.viewF=m.f; }
        const dx=s.x-m.x, dy=s.y-m.y, d=Math.hypot(dx,dy); moving=true; this.face(m,dx,dy);
        if(d<=budget){ m.x=s.x; m.y=s.y; budget-=d; m.path.shift(); } else { m.x+=dx/d*budget; m.y+=dy/d*budget; budget=0; } }
      if(!m.path.length&&m.state==='walk') m.state='idle'; }
    moving=moving||m.moving; m.moving=false;
    // animación
    if(moving){ m.ft+=dt; if(m.ft>0.13){ m.ft=0; m.frame=m.frame===1?3:1; m.stepT++; if(m.f===this.viewF&&m.stepT%4===0&&m.state==='carry') Parts.puff(m.x,m.y,2,'#d8cfc0',0.6,m.f); } } else { m.frame=0; }
    if(m.state==='carry'){ m.pose='carry'; m.sweatT-=dt; if(m.sweatT<=0){ m.sweatT=0.45+Math.random()*0.4; Parts.add({x:m.x+(Math.random()<0.5?-7:7),y:m.y-24,vx:(Math.random()-0.5)*20,vy:-25,life:0.6,col:'#8fd3ff',s:1,g:90,f:m.f}); } }
    else if(m.job&&m.job.phase==='blow'&&m===m.job.movers[0]) m.pose='blow';
    else if(m.state==='grab') m.pose='idle';
    else if(m.pose==='wipe'){ m.emoteDur-=dt; if(m.emoteDur<=0) m.pose='idle'; }
    else { m.pose=moving?'walk':'idle'; m.emoteT-=dt; if(m.emoteT<=0&&!moving&&m.state==='idle'){ m.emoteT=7+Math.random()*9; m.pose='wipe'; m.emoteDur=1.1; m.dir='f'; } }
    m.blinkT-=dt; if(m.blinkT<-0.12) m.blinkT=2+Math.random()*3;
  },
  behOn(it,ent,picked){ const b=it.beh; const vis=ent.f===this.viewF;
    const say=(k,s,cls='loud')=>{ Bub.add(t(k),ent.carriers?ent.carriers[0]:ent,1.4,cls); if(vis) AU.sfx(s); };
    if(b==='bark') say('b_woof','bark'); else if(b==='trumpet') say('b_prr','trumpet'); else if(b==='squawk') say('b_cuac','squawk'); else if(b==='oink') say('b_oink','oink');
    else if(b==='cluck') say('b_kiki','cluck'); else if(b==='beep') say('b_bip','beep'); else if(b==='boing') say('b_boing','boing'); else if(b==='spooky') say('b_buu','spooky');
    else if(b==='sparkle'&&picked) say('b_shine','sparkle',''); else if(b==='bubbles'&&picked) say('b_bubble','bubbles',''); else if(b==='chomp') say('b_nam','chomp'); },
  behaviours(dt){ const lv=G.lvl, h=lv.house;
    for(const it of lv.pieces){ if(!it.beh||it.state==='loaded') continue; const g=this.groups.find(x=>x.item===it);
      const pos=g?{f:g.anchor.f,x:g.anchor.x,y:g.anchor.y-26-it.h*HC/2}:{f:it.f,x:h.ix+(it.hx+it.w/2)*HC,y:h.iy+(it.hy+it.h/2)*HC};
      it.behT-=dt;
      if(it.beh==='bubbles'&&pos.f===this.viewF&&Math.random()<dt*6) Parts.add({x:pos.x+(Math.random()-0.5)*it.w*HC*0.7,y:pos.y,vx:0,vy:-14,life:0.9,col:'#c8f2ff',s:1,g:-4,f:pos.f});
      if(it.beh==='sparkle'&&pos.f===this.viewF&&Math.random()<dt*4) Parts.add({x:pos.x+(Math.random()-0.5)*it.w*HC,y:pos.y+(Math.random()-0.5)*it.h*HC,vx:0,vy:-6,life:0.5,col:'#fff3a0',s:1,f:pos.f});
      if(it.beh==='poop'&&it.behT<=0){ it.behT=7+Math.random()*7; const px=pos.x+(Math.random()-0.5)*it.w*HC*0.6, py=g?g.anchor.y+3:pos.y+it.h*HC/2+3;
        lv.decals.push({f:pos.f,x:px,y:py,t:0}); Bub.at(t('b_plof'),pos.f,px,py-6,1.3,'loud'); if(pos.f===this.viewF) AU.sfx('plop'); }
      if(it.beh==='chomp'&&it.state==='house'&&it.behT<=0){ const near=this.movers.some(m=>m.f===it.f&&Math.hypot(m.x-pos.x,m.y-pos.y)<34); if(near){ it.behT=3; Bub.at(t('b_nam'),pos.f,pos.x,pos.y-10,1.1,'loud'); if(pos.f===this.viewF) AU.sfx('chomp'); } }
      if(g&&it.behT<=0&&['bark','trumpet','squawk','oink','cluck','beep','spooky'].includes(it.beh)){ it.behT=3.5+Math.random()*4; this.behOn(it,g.anchor,false); }
      if(!g&&it.state==='house'&&it.beh==='bark'&&it.behT<=0){ const near=this.movers.some(m=>m.f===it.f&&Math.hypot(m.x-pos.x,m.y-pos.y)<40); if(near){ it.behT=5; Bub.at(t('b_woof'),pos.f,pos.x,pos.y-10,1.2,'loud'); if(pos.f===this.viewF) AU.sfx('bark'); } }
    } },
  // ------------------------------------------------------------------
  draw(){ const lv=G.lvl, h=lv.house, vf=this.viewF; ctx.drawImage(lv.floorBG[vf],0,0);
    for(const d of lv.decals){ if(d.f!==vf) continue; R(ctx,d.x-3,d.y-1,6,3,'#5a3a1e'); R(ctx,d.x-2,d.y-3,4,2,'#6e4a28'); R(ctx,d.x-1,d.y-4,2,1,'#7a5530'); if(Math.floor(NOW()*3+d.x)%2) { R(ctx,d.x-3,d.y-8,1,2,'#9ac860'); R(ctx,d.x+2,d.y-9,1,2,'#9ac860'); } }
    const items=[...lv.decoys,...lv.pieces].filter(it=>it.f===vf&&(it.state==='house'));
    for(const it of items) drawPiece(ctx,it,h.ix+it.hx*HC,h.iy+it.hy*HC,HC);
    const vis=1-this.roofA;
    if(vis>0){ ctx.globalAlpha=vis; const pulse=(Math.sin(NOW()*5.5)+1)/2;
      for(const it of lv.pieces){ if(it.f!==vf||it.state!=='house') continue; const x=h.ix+it.hx*HC, y=h.iy+it.hy*HC;
        const col=it.reserved?'#7ccf5b':(pulse>0.5?'#fff3a0':'#ffd23f'); if(!it.reserved){ ctx.fillStyle=`rgba(255,226,90,${0.1+pulse*0.16})`; for(const [cx,cy] of it.cells) ctx.fillRect(x+cx*HC,y+cy*HC,HC,HC); }
        outlineCells(ctx,it.cells,x,y,HC,col,1); if(this.hover===it){ ctx.fillStyle='rgba(255,255,255,0.22)'; for(const [cx,cy] of it.cells) ctx.fillRect(x+cx*HC,y+cy*HC,HC,HC); }
        const top=it.cells.reduce((a,c)=>c[1]<a[1]?c:a,it.cells[0]); const ax=Math.round(x+(top[0]+0.5)*HC), ay=Math.round(y+top[1]*HC-9+Math.sin(NOW()*6+it.uid)*1.5);
        if(it.reserved) drawCheck(ctx,ax-2,ay+2); else drawArrow(ctx,ax,ay);
        if(it.need>1&&!it.reserved){ for(let i=0;i<it.need;i++) drawPip(ctx,ax-4*it.need/2+i*4+1,ay-6); } }
      ctx.globalAlpha=1; }
    drawVehicle(ctx,lv.L.veh,this.vanX,VAN_Y-this.vwid/2,{rearOpen:this.rearOpen});
    // entidades ordenadas
    const ents=[]; for(const m of this.movers) if(!m.hidden&&m.f===vf&&!m.group) ents.push({y:m.y,m}); for(const g of this.groups) if(g.anchor.f===vf) ents.push({y:g.anchor.y,g});
    ents.sort((a,b)=>a.y-b.y);
    for(const e of ents){ if(e.m) this.drawMover(e.m); else { const g=e.g; g.carriers.slice().sort((a,b)=>a.y-b.y).forEach(c=>this.drawMover(c)); const it=g.item, w=it.w*HC, hh=it.h*HC, bob=g.carriers.some(c=>c.frame)?1:0;
        const sh=g.qte&&!OPT.calm?Math.round(Math.sin(NOW()*40)*2):0, ix=Math.round(g.anchor.x-w/2)+sh, iy=Math.round(g.anchor.y-22-hh+bob);
        ctx.fillStyle='rgba(0,0,0,0.18)'; ctx.fillRect(ix+3,iy+4,w,hh); drawPiece(ctx,it,ix,iy,HC); drawCracks(ctx,it,ix,iy,HC);
        if(it.fragile&&!it.broken){ for(let i=0;i<3;i++){ const px=ix+w/2-8+i*6, py=iy-7; R(ctx,px,py,4,5,C.ol); R(ctx,px+1,py+1,2,3,i<it.cracks?'#e8574b':'#bfe9ff'); } }
        if(g.qte&&(OPT.calm||Math.floor(NOW()*8)%2)){ const qx=ix+w/2, qy=iy-20; R(ctx,qx-3,qy,7,11,C.ol); R(ctx,qx-2,qy+1,5,6,'#ffd23f'); R(ctx,qx-2,qy+8,5,2,'#ffd23f'); } } }
    for(const p of [1,2]){ const m=PL[p].m; if(!m||m.f!==vf||m.hidden) continue; const bob=Math.round(Math.sin(NOW()*6));
      ctx.fillStyle=PCOL[p]; for(let i=-6;i<=6;i++){ const yy=Math.round(Math.sqrt(1-(i*i)/40)*2.4); ctx.fillRect(m.x+i,m.y+yy,1,1); ctx.fillRect(m.x+i,m.y-yy,1,1); }
      const ty=(m.group?m.group.anchor.y-24-m.group.item.h*HC:m.y-36)+bob; R(ctx,m.x-4,ty,9,7,C.ol); R(ctx,m.x-3,ty+1,7,5,PCOL[p]); ptext(ctx,String(p),m.x-1,ty+1,C.ol); R(ctx,m.x,ty+7,1,2,C.ol); }
    if(this.roofA>0){ ctx.globalAlpha=this.roofA; ctx.drawImage(lv.roof,0,0); ctx.globalAlpha=1; }
    this.updLabels();
  },
  updLabels(){ const lv=G.lvl, h=lv.house, el=$('labels'); if(!this.lbls) this.lbls=new Map(); const seen=new Set(); const show=this.phase==='play'&&G.scene==='house';
    if(show) for(const it of lv.pieces){ if(it.f!==this.viewF||it.state!=='house'||(it.reserved&&this.hover!==it)) continue; let d=this.lbls.get(it.uid); if(!d){ d=document.createElement('div'); el.appendChild(d); this.lbls.set(it.uid,d); }
      const nm=(it.rare?'★ ':'')+tn(it.name), fr=it.fragile&&!it.broken; const key=nm+(fr?'|f':'')+LANG; if(d.dataset.k!==key){ d.dataset.k=key; d.textContent=nm; if(fr){ const s=document.createElement('span'); s.className='fr'; s.textContent=' · '+t('fragile'); d.appendChild(s); } }
      d.className='lbl'+(it.rare?' rare':'')+(fr?' frag':'')+(this.hover===it?' hov':''); const top=it.cells.reduce((a,c)=>c[1]<a[1]?c:a,it.cells[0]);
      d.style.left=((h.ix+(it.hx+top[0]+0.5)*HC)/VW*100)+'%'; d.style.top=((h.iy+(it.hy+top[1])*HC-(it.need>1?17:11))/VH*100)+'%'; d.hidden=false; seen.add(it.uid); }
    for(const [k,d] of this.lbls) if(!seen.has(k)) d.hidden=true; },
  drawMover(m){ drawChibi(ctx,m.look,m.x,m.y,m.dir,m.frame,m.pose,m.dir==='s'&&m.flip,m.blinkT<0); },
  // ------- puntero -------
  down(p){ if(G.modal) return; const lv=G.lvl, h=lv.house, vf=this.viewF;
    if(this.phase==='arrive'){ this.t=Math.max(this.t,2.2); return; } if(this.phase==='unload'){ this.t=Math.max(this.t,2.2); return; }
    if(this.phase!=='play') return;
    for(const g of this.groups){ if(!g.qte||g.anchor.f!==vf) continue; const w=g.item.w*HC, hh=g.item.h*HC, x0=g.anchor.x-w/2-10, y0=g.anchor.y-22-hh-14; if(p.x>=x0&&p.x<=x0+w+20&&p.y>=y0&&p.y<=g.anchor.y+4){ this.steady(g); return; } }
    const mm=this.movers.filter(m=>!m.hidden&&m.f===vf&&!m.group&&Math.abs(p.x-m.x)<8&&p.y>m.y-30&&p.y<m.y+2).sort((a,b)=>b.y-a.y)[0];
    if(mm&&mm.ctrl!==2){ this.setCtrl(1,mm); AU.sfx('click'); toast(t('t_ctrl'),1500); return; }
    const it=this.itemAt(p); if(it) this.clickItem(it); },
  itemAt(p){ const lv=G.lvl, h=lv.house, cx=Math.floor((p.x-h.ix)/HC), cy=Math.floor((p.y-h.iy)/HC);
    for(const it of [...lv.pieces,...lv.decoys]){ if(it.f!==this.viewF||it.state!=='house') continue; for(const [a,b] of it.cells){ if(it.hx+a===cx&&it.hy+b===cy) return it; } }
    for(const it of lv.pieces){ if(it.f!==this.viewF||it.state!=='house') continue; const top=it.cells.reduce((a,c)=>c[1]<a[1]?c:a,it.cells[0]); const ax=h.ix+(it.hx+top[0]+0.5)*HC, ay=h.iy+(it.hy+top[1])*HC-8; if(Math.abs(p.x-ax)<6&&Math.abs(p.y-ay)<7) return it; }
    return null; },
  move(p){ if(this.phase!=='play'||G.modal){ cv.style.cursor='default'; return; } const it=this.itemAt(p); this.hover=it&&!it.decoy?it:null;
    const mm=this.movers.some(m=>!m.hidden&&m.f===this.viewF&&Math.abs(p.x-m.x)<8&&p.y>m.y-30&&p.y<m.y+2); cv.style.cursor=(it||mm)?'pointer':'default'; },
};
function outlineCells(c,cells,x,y,cs,col,pad){ const set=new Set(cells.map(([a,b])=>a+','+b)), has=(a,b)=>set.has(a+','+b); c.fillStyle=col;
  for(const [a,b] of cells){ const px=x+a*cs, py=y+b*cs; if(!has(a,b-1)) c.fillRect(px-pad,py-pad-1,cs+2*pad,1); if(!has(a,b+1)) c.fillRect(px-pad,py+cs+pad,cs+2*pad,1); if(!has(a-1,b)) c.fillRect(px-pad-1,py-pad,1,cs+2*pad); if(!has(a+1,b)) c.fillRect(px+cs+pad,py-pad,1,cs+2*pad); } }
function drawArrow(c,x,y){ const rows=["OOOOOOO","OYYYYYO",".OYYYO.","..OYO..","...O..."]; rows.forEach((r,j)=>{ for(let i=0;i<7;i++){ const ch=r[i]; if(ch==='.') continue; c.fillStyle=ch==='O'?C.ol:'#ffd23f'; c.fillRect(x-3+i,y+j,1,1); } }); }
function drawCheck(c,x,y){ const rows=["....O","...OG","O.OG.","OGG..",".O..."]; rows.forEach((r,j)=>{ for(let i=0;i<5;i++){ const ch=r[i]; if(ch==='.') continue; c.fillStyle=ch==='O'?C.ol:'#7ccf5b'; c.fillRect(x+i,y+j,1,1); } }); }
function drawPip(c,x,y){ R(c,x,y,3,4,C.ol); R(c,x+1,y,1,1,'#f2c29b'); R(c,x,y+1,3,2,'#57a7d9'); }
/* pieza: sprite cacheado (o en vivo si está animado) */
const sprCache=new Map();
function drawPiece(c,p,x,y,cs){ x=Math.round(x); y=Math.round(y);
  if(p.shaped){ if(p.anim){ drawMask(c,p,x,y,cs,p.cells); return; } }
  else if(p.anim){ drawFurnRaw(c,p,x,y,cs); return; }
  const k=p.uid+'|'+p.id+'|'+p.w+'|'+p.h+'|'+cs+'|'+(p.shaped?p.cells.map(q=>q.join(':')).join(','):''); let cnv=sprCache.get(k);
  if(!cnv){ cnv=document.createElement('canvas'); cnv.width=p.w*cs; cnv.height=p.h*cs; const cc=cnv.getContext('2d'); if(p.shaped) drawMask(cc,p,0,0,cs,p.cells); else drawFurnRaw(cc,p,0,0,cs); sprCache.set(k,cnv); if(sprCache.size>600) sprCache.delete(sprCache.keys().next().value); }
  c.drawImage(cnv,x,y); }
function drawFurnRaw(c,p,x,y,cs){ const wp=p.w*cs, hp=p.h*cs, fn=SPR[p.id]||SPR.cajas;
  if(p.w>=p.h) fn(c,x,y,wp,hp,p,p.w,p.h); else { c.save(); c.translate(x+wp,y); c.rotate(Math.PI/2); fn(c,0,0,hp,wp,p,p.h,p.w); c.restore(); } }
function drawCracks(c,it,x,y,cs){ const n=it.cracks||0; if(!n||it.broken) return; const W=it.w*cs, H=it.h*cs;
  for(let k=0;k<n;k++){ let px=x+W*(0.25+0.25*k), py=y+2; for(let i=0;i<6;i++){ const nx=px+((i+k)%2?3:-3), ny=py+H/7; line(c,Math.round(px),Math.round(py),Math.round(nx),Math.round(ny),'#ffffff'); px=nx; py=ny; } } }
function freeSpot(lv,f,x,y){ if(!feetBlocked(lv,f,x,y)) return {x,y}; for(let r=2;r<60;r+=2) for(let a=0;a<16;a++){ const nx=x+Math.cos(a/16*Math.PI*2)*r, ny=y+Math.sin(a/16*Math.PI*2)*r; if(!feetBlocked(lv,f,nx,ny)) return {x:nx,y:ny}; } return {x,y}; }
function outsideRoute(lv,from,to){ const T=lv.truckRect; if(T&&segHitsRect(from.x,from.y,to.x,to.y,T,5)) return [{...lv.curb},{f:to.f,x:to.x,y:to.y}]; return [{f:to.f,x:to.x,y:to.y}]; }
