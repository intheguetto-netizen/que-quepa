/* =====================================================================
   ESCENA CAMIÓN: encajar piezas (ratón, táctil o cursores de teclado)
   ===================================================================== */
function shelf(list,tray,cs,write){
  const orders=[(a,b)=>b.h-a.h||b.w-a.w||a.uid-b.uid,(a,b)=>b.w*b.h-a.w*a.h||a.uid-b.uid,(a,b)=>b.w-a.w||b.h-a.h||a.uid-b.uid];
  for(const ord of orders){ const g=4; let x=tray.x+5, y=tray.y+5, rowH=0, ok=true; const pos=[];
    for(const p of list.slice().sort(ord)){ const w=p.w*cs, h=p.h*cs; if(w>tray.w-10){ ok=false; break; }
      if(x+w>tray.x+tray.w-5){ x=tray.x+5; y+=rowH+g; rowH=0; }
      if(y+h>tray.y+tray.h-5){ ok=false; break; }
      pos.push([p,x,y]); x+=w+g; rowH=Math.max(rowH,h); }
    if(ok){ if(write) for(const [p,x,y] of pos){ p.tx=x; p.ty=y; } return true; } }
  return false; }
function packLayout(L,pieces){
  const bays=L.bays.map(([W,H])=>({W,H}));
  for(let cs=20;cs>=7;cs--){ const t=3, geo=vehGeom(L.veh,{open:true,t,cs,bays}); if(geo.wid>214) continue;
    const tx=10, trayX=tx+geo.len+30, tray={x:trayX,y:34,w:VW-6-trayX,h:222}; if(tray.w<50) continue;
    const hor=pieces.map(p=>({uid:p.uid,w:Math.max(p.w,p.h),h:Math.min(p.w,p.h)})), ver=pieces.map(p=>({uid:p.uid,w:Math.min(p.w,p.h),h:Math.max(p.w,p.h)}));
    const rnd=mulberry32(cs*7+pieces.length), mixes=[0,1,2,3,4,5].map(()=>pieces.map(p=>{ const r=rnd()<0.5; return {uid:p.uid,w:r?p.w:p.h,h:r?p.h:p.w}; }));
    if(shelf(pieces,tray,cs,false)&&shelf(hor,tray,cs,false)&&shelf(ver,tray,cs,false)&&mixes.every(m=>shelf(m,tray,cs,false))) return {cs,t,geo,bays,tx,ty:Math.round(142-geo.wid/2),tray}; }
  const cs=7,t=3, geo=vehGeom(L.veh,{open:true,t,cs,bays}); return {cs,t,geo,bays,tx:10,ty:100,tray:{x:geo.len+40,y:34,w:VW-46-geo.len,h:222}}; }

const PackScene={
  enter(){ const lv=G.lvl; this.L=lv.L; this.P=lv.pieces; this.lay=packLayout(this.L,this.P); this.bg=makePackBG(this.lay,mulberry32(lv.seed+9));
    this.phase='intro'; this.t=0; this.drags={}; this.sel=null; this.doors=1; this.roofA=0; this.dx=0; this.v=0; this.shake=null; this.asked=false; this.finished=false; this.crew=null;
    this.cur={1:{x:this.lay.tray.x+30,y:this.lay.tray.y+20,on:false},2:{x:this.lay.tray.x+70,y:this.lay.tray.y+40,on:false}};
    for(const p of this.P){ p.inTruck=false; p.bay=0; p.gx=0; p.gy=0; p.heldBy=null; }
    this.reflow(); for(const p of this.P){ p.sx=p.tx+(Math.random()-0.5)*40; p.sy=p.ty-30-Math.random()*40; }
    $('packBar').hidden=true; $('helpBar').innerHTML=t(G.mode==='coop'?'hb_packcoop':'hb_pack'); $('helpBar').hidden=true; netProgress('colocando'); },
  geo(){ const l=this.lay, x=l.tx+this.dx, y=l.ty; const bays=l.geo.segs.map(s=>({x:x+s.x0+l.t,y:y+l.t+Math.floor((l.geo.wid-2*l.t-s.H*l.cs)/2),W:s.W,H:s.H})); return {x,y,cs:l.cs,bays}; },
  held(p){ return Object.values(this.drags).some(d=>d&&d.p===p&&d.moved); },
  reflow(){ const tray=this.P.filter(p=>!p.inTruck&&!this.held(p));
    if(!shelf(tray,this.lay.tray,this.lay.cs,true)){ const T=this.lay.tray, cs=this.lay.cs; let x=T.x+4, y=T.y+4; for(const p of tray.slice().sort((a,b)=>b.h-a.h)){ if(x+p.w*cs>T.x+T.w){ x=T.x+4; y+=14; } p.tx=x; p.ty=Math.min(y,T.y+T.h-p.h*cs); x+=Math.max(10,Math.round(p.w*cs*0.5)); } } },
  fits(p,bi,gx,gy){ const g=this.geo(), B=g.bays[bi]; if(!B) return false; const occ=new Set();
    for(const q of this.P){ if(q===p||!q.inTruck||q.bay!==bi) continue; for(const [a,b] of q.cells) occ.add((q.gx+a)+','+(q.gy+b)); }
    for(const [a,b] of p.cells){ const X=gx+a, Y=gy+b; if(X<0||Y<0||X>=B.W||Y>=B.H) return false; if(occ.has(X+','+Y)) return false; } return true; },
  used(){ return this.P.filter(p=>p.inTruck).reduce((s,p)=>s+p.area,0); },
  hit(pt){ const g=this.geo(), cs=g.cs; const tray=this.P.filter(p=>!p.inTruck&&!p.heldBy), truck=this.P.filter(p=>p.inTruck&&!p.heldBy);
    for(const p of tray.slice().reverse()){ if(pt.x>=p.sx-2&&pt.x<p.sx+p.w*cs+2&&pt.y>=p.sy-2&&pt.y<p.sy+p.h*cs+2) return p; }
    for(const p of truck){ const B=g.bays[p.bay]; for(const [a,b] of p.cells){ const x=B.x+(p.gx+a)*cs, y=B.y+(p.gy+b)*cs; if(pt.x>=x&&pt.x<x+cs&&pt.y>=y&&pt.y<y+cs) return p; } }
    return null; },
  ghostFor(p){ const g=this.geo(), cs=g.cs; const cx=p.sx+p.w*cs/2, cy=p.sy+p.h*cs/2; let best=null,bd=1e9;
    g.bays.forEach((B,bi)=>{ const inX=cx>=B.x-cs*0.7&&cx<=B.x+B.W*cs+cs*0.7, inY=cy>=B.y-cs*0.7&&cy<=B.y+B.H*cs+cs*0.7; if(!inX||!inY) return; const d=Math.abs(cx-(B.x+B.W*cs/2)); if(d<bd){ bd=d; best=bi; } });
    if(best==null) return null; const B=g.bays[best]; if(p.w>B.W||p.h>B.H) return {bi:best,gx:0,gy:0,ok:false};
    const gx=clamp(Math.round((p.sx-B.x)/cs),0,B.W-p.w), gy=clamp(Math.round((p.sy-B.y)/cs),0,B.H-p.h);
    return {bi:best,gx,gy,ok:this.fits(p,best,gx,gy)}; },
  rotate(p){ if(this.phase!=='play') return; AU.sfx('rot');
    if(p.inTruck&&!p.heldBy){ const save={cells:p.cells,parts:p.parts,w:p.w,h:p.h}; rotP(p); let best=null,bd=1e9;
      for(let gy=p.gy-p.h;gy<=p.gy+save.h;gy++) for(let gx=p.gx-p.w;gx<=p.gx+save.w;gx++){ if(!this.fits(p,p.bay,gx,gy)) continue; const d=Math.abs(gx-p.gx)+Math.abs(gy-p.gy); if(d<bd){bd=d;best=[gx,gy];} }
      if(best){ p.gx=best[0]; p.gy=best[1]; } else { Object.assign(p,save); p.sprC=null; this.shake={p,t:0.3}; AU.sfx('bad'); toast(t('t_norot')); } }
    else { rotP(p); const d=Object.values(this.drags).find(d=>d&&d.p===p); if(d){ const cs=this.lay.cs; d.ox=p.w*cs/2; d.oy=p.h*cs/2; if(d.kb){ p.sx=d.cur.x-d.ox; p.sy=d.cur.y-d.oy; } d.ghost=this.ghostFor(p); } else this.reflow(); }
    netProgress('colocando'); },
  async update(dt){ this.t+=dt; if(G.modal) return; if(G.timing) G.time+=dt; const g=this.geo(), cs=g.cs;
    for(const p of this.P){ if(this.held(p)) continue; const B=g.bays[p.bay]; const tx=p.inTruck?B.x+p.gx*cs:p.tx, ty=p.inTruck?B.y+p.gy*cs:p.ty; const k=Math.min(1,dt*14); p.sx+=(tx-p.sx)*k; p.sy+=(ty-p.sy)*k; }
    if(this.shake){ this.shake.t-=dt; if(this.shake.t<=0) this.shake=null; }
    if(this.phase==='play') this.kbCursors(dt);
    if(this.phase==='intro'&&this.t>0.6&&!this.asked){ this.asked=true; await askTruck(this.L); this.phase='play'; $('packBar').hidden=false; $('helpBar').hidden=false; toast(t('t_drag')); }
    else if(this.phase==='close'){ this.doors=Math.max(0,this.doors-dt*2.2); if(this.doors<=0) this.roofA=Math.min(1,this.roofA+dt*2.5); if(this.roofA>=1){ this.phase='depart'; this.t=0; AU.sfx('engine'); } }
    else if(this.phase==='depart'){ this.v+=dt*240; this.dx-=this.v*dt; if(Math.random()<0.7) Parts.puff(g.x+this.lay.geo.len+2,this.lay.ty+this.lay.geo.wid-4,1,'#cfc7b8',1.4);
      if(g.x+this.lay.geo.len<-20){ this.phase='party'; this.t=0; this.startParty(); } }
    else if(this.phase==='party'){ if(this.crew) this.crew.forEach((m,i)=>{ m.ft+=dt; if(m.ft>0.25){ m.ft=0; m.frame=(m.frame+1)%2; m.jump=m.frame?3:0; } });
      if(Math.random()<dt*(G.lvl.li===7?3:1.2)*(OPT.calm?0.3:1)) Parts.firework(40+Math.random()*(VW-80),40+Math.random()*90);
      if(this.t>1.3&&!this.finished){ this.finished=true; showResults(); } }
  },
  startParty(){ const lv=G.lvl, n=lv.L.movers, rng=mulberry32(lv.seed+77); this.crew=[]; for(let i=0;i<n;i++){ const look=i===0?G.looks[0]:(i===1&&G.mode==='coop')?G.looks[1]:randomLook(rng); this.crew.push({look,x:VW/2-(n-1)*16+i*32,y:200,frame:i%2,ft:Math.random()*0.2,jump:0}); }
    Parts.confetti(VW/2,120,80); AU.sfx(lv.li===7?'finale':'win'); AU.sfx('cheer'); },
  kbCursors(dt){ for(const p of [1,2]){ if(p===2&&G.mode!=='coop') continue; const v=inputVec(p); if(!v.x&&!v.y) continue; const c=this.cur[p]; c.on=true; $('packBar').hidden=true; c.x=clamp(c.x+v.x*150*dt,4,VW-4); c.y=clamp(c.y+v.y*150*dt,22,VH-4);
      const d=this.drags['k'+p]; if(d){ d.p.sx=c.x-d.ox; d.p.sy=c.y-d.oy; d.ghost=this.ghostFor(d.p); } } },
  kbAct(p){ if(this.phase!=='play'||G.modal) return; const c=this.cur[p]; if(!c.on){ c.on=true; $('packBar').hidden=true; return; } const key='k'+p, d=this.drags[key];
    if(d){ this.drop(key); return; } const hit=this.hit(c); if(!hit) return; this.sel=hit; this.startDrag(key,hit,c,true); },
  kbRot(p){ if(this.phase!=='play'||G.modal) return; const d=this.drags['k'+p]; if(d){ this.rotate(d.p); return; } const c=this.cur[p]; const hit=c.on?this.hit(c):null; if(hit) this.rotate(hit); else if(this.sel) this.rotate(this.sel); },
  startDrag(key,p,pt,kb){ const cs=this.lay.cs; const d={p,ox:kb?p.w*cs/2:pt.x-p.sx,oy:kb?p.h*cs/2:pt.y-p.sy,x0:pt.x,y0:pt.y,moved:!!kb,wasIn:p.inTruck,bay:p.bay,gx:p.gx,gy:p.gy,ghost:null,kb:!!kb,cur:kb?pt:null};
    this.drags[key]=d; p.heldBy=key; if(kb){ p.inTruck=false; AU.sfx('pick'); p.sx=pt.x-d.ox; p.sy=pt.y-d.oy; d.ghost=this.ghostFor(p); this.reflow(); } },
  drop(key){ const d=this.drags[key]; if(!d) return; this.drags[key]=null; const p=d.p; p.heldBy=null;
    if(!d.moved){ p.inTruck=d.wasIn; this.rotate(p); return; }
    const gh=this.ghostFor(p);
    if(gh&&gh.ok){ p.inTruck=true; p.bay=gh.bi; p.gx=gh.gx; p.gy=gh.gy; AU.sfx(p.area>=10?'thud':'place'); if(p.area>=10) AU.sfx('scrape'); const g=this.geo(), B=g.bays[gh.bi]; Parts.puff(B.x+(gh.gx+p.w/2)*g.cs,B.y+(gh.gy+p.h)*g.cs,4,'#cfc7b8'); }
    else if(gh&&!gh.ok){ AU.sfx('bad'); if(d.wasIn&&this.fits(p,d.bay,d.gx,d.gy)){ p.inTruck=true; p.bay=d.bay; p.gx=d.gx; p.gy=d.gy; } else p.inTruck=false; toast(t('t_noroom')); }
    else { p.inTruck=false; AU.sfx('drop'); }
    this.reflow(); netProgress('colocando'); this.checkWin(); },
  async checkWin(){ if(!this.P.every(p=>p.inTruck)||this.phase!=='play') return;
    this.phase='done'; G.timing=false; $('packBar').hidden=true; $('helpBar').hidden=true; AU.sfx('good'); this.sel=null; Object.keys(this.drags).forEach(k=>this.drags[k]=null);
    const g=this.geo(); for(const B of g.bays) for(let i=0;i<3;i++) Parts.puff(B.x+Math.random()*B.W*g.cs,B.y+Math.random()*B.H*g.cs,6,pick(RAINBOW),1.5);
    const n=this.L.cells, u=this.used(), free=n-u;
    if(free>0){ const B=this.L.bays[0]; await ask({kind:'free',title:t('q_allin'),sub:t('q_has',{w:B[0],h:B[1],n}),prompt:t('q_free',{u}),answer:free,options:makeOptions(free,[free+1,free+2,u,n,Math.max(1,free-1),free+B[0]]),good:`${n} − ${u} = ${free}`,hints:[t('h_free1'),`${n} − ${u} = ?`],draw:drawQTruck(this.L,this.P)}); }
    else toast(t('t_perfect'));
    this.phase='close'; netProgress('terminado'); },
  draw(){ const g=this.geo(), cs=g.cs, L=this.L, l=this.lay; ctx.drawImage(this.bg,0,0);
    if(this.phase!=='depart'&&this.phase!=='party'){ const last=g.bays[g.bays.length-1], rh=Math.min(l.geo.wid-8,3*cs), ry=l.ty+Math.round(l.geo.wid/2-rh/2), rx=g.x+l.geo.len; R(ctx,rx,ry,l.tray.x-rx-2,rh,'#6c727e'); R(ctx,rx,ry+1,l.tray.x-rx-2,rh-2,'#8d93a0'); for(let x=rx+2;x<l.tray.x-3;x+=3) R(ctx,x,ry+1,1,rh-2,'#7a808b'); }
    if(this.phase!=='party') drawVehicle(ctx,L.veh,g.x,g.y,{open:true,t:l.t,cs,bays:l.bays,doors:this.doors,roofA:0,cl:l.geo.cl});
    if(this.roofA<1&&this.phase!=='party'){
      for(const p of this.P) if(p.inTruck&&!this.held(p)){ let ox=0; if(this.shake&&this.shake.p===p) ox=Math.round(Math.sin(this.shake.t*60)*2); drawPiece(ctx,p,p.sx+ox,p.sy,cs); }
      if(this.phase==='play'||this.phase==='intro'){ g.bays.forEach(B=>{ for(let i=0;i<B.W;i++){ const s=String(i+1); ptextO(ctx,s,B.x+i*cs+Math.floor((cs-ptw(s))/2),g.y-8,'#f7ecd6'); } });
        const B=g.bays[g.bays.length-1]; for(let j=0;j<B.H;j++){ const s=String(j+1); ptextO(ctx,s,g.x+l.geo.len+3,B.y+j*cs+Math.floor((cs-5)/2),'#f7ecd6'); } } }
    if(this.roofA>0&&this.phase!=='party'){ ctx.globalAlpha=this.roofA; const V=VEH[L.veh]; for(const s of l.geo.segs) drawCargoRoof(ctx,V,g.x+s.x0,g.y,s.len,l.geo.wid); ctx.globalAlpha=1; }
    for(const p of this.P){ if(p.inTruck||this.held(p)) continue; let ox=0; if(this.shake&&this.shake.p===p) ox=Math.round(Math.sin(this.shake.t*60)*2);
      drawPiece(ctx,p,p.sx+ox,p.sy,cs); if(!p.shaped){ const lab=`${p.w}x${p.h}`; if(p.w*cs>=ptw(lab)+4) ptextO(ctx,lab,Math.round(p.sx+(p.w*cs-ptw(lab))/2),Math.round(p.sy+(p.h*cs-5)/2),'#ffffff'); } }
    if(this.sel&&!this.held(this.sel)&&this.phase==='play'){ const p=this.sel, on=Math.floor(NOW()*4)%2; outlineCells(ctx,p.cells,Math.round(p.sx),Math.round(p.sy),cs,on?'#ffffff':'#ffd23f',1); }
    for(const [key,d] of Object.entries(this.drags)){ if(!d||!d.moved) continue; const p=d.p, gh=d.ghost;
      if(gh){ const B=g.bays[gh.bi], col=gh.ok?OKC():BADC(); ctx.globalAlpha=0.55; ctx.fillStyle=col; for(const [a,b] of p.cells) ctx.fillRect(B.x+(gh.gx+a)*cs,B.y+(gh.gy+b)*cs,cs,cs); ctx.globalAlpha=1;
        if(!gh.ok) for(const [a,b] of p.cells){ const x0=B.x+(gh.gx+a)*cs, y0=B.y+(gh.gy+b)*cs; line(ctx,x0+2,y0+2,x0+cs-3,y0+cs-3,'#ffffff'); line(ctx,x0+cs-3,y0+2,x0+2,y0+cs-3,'#ffffff'); }
        outlineCells(ctx,p.cells,B.x+gh.gx*cs,B.y+gh.gy*cs,cs,col,0); }
      ctx.fillStyle='rgba(0,0,0,0.3)'; for(const [a,b] of p.cells) ctx.fillRect(Math.round(p.sx)+4+a*cs,Math.round(p.sy)+5+b*cs,cs,cs);
      drawPiece(ctx,p,p.sx,p.sy-2,cs); }
    for(const p of [1,2]){ const c=this.cur[p]; if(!c.on||this.phase!=='play') continue; const x=Math.round(c.x), y=Math.round(c.y), col=PCOL[p];
      R(ctx,x-1,y-6,3,13,C.ol); R(ctx,x-6,y-1,13,3,C.ol); R(ctx,x,y-5,1,11,col); R(ctx,x-5,y,11,1,col); R(ctx,x+4,y+4,7,7,C.ol); R(ctx,x+5,y+5,5,5,col); ptext(ctx,String(p),x+6,y+5,C.ol); }
    if(this.phase==='party'&&this.crew){ for(const m of this.crew) drawChibi(ctx,m.look,m.x,m.y-m.jump,'f',m.frame,'cheer',false,false); }
  },
  down(pt,e){ if(this.phase!=='play'||G.modal) return; $('packBar').hidden=false; const p=this.hit(pt); if(!p){ this.sel=null; return; }
    if(e&&e.button===2){ this.sel=p; this.rotate(p); return; }
    this.sel=p; this.startDrag('mouse',p,pt,false); },
  move(pt){ const d=this.drags.mouse; if(!d){ cv.style.cursor=(this.phase==='play'&&this.hit(pt))?'grab':'default'; return; }
    if(!d.moved&&Math.hypot(pt.x-d.x0,pt.y-d.y0)>3){ d.moved=true; d.p.inTruck=false; AU.sfx('whoosh'); this.reflow(); }
    if(d.moved){ cv.style.cursor='grabbing'; d.p.sx=pt.x-d.ox; d.p.sy=pt.y-d.oy; d.ghost=this.ghostFor(d.p); } },
  up(){ if(this.drags.mouse) this.drop('mouse'); },
};
function makePackBG(lay,rng){
  const cnv=document.createElement('canvas'); cnv.width=VW; cnv.height=VH; const c=cnv.getContext('2d');
  R(c,0,0,VW,VH,'#4c4855'); for(let i=0;i<2200;i++) R(c,rng()*VW,rng()*VH,1,1,rng()<0.5?'#565262':'#423e4b');
  const y0=lay.ty-12, y1=lay.ty+lay.geo.wid+11; for(let x=0;x<lay.tray.x-16;x+=3){ R(c,x,y0,2,1,'#c9c0a8'); R(c,x,y1,2,1,'#c9c0a8'); }
  const sx=lay.tray.x-14; R(c,sx,0,VW-sx,VH,'#b3aa9c'); for(let y=0;y<VH;y+=12) R(c,sx,y,VW-sx,1,'#9c9385'); for(let x=sx;x<VW;x+=12) R(c,x,0,1,VH,'#9c9385'); R(c,sx-2,0,2,VH,'#7d7468');
  const t=lay.tray; R(c,t.x-2,t.y-2,t.w+4,t.h+4,'#2a4f7a'); R(c,t.x,t.y,t.w,t.h,'#3f74b0'); for(let x=t.x+6;x<t.x+t.w;x+=14) R(c,x,t.y,1,t.h,'#3a6aa3');
  for(const [gx,gy] of [[t.x+2,t.y+2],[t.x+t.w-4,t.y+2],[t.x+2,t.y+t.h-4],[t.x+t.w-4,t.y+t.h-4]]) R(c,gx,gy,2,2,'#d8dde3');
  return cnv; }
