/* =====================================================================
   NIVELES, PIEZAS, CASAS (multi-planta), FONDOS, CAMINOS
   ===================================================================== */
const SIDEWALK=228, ROAD=241, VAN_Y=264;
const LEVELS=[
  {veh:'van',  vn:{es:'Furgoneta',en:'Van'},                 bays:[[4,3]],       minA:2,maxA:6, maxD:3,P:[3,5], L:0,slack:2,movers:2,floors:1,HW:16,HH:9, decoys:2},
  {veh:'van2', vn:{es:'Furgoneta grande',en:'Big van'},      bays:[[5,4]],       minA:2,maxA:8, maxD:4,P:[4,6], L:1,slack:2,movers:2,floors:1,HW:19,HH:10,decoys:3},
  {veh:'box',  vn:{es:'Camión pequeño',en:'Small truck'},    bays:[[6,5]],       minA:3,maxA:12,maxD:5,P:[5,7], L:1,slack:0,movers:3,floors:1,HW:23,HH:11,decoys:3},
  {veh:'truck',vn:{es:'Camión',en:'Truck'},                  bays:[[7,6]],       minA:4,maxA:20,maxD:6,P:[6,8], L:2,slack:0,movers:3,floors:1,HW:27,HH:12,decoys:4},
  {veh:'big',  vn:{es:'Camión grande',en:'Big truck'},       bays:[[8,7]],       minA:4,maxA:24,maxD:6,P:[7,10], L:2,slack:0,movers:3,floors:2,HW:25,HH:12,decoys:4},
  {veh:'semi', vn:{es:'Tráiler',en:'Lorry'},                 bays:[[10,7]],      minA:5,maxA:30,maxD:7,P:[8,11],L:3,slack:0,movers:4,floors:2,HW:27,HH:13,decoys:5},
  {veh:'mega', vn:{es:'Mega camión',en:'Mega truck'},        bays:[[12,8]],      minA:5,maxA:42,maxD:7,P:[9,12],L:3,slack:0,movers:4,floors:3,HW:28,HH:13,decoys:5,big:1},
  {veh:'megatrailer',vn:{es:'Mega camión con remolque',en:'Mega truck + trailer'},bays:[[8,8],[7,8]],minA:5,maxA:42,maxD:7,P:[6,8],L:4,slack:0,movers:4,floors:3,HW:30,HH:14,decoys:6,big:1},
];
LEVELS.forEach(L=>{ L.cells=L.bays.reduce((s,b)=>s+b[0]*b[1],0); });
let UID=1;

function genPartition(W,H,cfg,rng,Pmin,Pmax){
  let best=null;
  for(let tries=0;tries<2000;tries++){
    const out=[];
    const split=(x,y,w,h)=>{ const a=w*h, ok=Math.max(w,h)<=cfg.maxD&&a<=cfg.maxA;
      if(w===1&&h===1){ out.push({x,y,w,h}); return; }
      if(ok){ let p=a<cfg.minA?0.85:0.5; if(Math.min(w,h)===1&&Math.max(w,h)>=3) p*=0.55; if(rng()<p){ out.push({x,y,w,h}); return; } }
      const canV=w>1, canH=h>1, vert=(canV&&canH)?rng()<w/(w+h):canV, n=vert?w:h;
      let c=1+Math.floor(rng()*(n-1)); if(n>3&&(c===1||c===n-1)&&rng()<0.65) c=1+Math.floor(rng()*(n-1));
      if(vert){ split(x,y,c,h); split(x+c,y,w-c,h); } else { split(x,y,w,c); split(x,y+c,w,h-c); } };
    split(0,0,W,H);
    const ones=out.filter(r=>r.w*r.h===1).length, sliv=out.filter(r=>Math.min(r.w,r.h)===1&&Math.max(r.w,r.h)>=3).length;
    if(ones>Math.max(1,Math.floor(out.length/5))) continue;
    if(cfg.maxA>=20&&sliv>Math.max(1,Math.floor(out.length/4))) continue;
    if(cfg.big&&!out.some(r=>Math.min(r.w,r.h)>=5)) continue;
    if(out.length<Pmin||out.length>Pmax){ if(!best) best=out; continue; }
    return out;
  }
  return best;
}
function mergeShapes(rects,count,cfg,rng){
  const pool=rects.map(r=>({parts:[r]}));
  for(let n=0;n<count;n++){
    const cands=[];
    for(let i=0;i<pool.length;i++) for(let j=0;j<pool.length;j++){ if(i===j||pool[i].parts.length>1||pool[j].parts.length>1) continue; const A=pool[i].parts[0], B=pool[j].parts[0];
      let type=null;
      if(A.x+A.w===B.x){ const o0=Math.max(A.y,B.y), o1=Math.min(A.y+A.h,B.y+B.h); if(o1>o0){ if(A.y===B.y&&A.h===B.h) continue; if(A.y===B.y||A.y+A.h===B.y+B.h) type='L'; else if((B.y>A.y&&B.y+B.h<A.y+A.h)||(A.y>B.y&&A.y+A.h<B.y+B.h)) type='T'; } }
      else if(A.y+A.h===B.y){ const o0=Math.max(A.x,B.x), o1=Math.min(A.x+A.w,B.x+B.w); if(o1>o0){ if(A.x===B.x&&A.w===B.w) continue; if(A.x===B.x||A.x+A.w===B.x+B.w) type='L'; else if((B.x>A.x&&B.x+B.w<A.x+A.w)||(A.x>B.x&&A.x+A.w<B.x+B.w)) type='T'; } }
      if(!type) continue;
      const x0=Math.min(A.x,B.x), y0=Math.min(A.y,B.y), x1=Math.max(A.x+A.w,B.x+B.w), y1=Math.max(A.y+A.h,B.y+B.h);
      if(Math.max(x1-x0,y1-y0)>cfg.maxD+1||A.w*A.h+B.w*B.h>cfg.maxA||A.w*A.h+B.w*B.h<4) continue;
      cands.push([i,j,type]); }
    if(!cands.length) break;
    const [i,j,type]=pick(cands,rng); pool[i]={parts:[pool[i].parts[0],pool[j].parts[0]],type}; pool.splice(j,1);
  }
  return pool;
}
function rotP(p){ const H=p.h; p.cells=p.cells.map(([x,y])=>[H-1-y,x]); p.parts=p.parts.map(r=>({x:H-(r.y+r.h),y:r.x,w:r.h,h:r.w})); [p.w,p.h]=[p.h,p.w]; p.sprC=null; }
function makePiece(entry,theme,rng,used){
  const parts=entry.parts, x0=Math.min(...parts.map(r=>r.x)), y0=Math.min(...parts.map(r=>r.y)), x1=Math.max(...parts.map(r=>r.x+r.w)), y1=Math.max(...parts.map(r=>r.y+r.h));
  const rel=parts.map(r=>({x:r.x-x0,y:r.y-y0,w:r.w,h:r.h})), cells=[]; for(const r of rel) for(let a=0;a<r.w;a++) for(let b=0;b<r.h;b++) cells.push([r.x+a,r.y+b]);
  const p={uid:UID++,sol:{x:x0,y:y0,k:cells.map(c=>c.join(':')).sort().join(',')},shaped:parts.length>1,cells,parts:rel,w:x1-x0,h:y1-y0,area:cells.length,col:pick(FABRICS,rng),seed:Math.floor(rng()*1000),state:'house',decoy:false};
  p.a=Math.min(p.w,p.h); p.b=Math.max(p.w,p.h);
  if(p.shaped){ const gen=['sofaL','crateL','shelfL','pool','deskL','hedge','lab','kitchen']; let st=pick(theme.sh,rng); for(let i=0;i<6&&(used['st_'+st]||0)>=1;i++) st=rng()<0.5?pick(theme.sh,rng):pick(gen,rng); used['st_'+st]=(used['st_'+st]||0)+1; p.style=st; p.shapeType=entry.type; const nm=SHAPE_STYLES[p.style]; p.name={es:nm.es.replace('{s}',entry.type),en:nm.en.replace('{s}',entry.type),zh:(nm.zh||nm.en).replace('{s}',entry.type)}; p.anim=p.style==='train'||p.style==='deskL'||(p.style==='pool'&&theme.id==='spa'); }
  else { const e=pickItem(p.a,p.b,theme.id,rng,used); used[e.id]=(used[e.id]||0)+1; p.id=e.id; p.name=e.n; p.beh=e.beh; p.anim=!!e.anim; p.fragile=!!e.fr; p.rare=e.r||null; }
  p.need=p.area<=4?1:p.area<=15?2:3;
  return p;
}
function makeDecoy(theme,rng,used){ const sizes=[[1,1],[1,2],[2,2],[1,3],[2,3],[2,2],[1,2]]; const [a,b]=pick(sizes,rng); const p=makePiece({parts:[{x:0,y:0,w:b,h:a}]},theme,rng,used); p.decoy=true; return p; }

/* ---------- casa multi-planta ---------- */
function crosses(x,y,w,h,walls){ for(const W of walls){ if(W.o==='v'){ if(x<W.at&&W.at<x+w&&y<W.to&&y+h>W.from) return true; } else { if(y<W.at&&W.at<y+h&&x<W.to&&x+w>W.from) return true; } } return false; }
function wallBetween(walls,x,y,nx,ny){ // ¿pared entre celdas vecinas?
  for(const W of walls){ if(W.o==='v'&&nx!==x){ const at=Math.max(x,nx); if(W.at===at&&y>=W.from&&y<W.to&&!(y>=W.g0&&y<W.g1)) return true; }
    if(W.o==='h'&&ny!==y){ const at=Math.max(y,ny); if(W.at===at&&x>=W.from&&x<W.to&&!(x>=W.g0&&x<W.g1)) return true; } } return false; }
function bsp(HW,HH,rng,maxRooms){
  let rooms=[{x0:0,y0:0,x1:HW,y1:HH}]; const walls=[]; let guard=0;
  while(rooms.length<maxRooms&&guard++<30){ rooms.sort((a,b)=>(b.x1-b.x0)*(b.y1-b.y0)-(a.x1-a.x0)*(a.y1-a.y0)); const r=rooms[0], w=r.x1-r.x0, h=r.y1-r.y0;
    const canV=w>=12, canH=h>=11; if(!canV&&!canH) break; const vert=canV&&canH?(w/h>1.2?true:rng()<0.4):canV;
    if(vert){ const at=r.x0+Math.round(w*(0.38+rng()*0.24)), g0=r.y0+1+Math.floor(rng()*(h-3)); walls.push({o:'v',at,from:r.y0,to:r.y1,g0,g1:g0+2}); rooms.splice(0,1,{x0:r.x0,y0:r.y0,x1:at,y1:r.y1},{x0:at,y0:r.y0,x1:r.x1,y1:r.y1}); }
    else { const at=r.y0+Math.round(h*(0.38+rng()*0.24)), g0=r.x0+1+Math.floor(rng()*(w-3)); walls.push({o:'h',at,from:r.x0,to:r.x1,g0,g1:g0+2}); rooms.splice(0,1,{x0:r.x0,y0:r.y0,x1:r.x1,y1:at},{x0:r.x0,y0:at,x1:r.x1,y1:r.y1}); } }
  return {rooms,walls}; }

function genHouse(lv,rng){
  const L=lv.L, HW=L.HW, HH=L.HH, theme=lv.theme;
  const kinds=L.floors===1?['g']:L.floors===2?(lv.k%2?['b','g']:['g','u']):['b','g','u'];
  const gi=kinds.indexOf('g');
  const items=[...lv.pieces,...lv.decoys];
  for(let attempt=0;attempt<60;attempt++){
    const maxRooms=Math.max(1,clamp(Math.round(HW*HH/55),2,6)-Math.floor(attempt/12));
    const floors=kinds.map((kd,fi)=>{ const {rooms,walls}=maxRooms<=1?{rooms:[{x0:0,y0:0,x1:HW,y1:HH}],walls:[]}:bsp(HW,HH,rng,maxRooms); return {kind:kd,fi,rooms,walls,stairs:[],items:[]}; });
    const dc=2+Math.floor(rng()*(HW-5));
    // escaleras
    let okSt=true;
    for(const fi of kinds.map((k,i)=>i).filter(i=>i!==gi)){ let placed=false;
      for(let t=0;t<200&&!placed;t++){ const sx=1+Math.floor(rng()*(HW-3)), sy=1+Math.floor(rng()*(HH-3));
        if(sy>=HH-4&&Math.abs(sx-dc)<4) continue; if(floors[gi].stairs.some(s=>Math.abs(s.x-sx)<4&&Math.abs(s.y-sy)<4)) continue;
        if(crosses(sx,sy,2,2,floors[gi].walls)||crosses(sx,sy,2,2,floors[fi].walls)) continue;
        floors[gi].stairs.push({x:sx,y:sy,to:fi}); floors[fi].stairs.push({x:sx,y:sy,to:gi}); placed=true; }
      if(!placed) okSt=false; }
    if(!okSt) continue;
    // reparto de muebles por planta
    const order=items.slice().sort((p,q)=>q.area-p.area); const cap=floors.map(()=>HW*HH*0.36); const used=floors.map(()=>0);
    for(const it of order){ let best=-1,bw=-1; floors.forEach((f,i)=>{ const w=(cap[i]-used[i])*(0.6+rng()*0.8)*(i===gi?1.15:1); if(w>bw){bw=w;best=i;} }); floors[best].items.push(it); used[best]+=it.area; it.f=best; }
    // colocar por planta
    let allOk=true;
    for(const F of floors){ if(!placeFloor(F,HW,HH,F.fi===gi?dc:-1,rng)){ allOk=false; break; } }
    if(!allOk) continue;
    const ix=Math.round((VW-HW*HC)/2), iy=SIDEWALK-3-HH*HC;
    for(const F of floors) F.rooms.forEach(r=>{ r.floor=F.kind==='b'?'stone':pick(rng()<0.7?theme.fl:['wood','tile','carpet','bath'],rng); });
    return {HW,HH,ix,iy,floors,gi,dc,kinds};
  }
  // último recurso: sin paredes, una planta
  const F={kind:'g',fi:0,rooms:[{x0:0,y0:0,x1:HW,y1:HH,floor:'wood'}],walls:[],stairs:[],items:items.filter(i=>!i.decoy)}; F.items.forEach(i=>i.f=0); lv.decoys.length=0;
  placeFloor(F,HW,HH,3,rng,true); return {HW,HH,ix:Math.round((VW-HW*HC)/2),iy:SIDEWALK-3-HH*HC,floors:[F],gi:0,dc:3,kinds:['g']};
}
function placeFloor(F,HW,HH,dc,rng,force){
  const reserved=new Set(), key=(x,y)=>x+','+y;
  if(dc>=0) for(const [x,y] of [[dc,HH-1],[dc+1,HH-1],[dc,HH-2],[dc+1,HH-2]]) reserved.add(key(x,y));
  for(const W of F.walls) for(let g=W.g0;g<W.g1;g++){ if(W.o==='v'){ reserved.add(key(W.at-1,g)); reserved.add(key(W.at,g)); } else { reserved.add(key(g,W.at-1)); reserved.add(key(g,W.at)); } }
  for(const s of F.stairs) for(let a=-1;a<3;a++) for(let b=-1;b<3;b++) reserved.add(key(s.x+a,s.y+b));
  const list=F.items.slice().sort((p,q)=>q.area-p.area);
  for(let attempt=0;attempt<(force?200:30);attempt++){
    const spacing=attempt<20?1:0; const occ=new Int32Array(HW*HH).fill(-1); let ok=true;
    for(const it of list){ let done=false;
      for(let t=0;t<250&&!done;t++){ const rots=Math.floor(rng()*4); for(let r=0;r<rots;r++) rotP(it);
        const w=it.w, h=it.h; if(w>HW||h>HH) continue; const x=Math.floor(rng()*(HW-w+1)), y=Math.floor(rng()*(HH-h+1));
        if(crosses(x,y,w,h,F.walls)) continue; let bad=false;
        for(const [cx,cy] of it.cells){ const X=x+cx, Y=y+cy; if(reserved.has(key(X,Y))){bad=true;break;} for(let dy=-spacing;dy<=spacing&&!bad;dy++) for(let dx=-spacing;dx<=spacing;dx++){ const xx=X+dx, yy=Y+dy; if(xx<0||yy<0||xx>=HW||yy>=HH) continue; if(occ[yy*HW+xx]>=0){bad=true;break;} } if(bad) break; }
        if(bad) continue; for(const [cx,cy] of it.cells) occ[(y+cy)*HW+x+cx]=it.uid; it.hx=x; it.hy=y; done=true; }
      if(!done){ ok=false; break; } }
    if(!ok) continue;
    // conectividad
    const seen=new Uint8Array(HW*HH), q=[];
    const entry=dc>=0?[[dc,HH-1],[dc+1,HH-1]]:F.stairs.flatMap(s=>[[s.x,s.y],[s.x+1,s.y],[s.x,s.y+1],[s.x+1,s.y+1]]);
    for(const [x,y] of entry){ seen[y*HW+x]=1; q.push([x,y]); }
    while(q.length){ const [x,y]=q.pop(); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=HW||ny>=HH||seen[ny*HW+nx]||occ[ny*HW+nx]>=0) continue; if(wallBetween(F.walls,x,y,nx,ny)) continue; seen[ny*HW+nx]=1; q.push([nx,ny]); } }
    let conn=true;
    for(const it of list){ let reach=false; for(const [cx,cy] of it.cells){ for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=it.hx+cx+dx, ny=it.hy+cy+dy; if(nx>=0&&ny>=0&&nx<HW&&ny<HH&&seen[ny*HW+nx]&&!wallBetween(F.walls,it.hx+cx,it.hy+cy,nx,ny)) reach=true; } } if(!reach){ conn=false; break; } }
    for(const s of F.stairs) if(!seen[s.y*HW+s.x]) conn=false;
    if(conn||force) return true;
  }
  return false;
}

/* ---------- fondos ---------- */
function tree(c,x,y,r,dark,mid,light){ disc(c,x+3,y+3,r,'rgba(0,0,0,0.22)'); odisc(c,x,y,r,dark); disc(c,x-1,y-1,r-2,mid); disc(c,x-Math.round(r/3),y-Math.round(r/3),Math.max(1,Math.round(r/2.6)),light); }
function palm(c,x,y,rng){ disc(c,x+3,y+3,9,'rgba(0,0,0,0.2)'); for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+rng(); for(let s=1;s<11;s++) R(c,x+Math.cos(a)*s,y+Math.sin(a)*s,2,2,s>8?'#4f8f3a':'#3f7a30'); } disc(c,x,y,2,'#7a5338'); }
function deadTree(c,x,y,rng){ for(let i=0;i<5;i++){ const a=i/5*Math.PI*2+rng(); line(c,x,y,x+Math.cos(a)*8,y+Math.sin(a)*8,'#3a2b30',2); } odisc(c,x,y,2,'#4a3a3a'); }
function paintGround(c,env,rng){
  const base={grass:'#5f9a3e',city:'#9c958c',forest:'#3f7a35',sand:'#e3c98f',garden:'#629f40',snow:'#e8eef3',spooky:'#4a3f55',farm:'#6a9c3c'}[env]||'#5f9a3e';
  R(c,0,0,VW,VH,base); const H=SIDEWALK;
  if(env==='city'){ for(let x=0;x<VW;x+=12) R(c,x,0,1,H,'#8a8379'); for(let y=0;y<H;y+=12) R(c,0,y,VW,1,'#8a8379'); for(let i=0;i<700;i++) R(c,rng()*VW,rng()*H,1,1,rng()<0.5?'#a8a196':'#918a80'); }
  else if(env==='garden'){ for(let x=0;x<VW;x+=28) R(c,x,0,14,H,'#6dab49'); for(let i=0;i<900;i++) R(c,rng()*VW,rng()*H,1,1,rng()<0.5?'#548c36':'#7dba56'); }
  else if(env==='sand'){ for(let i=0;i<1200;i++) R(c,rng()*VW,rng()*H,1,1,rng()<0.5?'#d4b67a':'#efdcac'); R(c,0,0,VW,34,'#4fa3c7'); for(let x=0;x<VW;x++){ R(c,x,34,1,Math.round(2+Math.sin(x/9)*2),'#f4f1e6'); } for(let i=0;i<70;i++) R(c,rng()*VW,rng()*30,5,1,'#7cc0dd'); }
  else if(env==='snow'){ for(let i=0;i<900;i++) R(c,rng()*VW,rng()*H,1,1,rng()<0.5?'#d0dbe5':'#ffffff'); }
  else if(env==='spooky'){ for(let i=0;i<1200;i++) R(c,rng()*VW,rng()*H,1,1,rng()<0.5?'#3d3348':'#5a4f66'); }
  else { const t1=env==='forest'?'#346a2c':'#4e8634', t2=env==='forest'?'#4f8f40':'#74b34c'; for(let i=0;i<1700;i++) R(c,rng()*VW,rng()*H,1,2,rng()<0.5?t1:t2);
    if(env!=='forest') for(let i=0;i<50;i++) R(c,rng()*VW,rng()*(H-4),1,1,['#f4e04d','#f08bb0','#ffffff'][i%3]);
    if(env==='farm'){ for(let x=0;x<VW;x+=10){ R(c,x,40,2,10,'#8a5d3b'); } R(c,0,43,VW,2,'#a8743f'); R(c,0,47,VW,1,'#a8743f'); } }
  R(c,0,H,VW,13,'#b3aa9c'); for(let x=0;x<VW;x+=12) R(c,x,H,1,12,'#9c9385'); R(c,0,H+5,VW,1,'#a49b8d'); R(c,0,ROAD-2,VW,2,'#7d7468');
  R(c,0,ROAD,VW,VH-ROAD,'#4a4652'); for(let i=0;i<800;i++) R(c,rng()*VW,ROAD+rng()*(VH-ROAD),1,1,rng()<0.5?'#55505e':'#403c48');
  for(let x=0;x<VW;x+=18) R(c,x,283,10,2,'#e8d9a8');
}
const FLOORS={
  wood(c,x,y,w,h,rng){ R(c,x,y,w,h,'#b98a5c'); for(let yy=y+3;yy<y+h;yy+=3) R(c,x,yy,w,1,'#a3764b'); for(let i=0;i<w*h/40;i++) R(c,x+rng()*w,y+Math.floor(rng()*h/3)*3+1,1,2,'#a3764b'); },
  tile(c,x,y,w,h){ R(c,x,y,w,h,'#e2d9c8'); for(let yy=0;yy<h;yy+=HC) for(let xx=0;xx<w;xx+=HC) if(((xx+yy)/HC)%2===0) R(c,x+xx,y+yy,HC,HC,'#d0c5b1'); },
  bath(c,x,y,w,h){ R(c,x,y,w,h,'#bfe0ea'); for(let yy=0;yy<h;yy+=HC) for(let xx=0;xx<w;xx+=HC) if(((xx+yy)/HC)%2===0) R(c,x+xx,y+yy,HC,HC,'#a8d0dc'); },
  checker(c,x,y,w,h){ R(c,x,y,w,h,'#ece6da'); for(let yy=0;yy<h;yy+=HC) for(let xx=0;xx<w;xx+=HC) if(((xx+yy)/HC)%2===0) R(c,x+xx,y+yy,HC,HC,'#3a3446'); },
  carpet(c,x,y,w,h,rng){ R(c,x,y,w,h,'#7f6aa0'); for(let i=0;i<w*h/6;i++) R(c,x+rng()*w,y+rng()*h,1,1,rng()<0.5?'#8d78ae':'#735f93'); },
  stone(c,x,y,w,h,rng){ R(c,x,y,w,h,'#7a7480'); for(let yy=0;yy<h;yy+=6) for(let xx=((yy/6)%2)*6;xx<w;xx+=12){ R(c,x+xx,y+yy,1,6,'#625c68'); } for(let yy=0;yy<h;yy+=6) R(c,x,y+yy,w,1,'#625c68'); for(let i=0;i<w*h/30;i++) R(c,x+rng()*w,y+rng()*h,1,1,'#8a8490'); },
  metal(c,x,y,w,h){ R(c,x,y,w,h,'#9aa0a8'); for(let yy=0;yy<h;yy+=HC) for(let xx=0;xx<w;xx+=HC){ R(c,x+xx+2,y+yy+2,1,1,'#c4c8ce'); R(c,x+xx+HC-3,y+yy+HC-3,1,1,'#c4c8ce'); } },
  rubber(c,x,y,w,h){ R(c,x,y,w,h,'#3d3a44'); for(let yy=0;yy<h;yy+=HC) for(let xx=0;xx<w;xx+=HC) if(((xx+yy)/HC)%2===0) R(c,x+xx,y+yy,HC,HC,'#46424e'); },
  straw(c,x,y,w,h,rng){ R(c,x,y,w,h,'#c9a85a'); for(let i=0;i<w*h/8;i++) R(c,x+rng()*w,y+rng()*h,2,1,rng()<0.5?'#e3c35a':'#a88a40'); },
};
function decorEnv(c,lv,rng,hx0,hy0,hx1){
  const env=lv.theme.env; const avoid=(x,y,r)=>(x+r>hx0&&x-r<hx1&&y+r>hy0)||y+r>SIDEWALK-4||y-r<26||(env==='sand'&&y-r<40);
  const n=env==='forest'?44:env==='city'?10:env==='spooky'?18:18;
  for(let i=0,t=0;i<n&&t<900;t++){ const r=env==='city'?6:6+Math.floor(rng()*6), x=Math.floor(rng()*VW), y=Math.floor(24+rng()*200); if(avoid(x,y,r+1)) continue; i++;
    if(env==='sand') palm(c,x,y,rng);
    else if(env==='city'){ box(c,x-7,y-7,14,14,'#8a5d3b'); disc(c,x,y,5,'#4f8f40'); disc(c,x-1,y-1,2,'#6db352'); }
    else if(env==='spooky'){ if(i%3) deadTree(c,x,y,rng); else { box(c,x-4,y-6,8,10,'#8d93a0'); R(c,x-3,y-5,6,1,'#b7bcc6'); R(c,x-1,y-3,2,4,'#6f7680'); } }
    else if(env==='snow'){ tree(c,x,y,r,'#2f5a3e','#3f7a55','#e8f4f8'); }
    else if(env==='garden'&&i%3===0){ box(c,x-9,y-5,18,10,'#3f7330'); R(c,x-8,y-4,16,1,'#5f9e3e'); }
    else tree(c,x,y,r,env==='forest'?'#24522a':'#2f6b2c',env==='forest'?'#2f6a33':'#3f8a3a',env==='forest'?'#4b8f45':'#63b04f'); }
  if(env==='snow'){ const sx=hx1+30<VW-20?hx1+30:hx0-30, sy=150; odisc(c,sx,sy+8,7,'#ffffff'); odisc(c,sx,sy,5,'#ffffff'); R(c,sx-2,sy-1,1,1,C.ol); R(c,sx+1,sy-1,1,1,C.ol); R(c,sx,sy+1,3,1,'#ff9a4a'); }
}
function makeFloorBGs(lv,rng){
  const h=lv.house, ext=document.createElement('canvas'); ext.width=VW; ext.height=VH; const ec=ext.getContext('2d');
  paintGround(ec,lv.theme.env,rng); const hx0=h.ix-16, hy0=h.iy-16, hx1=h.ix+h.HW*HC+16, doorX=h.ix+h.dc*HC; decorEnv(ec,lv,rng,hx0,hy0,hx1);
  for(let y=h.iy+h.HH*HC+3;y<SIDEWALK;y+=3) for(let k=0;k<2;k++) R(ec,doorX+3+k*12,y,8,2,'#c9c0b0');
  const W=h.HW*HC, H=h.HH*HC;
  return h.floors.map(F=>{ const cnv=document.createElement('canvas'); cnv.width=VW; cnv.height=VH; const c=cnv.getContext('2d'); c.drawImage(ext,0,0);
    if(F.kind!=='g'){ c.fillStyle=F.kind==='b'?'rgba(15,10,25,0.55)':'rgba(15,10,25,0.3)'; c.fillRect(0,0,VW,VH); }
    R(c,h.ix-4,h.iy-4,W+8,H+8,F.kind==='b'?'#3a3440':'#4a2f25'); R(c,h.ix-4,h.iy-4,W+8,1,'#7d5641');
    for(const r of F.rooms) FLOORS[r.floor](c,h.ix+r.x0*HC,h.iy+r.y0*HC,(r.x1-r.x0)*HC,(r.y1-r.y0)*HC,rng);
    c.fillStyle='rgba(40,25,30,0.15)'; for(let i=1;i<h.HW;i++) c.fillRect(h.ix+i*HC,h.iy,1,H); for(let j=1;j<h.HH;j++) c.fillRect(h.ix,h.iy+j*HC,W,1);
    for(const w of F.walls){ for(const [a,b] of [[w.from,w.g0],[w.g1,w.to]]){ if(b<=a) continue;
      if(w.o==='v'){ R(c,h.ix+w.at*HC-1,h.iy+a*HC,3,(b-a)*HC,'#5b3b2e'); R(c,h.ix+w.at*HC-1,h.iy+a*HC,1,(b-a)*HC,'#7d5641'); }
      else { R(c,h.ix+a*HC,h.iy+w.at*HC-1,(b-a)*HC,2,'#7d5641'); R(c,h.ix+a*HC,h.iy+w.at*HC+1,(b-a)*HC,1,'#3a241c'); } } }
    for(const s of F.stairs){ const sx=h.ix+s.x*HC, sy=h.iy+s.y*HC, up=h.floors[s.to].kind==='u'||(F.kind==='b'); R(c,sx,sy,2*HC,2*HC,C.ol);
      for(let i=0;i<6;i++) R(c,sx+1,sy+1+i*4,2*HC-2,3,i%2?'#a8743f':'#c08a55'); const ax=sx+HC, ay=sy+HC;
      c.fillStyle='#ffd23f'; if(up){ for(let i=0;i<4;i++) c.fillRect(ax-i,ay-4+i,2*i+1,1); c.fillRect(ax-1,ay,3,4); } else { for(let i=0;i<4;i++) c.fillRect(ax-i,ay+4-i,2*i+1,1); c.fillRect(ax-1,ay-4,3,4); } }
    if(F.kind==='g'){ R(c,doorX,h.iy+H,2*HC,4,'#8a6a4a'); R(c,doorX+2,SIDEWALK,2*HC-4,3,'#a33b3b'); }
    return cnv; });
}
function makeRoof(lv){
  const h=lv.house, cnv=document.createElement('canvas'); cnv.width=VW; cnv.height=VH; const c=cnv.getContext('2d');
  const rx=h.ix-7, ry=h.iy-8, rw=h.HW*HC+14, rh=SIDEWALK+1-ry, col=lv.theme.roof;
  R(c,rx+3,ry+4,rw,rh,'rgba(0,0,0,0.25)'); R(c,rx,ry,rw,rh,C.ol); R(c,rx+1,ry+1,rw-2,Math.floor(rh/2),shade(col,0.1)); R(c,rx+1,ry+Math.floor(rh/2),rw-2,Math.ceil(rh/2)-1,shade(col,-0.1));
  for(let y=ry+4,k=0;y<ry+rh-2;y+=4,k++){ R(c,rx+1,y,rw-2,1,shade(col,-0.3)); for(let x=rx+1+(k%2)*3;x<rx+rw-2;x+=6) R(c,x,y-3,1,3,shade(col,-0.22)); }
  const mid=ry+Math.floor(rh/2); R(c,rx+4,mid-2,rw-8,4,shade(col,-0.4)); R(c,rx+4,mid-2,rw-8,1,shade(col,0.25)); R(c,rx,ry+rh-3,rw,3,shade(col,-0.45));
  const chx=rx+Math.round(rw*0.72), chy=ry+Math.round(rh*0.16); box(c,chx,chy,11,11,'#9a5a44'); R(c,chx+1,chy+1,9,1,'#b87358'); R(c,chx+3,chy+3,5,5,'#2d2226');
  const n=h.floors.length; for(let i=0;i<n+1;i++){ const wx=rx+Math.round(rw*(0.15+i*0.18)); box(c,wx,mid+7,10,8,C.glass); R(c,wx+1,mid+8,3,1,C.glassL); }
  return cnv;
}

/* ---------- construcción del nivel ---------- */
function buildLevel(li,k,seed){
  const L=LEVELS[li], theme=THEMES[houseTheme(li,k)], rng=mulberry32(seed), used={};
  const pieces=[], perBay=L.bays.length;
  L.bays.forEach(([W,H],bi)=>{ const nm=Math.round(L.L/perBay); const rects=genPartition(W,H,L,rng,L.P[0]+nm,L.P[1]+nm); const pool=mergeShapes(rects,nm,L,rng); for(const e of pool){ const pc=makePiece(e,theme,rng,used); pc.sol.bay=bi; pieces.push(pc); } });
  if(L.slack){ const cands=pieces.filter(p=>!p.shaped&&p.area<=L.slack); if(cands.length){ const r=pick(cands,rng); pieces.splice(pieces.indexOf(r),1); } }
  { const nFr=[1,1,2,2,2,3,3,3][li]; const FR=CAT.filter(e=>e.fr&&e.th==='*'); let made=pieces.filter(p=>p.fragile).length;
    for(const p of shuffle(pieces.filter(p=>!p.shaped&&!p.fragile),rng)){ if(made>=nFr) break; const opts=FR.filter(e=>p.a>=e.s[0]&&p.a<=e.s[1]&&p.b>=e.s[2]&&p.b<=e.s[3]); if(!opts.length) continue; const e=pick(opts,rng); p.id=e.id; p.name=e.n; p.beh=null; p.anim=false; p.fragile=true; p.rare=e.r||null; made++; } }
  const decoys=[]; for(let i=0;i<L.decoys;i++) decoys.push(makeDecoy(theme,rng,used));
  const lv={li,k,L,theme,seed,pieces,decoys,name:null};
  lv.house=genHouse(lv,rng);
  lv.decoys=lv.decoys.filter(d=>d.hx!=null);
  lv.floorBG=makeFloorBGs(lv,rng); lv.roof=makeRoof(lv);
  lv.cells=L.cells; lv.area=pieces.reduce((s,p)=>s+p.area,0);
  buildNav(lv);
  return lv;
}

/* ---------- navegación ---------- */
function buildNav(lv){
  const h=lv.house; h.occ=h.floors.map(()=>new Int32Array(h.HW*h.HH).fill(-1)); h.masks=h.floors.map(()=>new Uint8Array(VW*VH));
  for(const it of [...lv.pieces,...lv.decoys]) if(it.hx!=null) for(const [cx,cy] of it.cells) h.occ[it.f][(it.hy+cy)*h.HW+it.hx+cx]=it.uid;
  h.floors.forEach((F,fi)=>rebuildMask(lv,fi));
}
function freeItemCells(lv,it){ const h=lv.house; for(const [cx,cy] of it.cells){ const i=(it.hy+cy)*h.HW+it.hx+cx; if(h.occ[it.f][i]===it.uid) h.occ[it.f][i]=-1; } rebuildMask(lv,it.f); }
function rebuildMask(lv,fi){
  const h=lv.house, F=h.floors[fi], m=h.masks[fi]; m.fill(0); const W=h.HW*HC, H=h.HH*HC;
  const fill=(x,y,w,hh)=>{ x=Math.round(x); y=Math.round(y); for(let yy=Math.max(0,y);yy<Math.min(VH,y+hh);yy++) m.fill(1,yy*VW+Math.max(0,x),yy*VW+Math.min(VW,x+w)); };
  if(F.kind!=='g'){ fill(0,0,VW,h.iy); fill(0,h.iy+H,VW,VH-(h.iy+H)); fill(0,0,h.ix,VH); fill(h.ix+W,0,VW-(h.ix+W),VH); }
  else { fill(0,0,VW,22); fill(0,VH-4,VW,4); fill(0,0,4,VH); fill(VW-4,0,4,VH);
    fill(h.ix-4,h.iy-4,W+8,4); fill(h.ix-4,h.iy-4,4,H+8); fill(h.ix+W,h.iy-4,4,H+8); fill(h.ix-4,h.iy+H,h.dc*HC+4,4); fill(h.ix+(h.dc+2)*HC,h.iy+H,W-(h.dc+2)*HC+4,4);
    if(lv.truckRect){ const T=lv.truckRect; fill(T.x,T.y,T.w,T.h); } }
  for(const w of F.walls) for(const [a,b] of [[w.from,w.g0],[w.g1,w.to]]){ if(b<=a) continue; if(w.o==='v') fill(h.ix+w.at*HC-2,h.iy+a*HC,4,(b-a)*HC); else fill(h.ix+a*HC,h.iy+w.at*HC-2,(b-a)*HC,4); }
  const occ=h.occ[fi]; for(let y=0;y<h.HH;y++) for(let x=0;x<h.HW;x++) if(occ[y*h.HW+x]>=0) fill(h.ix+x*HC,h.iy+y*HC,HC,HC);
}
function blockedAt(lv,fi,x,y){ const m=lv.house.masks[fi]; x=Math.round(x); y=Math.round(y); if(x<0||y<0||x>=VW||y>=VH) return true; return m[y*VW+x]===1; }
function feetBlocked(lv,fi,x,y){ return blockedAt(lv,fi,x-3,y)||blockedAt(lv,fi,x+3,y)||blockedAt(lv,fi,x-3,y-3)||blockedAt(lv,fi,x+3,y-3)||blockedAt(lv,fi,x,y-1); }
function cellOf(lv,x,y){ const h=lv.house; const cx=Math.floor((x-h.ix)/HC), cy=Math.floor((y-3-h.iy)/HC); if(cx<0||cy<0||cx>=h.HW||cy>=h.HH) return null; return [cx,cy]; }
function stairsAt(lv,fi,cx,cy){ return lv.house.floors[fi].stairs.find(s=>cx>=s.x&&cx<s.x+2&&cy>=s.y&&cy<s.y+2)||null; }
const nodeKey=(f,x,y)=>f*10000+y*100+x, OUT=-1;
function nodePt(lv,k){ const h=lv.house; if(k===OUT) return {f:h.gi,x:h.ix+(h.dc+1)*HC,y:h.iy+h.HH*HC+10}; const f=Math.floor(k/10000), r=k%10000, y=Math.floor(r/100), x=r%100; return {f,x:h.ix+x*HC+HC/2,y:h.iy+y*HC+HC/2+3}; }
function neighbors(lv,k,goalSet){ const h=lv.house, out=[];
  if(k===OUT){ for(const x of [h.dc,h.dc+1]) out.push(nodeKey(h.gi,x,h.HH-1)); return out; }
  const f=Math.floor(k/10000), r=k%10000, y=Math.floor(r/100), x=r%100, F=h.floors[f], occ=h.occ[f];
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=h.HW||ny>=h.HH) continue; const nk=nodeKey(f,nx,ny); if(occ[ny*h.HW+nx]>=0&&!goalSet.has(nk)) continue; if(wallBetween(F.walls,x,y,nx,ny)) continue; out.push(nk); }
  if(f===h.gi&&y===h.HH-1&&(x===h.dc||x===h.dc+1)) out.push(OUT);
  const s=stairsAt(lv,f,x,y); if(s) out.push(nodeKey(s.to,x,y));
  return out; }
function astar(lv,start,goalSet){
  if(goalSet.has(start)) return [start];
  const h=lv.house, hx=k=>{ const p=nodePt(lv,k); let best=1e9; for(const g of goalSet){ const q=nodePt(lv,g); const d=Math.abs(p.x-q.x)/HC+Math.abs(p.y-q.y)/HC+Math.abs(p.f-q.f)*6; if(d<best) best=d; } return best; };
  const gs=new Map([[start,0]]), came=new Map(), open=[[hx(start),start]], closed=new Set(); let iter=0;
  while(open.length&&iter++<6000){ let bi=0; for(let i=1;i<open.length;i++) if(open[i][0]<open[bi][0]) bi=i; const [,cur]=open.splice(bi,1)[0]; if(closed.has(cur)) continue; closed.add(cur);
    if(goalSet.has(cur)){ const path=[cur]; let c=cur; while(came.has(c)){ c=came.get(c); path.unshift(c); } return path; }
    for(const nb of neighbors(lv,cur,goalSet)){ const ng=gs.get(cur)+1; if(ng<(gs.has(nb)?gs.get(nb):1e9)){ gs.set(nb,ng); came.set(nb,cur); open.push([ng+hx(nb),nb]); } } }
  return null; }
function posNode(lv,m){ const h=lv.house; const c=cellOf(lv,m.x,m.y); if(!c) return OUT; if(m.f===h.gi&&m.y>h.iy+h.HH*HC) return OUT; return nodeKey(m.f,c[0],c[1]); }
/* camino de puntos {f,x,y} desde la posición del mozo hasta un conjunto de nodos objetivo */
function pathTo(lv,m,goalSet,extra){ let start=posNode(lv,m); const occ=lv.house.occ; if(start!==OUT){ const f=Math.floor(start/10000), r=start%10000; if(occ[f][Math.floor(r/100)*lv.house.HW+r%100]>=0){ /* atrapado sobre un mueble: busca vecino */ goalSet=new Set(goalSet); } }
  const nodes=astar(lv,start,goalSet); if(!nodes) return null; const pts=[];
  if(start===OUT&&lv.curb&&lv.truckRect&&m.y>ROAD-2){ const dp=nodePt(lv,OUT); if(segHitsRect(m.x,m.y,dp.x,dp.y,lv.truckRect,4)) pts.push({...lv.curb}); }
  if(start===OUT&&nodes.length>1){ pts.push(nodePt(lv,OUT)); }
  for(let i=1;i<nodes.length;i++){ const p=nodePt(lv,nodes[i]); const prev=pts[pts.length-1]; if(prev&&prev.f===p.f&&pts.length>=2){ const pp=pts[pts.length-2]; if(pp.f===p.f&&((pp.x===prev.x&&prev.x===p.x)||(pp.y===prev.y&&prev.y===p.y))){ pts[pts.length-1]=p; continue; } } pts.push(p); }
  if(extra) pts.push(...extra); return pts; }
function slotsAround(lv,it){ const h=lv.house, s=new Set(); for(const [cx,cy] of it.cells) for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=it.hx+cx+dx, ny=it.hy+cy+dy; if(nx<0||ny<0||nx>=h.HW||ny>=h.HH) continue; if(h.occ[it.f][ny*h.HW+nx]>=0) continue; if(wallBetween(h.floors[it.f].walls,it.hx+cx,it.hy+cy,nx,ny)) continue; s.add(nodeKey(it.f,nx,ny)); } return s; }
function segHitsRect(x0,y0,x1,y1,r,pad=0){ const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/2)+1; for(let i=0;i<=n;i++){ const x=x0+(x1-x0)*i/n, y=y0+(y1-y0)*i/n; if(x>=r.x-pad&&x<=r.x+r.w+pad&&y>=r.y-pad&&y<=r.y+r.h+pad) return true; } return false; }
