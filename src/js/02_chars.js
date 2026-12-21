/* =====================================================================
   PERSONAJES chibi procedurales (20x30, pies en y=29)
   ===================================================================== */
const SKINS=['#ffe0c4','#f2c29b','#dba27a','#b97d55','#8c5836','#5e3a24'];
const HAIRC=['#2b2230','#5a3825','#a0522d','#e2b04a','#e8743b','#ece6da','#f08bb0','#57a7d9','#7ccf5b'];
const OUTFITS=['#3d6fb6','#c0504a','#3f9a95','#e0a23a','#8b5fa8','#5f8f3e','#e06a9a','#4a4652'];
const HAIRS=[{id:'corto',es:'Corto',en:'Short'},{id:'rizado',es:'Rizado',en:'Curly'},{id:'coleta',es:'Coleta',en:'Ponytail'},{id:'mono',es:'Moño',en:'Bun'},
  {id:'pinchos',es:'Pinchos',en:'Spiky'},{id:'largo',es:'Largo',en:'Long'},{id:'rapado',es:'Rapado',en:'Buzz cut'},{id:'coletas',es:'Coletas',en:'Bunches'}];
const ACCS=[{id:'none',es:'Ninguno',en:'None'},{id:'gorra',es:'Gorra',en:'Cap'},{id:'casco',es:'Casco',en:'Hard hat'},{id:'gafas',es:'Gafas',en:'Glasses'},
  {id:'auris',es:'Auriculares',en:'Headphones'},{id:'gorro',es:'Gorro',en:'Beanie'},{id:'bandana',es:'Bandana',en:'Bandana'},{id:'flor',es:'Flor',en:'Flower'}];
function randomLook(rng=Math.random){ return {skin:Math.floor(rng()*SKINS.length),hair:Math.floor(rng()*HAIRS.length),hairC:Math.floor(rng()*HAIRC.length),outfit:Math.floor(rng()*OUTFITS.length),acc:Math.floor(rng()*ACCS.length)}; }
const lookKey=L=>`${L.skin}.${L.hair}.${L.hairC}.${L.outfit}.${L.acc}`;
const chibiCache=new Map();
function chibiCanvas(L,dir,frame,pose,blink){
  const k=lookKey(L)+dir+frame+pose+(blink?1:0); let cnv=chibiCache.get(k); if(cnv) return cnv;
  cnv=document.createElement('canvas'); cnv.width=20; cnv.height=30; paintChibi(cnv.getContext('2d'),L,dir,frame,pose,blink); chibiCache.set(k,cnv); return cnv; }

function capHair(c,hy,col){ c.save(); c.beginPath(); c.rect(0,0,20,hy-1); c.clip(); odisc(c,10,hy,7,col); c.restore();
  R(c,4,hy-1,12,1,shade(col,-0.35)); for(let x=4;x<=14;x+=3) R(c,x,hy-1,2,1,col); R(c,6,hy-5,4,1,shade(col,0.35)); }
function domeClip(c,hy,col,r=7){ c.save(); c.beginPath(); c.rect(0,0,20,hy-1); c.clip(); odisc(c,10,hy,r,col); c.restore(); }

function paintChibi(c,L,dir,frame,pose,blink){
  const skin=SKINS[L.skin], hair=HAIRC[L.hairC], out=OUTFITS[L.outfit], outD=shade(out,-0.3), outL=shade(out,0.22), shoe='#3a2a2a', E='#1b1420';
  const walk=pose==='walk'||pose==='carry';
  const bob=(walk&&(frame===1||frame===3))?1:0, hy=12+bob, by=18+bob;
  const style=HAIRS[L.hair].id, acc=ACCS[L.acc].id;
  const lu=walk&&frame===1?1:0, ru=walk&&frame===3?1:0;
  const armsUp=pose==='carry'||(pose==='cheer'), cheerL=pose==='cheer'&&frame%2===0, cheerR=pose==='cheer'&&frame%2===1;
  // ---- back hair (behind everything)
  if(dir!=='b'){
    if(style==='largo') box(c,dir==='s'?3:3,hy-2,dir==='s'?10:14,14,hair);
    if(style==='rizado') odisc(c,10,hy-2,9,hair);
    if(style==='coletas'){ odisc(c,3,hy-2,3,hair); if(dir==='f') odisc(c,17,hy-2,3,hair); }
    if(style==='coleta'){ if(dir==='f'){ odisc(c,17,hy-4,3,hair); box(c,16,hy-2,3,7,hair); } else { odisc(c,3,hy-3,3,hair); box(c,2,hy-1,3,7,hair); } }
    if(style==='mono') odisc(c,10,hy-8,3,hair);
  } else {
    if(style==='rizado') odisc(c,10,hy-2,9,hair);
    if(style==='mono') odisc(c,10,hy-8,3,hair);
    if(style==='coletas'){ odisc(c,3,hy-2,3,hair); odisc(c,17,hy-2,3,hair); }
  }
  // ---- legs
  if(dir!=='s'){ box(c,6,23-lu,4,4,outD); box(c,10,23-ru,4,4,outD); box(c,5,26-lu,5,3,shoe); box(c,10,26-ru,5,3,shoe); }
  else { const off=walk?(frame===1?2:frame===3?-2:0):0; box(c,8-off,23,4,4,shade(outD,-0.15)); box(c,8-off,26,5,3,shoe); box(c,8+off,23,4,4,outD); box(c,8+off,26,5,3,shoe); }
  // ---- arms behind (raised)
  const armUp=(x)=>{ box(c,x,hy-2,3,9,out); box(c,x,hy-5,3,3,skin); };
  if(dir!=='s'){ if(pose==='carry'||cheerL) armUp(2); if(pose==='carry'||cheerR) armUp(15); }
  else if(armsUp){ box(c,8,hy-3,3,9,out); box(c,8,hy-6,3,3,skin); }
  // ---- torso
  if(dir!=='s'){ box(c,5,by,10,7,out); R(c,6,by+1,8,1,outL);
    if(dir==='f'){ R(c,7,by+1,1,3,outD); R(c,12,by+1,1,3,outD); R(c,8,by+3,4,2,outD); R(c,9,by,2,1,skin); } else R(c,6,by+4,8,1,outD); }
  else { box(c,6,by,8,7,out); R(c,7,by+1,6,1,outL); R(c,7,by+4,6,1,outD); }
  // ---- arms down
  const sw=walk?(frame===1?1:frame===3?-1:0):0;
  if(dir!=='s'){
    if(!(pose==='carry'||cheerL)){ box(c,3,by+1+sw,3,4,out); box(c,3,by+4+sw,3,3,skin); }
    if(!(pose==='carry'||cheerR||pose==='wipe')){ box(c,14,by+1-sw,3,4,out); box(c,14,by+4-sw,3,3,skin); }
  } else if(!armsUp){ box(c,9+sw,by+1,3,4,out); box(c,9+sw,by+4,3,3,skin); }
  // ---- head
  odisc(c,10,hy,7,skin);
  if(dir==='f'){
    if(style!=='rapado') capHair(c,hy,hair); else { c.save(); c.beginPath(); c.rect(0,0,20,hy-2); c.clip(); disc(c,10,hy,6,shade(hair,-0.05)); c.restore(); for(let x=5;x<15;x+=2) R(c,x,hy-3,1,1,skin); }
    if(style==='corto'){ R(c,3,hy-1,1,3,hair); R(c,16,hy-1,1,3,hair); }
    if(style==='largo'){ box(c,2,hy-2,3,10,hair); box(c,15,hy-2,3,10,hair); }
    if(style==='rizado'){ for(const x of [4,7,10,13,16]) R(c,x,hy-6+(x%2),2,1,shade(hair,0.3)); }
    if(style==='pinchos'){ for(const x of [4,7,10,13]){ R(c,x,hy-9,3,3,C.ol); R(c,x+1,hy-11,1,3,C.ol); R(c,x+1,hy-9,1,3,hair); R(c,x+1,hy-10,1,1,hair); } }
    // face
    if(blink&&pose!=='blow'){ R(c,6,hy+2,2,1,E); R(c,12,hy+2,2,1,E); }
    else if(pose==='carry'){ R(c,6,hy+1,2,1,E); R(c,7,hy+2,1,1,E); R(c,6,hy+3,2,1,E); R(c,12,hy+1,2,1,E); R(c,12,hy+2,1,1,E); R(c,12,hy+3,2,1,E); }
    else { R(c,6,hy+1,2,3,E); R(c,12,hy+1,2,3,E); R(c,6,hy+1,1,1,'#fff'); R(c,12,hy+1,1,1,'#fff'); }
    if(pose==='blow'){ R(c,3,hy+3,3,2,'#ec8f86'); R(c,14,hy+3,3,2,'#ec8f86'); R(c,9,hy+3,2,2,'#7a3b36'); }
    else { R(c,4,hy+4,2,1,'#ec8f86'); R(c,14,hy+4,2,1,'#ec8f86');
      if(pose==='cheer'){ R(c,8,hy+4,4,1,'#7a3b36'); R(c,9,hy+5,2,1,'#e8574b'); }
      else if(pose==='carry') R(c,8,hy+4,4,1,'#7a3b36'); else R(c,9,hy+4,2,1,'#a8574f'); }
  } else if(dir==='b'){
    if(style==='rapado') { odisc(c,10,hy,7,shade(hair,-0.05)); } else { odisc(c,10,hy,7,hair); R(c,6,hy-5,4,1,shade(hair,0.3)); }
    if(style==='largo') box(c,3,hy,14,11,hair);
    if(style==='coleta') { box(c,8,hy+2,4,8,hair); }
    if(style==='pinchos'){ for(const x of [4,7,10,13]){ R(c,x,hy-9,3,3,C.ol); R(c,x+1,hy-9,1,3,hair); } }
  } else { // side, facing right
    c.save(); c.beginPath(); c.rect(0,0,11,30); c.rect(11,0,9,hy-1); c.clip(); if(style!=='rapado') odisc(c,10,hy,7,hair); else disc(c,10,hy,6,shade(hair,-0.05)); c.restore();
    R(c,9,hy+1,2,2,shade(skin,-0.15));
    if(style==='pinchos'){ for(const x of [5,8,11]){ R(c,x,hy-9,3,3,C.ol); R(c,x+1,hy-9,1,3,hair); } }
    if(blink) R(c,13,hy+2,2,1,E); else { R(c,13,hy+1,2,3,E); R(c,13,hy+1,1,1,'#fff'); }
    R(c,13,hy+4,2,1,'#ec8f86'); R(c,16,hy+4,1,1,pose==='blow'?'#7a3b36':'#a8574f'); if(pose==='blow') R(c,17,hy+3,1,2,'#7a3b36');
  }
  // ---- accessories
  const capCol=shade(out,0.12);
  if(acc==='gorra'){ domeClip(c,hy,capCol); if(dir==='f'){ box(c,3,hy-3,14,3,shade(capCol,-0.25)); R(c,9,hy-6,2,2,'#fff'); } else if(dir==='s') box(c,10,hy-3,9,3,shade(capCol,-0.25)); else R(c,7,hy-2,6,1,shade(capCol,-0.3)); }
  if(acc==='casco'){ const y='#f2c230'; domeClip(c,hy,y); R(c,10,hy-7,1,5,shade(y,-0.25)); if(dir!=='b') box(c,dir==='s'?6:2,hy-3,dir==='s'?13:16,3,shade(y,-0.15)); else box(c,2,hy-3,16,3,shade(y,-0.15)); }
  if(acc==='gorro'){ const g='#c4504a'; domeClip(c,hy-1,g); box(c,3,hy-4,14,3,'#f3e9d2'); odisc(c,10,hy-9,2,'#fff'); }
  if(acc==='bandana'){ const b='#e8574b'; box(c,3,hy-4,14,3,b); R(c,6,hy-3,1,1,'#fff'); R(c,10,hy-3,1,1,'#fff'); R(c,14,hy-3,1,1,'#fff'); if(dir!=='s') box(c,dir==='b'?8:16,hy-3,3,3,b); else box(c,3,hy-3,3,4,b); }
  if(acc==='auris'){ const d='#3a3440', cu='#57a7d9'; R(c,4,hy-7,12,1,d); R(c,3,hy-6,1,3,d); R(c,16,hy-6,1,3,d); if(dir==='s') box(c,7,hy-2,4,6,cu); else { box(c,1,hy-2,4,6,cu); box(c,15,hy-2,4,6,cu); } }
  if(acc==='flor'){ const fx=dir==='s'?7:15, fy=hy-6; R(c,fx-1,fy,3,1,C.pink); R(c,fx,fy-1,1,3,C.pink); R(c,fx,fy,1,1,C.yellow); }
  if(acc==='gafas'&&dir!=='b'){ const d='#2d2733'; if(dir==='f'){ for(const x0 of [5,11]){ R(c,x0,hy,4,1,d); R(c,x0,hy+4,4,1,d); R(c,x0,hy,1,5,d); R(c,x0+3,hy,1,5,d); } R(c,9,hy+1,2,1,d); }
    else { R(c,12,hy,4,1,d); R(c,12,hy+4,4,1,d); R(c,12,hy,1,5,d); R(c,15,hy,1,5,d); R(c,9,hy+1,3,1,d); } }
  // wipe: hand on forehead (front)
  if(pose==='wipe'&&dir!=='s'){ box(c,13,hy+1,3,6,out); box(c,11,hy-2,4,3,skin); }
}
function drawChibi(c,L,x,y,dir,frame,pose,flip,blink){
  x=Math.round(x); y=Math.round(y);
  ell(c,x,y,6,2,'rgba(0,0,0,0.25)');
  const cnv=chibiCanvas(L,dir,frame,pose,blink);
  if(flip){ c.save(); c.translate(x,0); c.scale(-1,1); c.drawImage(cnv,-10,y-29); c.restore(); } else c.drawImage(cnv,x-10,y-29);
}
function drawChibiBig(c,L,sc,pose='idle',frame=0,dir='f'){ const cnv=chibiCanvas(L,dir,frame,pose,false); c.imageSmoothingEnabled=false; c.clearRect(0,0,c.canvas.width,c.canvas.height); c.drawImage(cnv,0,0,20*sc,30*sc); }
