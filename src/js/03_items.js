/* =====================================================================
   MUEBLES Y COSAS LOCAS — sprites (orientación canónica W>=H)
   firma: (c, x, y, W, H, it, ca, cb)  ca = casillas a lo largo de W, cb = a lo largo de H
   ===================================================================== */
const NOW=()=>performance.now()/1000;
function line(c,x0,y0,x1,y1,col,th=1){ const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1; for(let i=0;i<=n;i++) R(c,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,th,th,col); }
const hash=(a,b)=>{ let h=(a*374761393+b*668265263)^0x5bd1e995; h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; };
const cx_=(x,W)=>x+Math.floor(W/2), cy_=(y,H)=>y+Math.floor(H/2), mn=(W,H)=>Math.min(W,H);

const SPR={
  // ---------- genéricos ----------
  caja(c,x,y,W,H){ sbox(c,x,y,W,H,C.card,C.cardL,C.cardD); const tw=Math.max(2,Math.round(mn(W,H)/5)); R(c,x+Math.round(W/2-tw/2),y+1,tw,H-2,C.tape); R(c,x+1,y+Math.round(H/2),W-2,1,C.cardD); },
  cajas(c,x,y,W,H,it,ca,cb){ const cw=W/ca, ch=H/cb; for(let i=0;i<ca;i++) for(let j=0;j<cb;j++){ const bx=Math.round(x+i*cw), by=Math.round(y+j*ch); SPR.caja(c,bx,by,Math.round(x+(i+1)*cw)-bx,Math.round(y+(j+1)*ch)-by); if(hash(i+it.seed,j)<0.25) R(c,bx+2,by+2,3,2,'#c4504a'); } },
  contenedor(c,x,y,W,H){ sbox(c,x,y,W,H,'#c08a55','#d9a46c','#8a5d36'); for(let yy=y+4;yy<y+H-2;yy+=4) R(c,x+1,yy,W-2,1,'#9a6a40'); line(c,x+2,y+2,x+W-3,y+H-3,'#7a5030',2); line(c,x+2,y+H-4,x+W-3,y+1,'#7a5030',2);
    R(c,x+1,y+1,3,H-2,'#8a5d36'); R(c,x+W-4,y+1,3,H-2,'#8a5d36'); const sx=x+Math.round(W*0.62), sy=y+Math.round(H*0.2); R(c,sx,sy,7,1,'#c4504a'); R(c,sx+3,sy-2,1,5,'#c4504a'); },
  planta(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,C.pot); disc(c,cx,cy,r-2,'#5b3a2a');
    const o=Math.max(1,Math.floor(r*0.42)), lr=Math.max(1,Math.floor(r*0.48)); [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].forEach(([dx,dy],i)=>disc(c,cx+dx*o,cy+dy*o,lr,i===4?C.greenL:C.green)); R(c,cx-1,cy-1,1,1,'#c8f08a'); },
  lampara(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,'#f1dfa8'); disc(c,cx,cy,Math.max(1,r-3),'#d8c27f'); R(c,cx-1,cy-1,2,2,C.yellow); },
  taburete(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,C.wood); disc(c,cx-1,cy-1,Math.max(1,r-3),C.woodL); },
  mesita(c,x,y,W,H,it){ sbox(c,x,y,W,H,C.wood,C.woodL,C.woodD); R(c,x+Math.round(W*0.55),y+Math.round(H*0.25),Math.max(2,Math.round(W*0.3)),Math.max(2,Math.round(H*0.5)),it.col); disc(c,x+Math.round(W*0.27),y+Math.round(H/2),Math.max(1,Math.round(H*0.22)),'#f1dfa8'); },
  nevera(c,x,y,W,H){ sbox(c,x,y,W,H,C.white,'#ffffff',C.whiteD); R(c,x+Math.round(W*0.38),y+1,1,H-2,C.whiteD); R(c,x+W-4,y+3,1,H-6,C.metalD); R(c,x+3,y+3,1,H-6,C.metalD); for(let i=x+5;i<x+Math.round(W*0.36);i+=2) R(c,i,y+2,1,2,C.whiteD); },
  neveragig(c,x,y,W,H){ sbox(c,x,y,W,H,'#dfe3e8','#ffffff','#a9b0ba'); R(c,x+Math.round(W/2),y+1,1,H-2,'#a9b0ba'); R(c,x+Math.round(W/2)-3,y+3,1,H-6,C.metalD); R(c,x+Math.round(W/2)+3,y+3,1,H-6,C.metalD);
    for(let i=0;i<5;i++) R(c,x+3+hash(i,2)*(W/2-8),y+3+hash(i,5)*(H-8),3,3,RAINBOW[i]); R(c,x+W-8,y+H-6,4,2,'#57a7d9'); },
  estanteria(c,x,y,W,H,it){ box(c,x,y,W,H,C.woodD); let bx=x+2,i=0; while(bx<x+W-2){ const bw=Math.min(1+((it.seed+i*7)%3),x+W-2-bx); const off=(i*5+it.seed)%2; R(c,bx,y+2+off,bw,H-4-off,BOOKS[(it.seed+i)%BOOKS.length]); bx+=bw+(i%5===4?1:0); i++; } },
  pociones(c,x,y,W,H){ box(c,x,y,W,H,'#4a3a5a'); for(let bx=x+2,i=0;bx<x+W-4;bx+=4,i++){ const col=RAINBOW[(i*3)%7]; R(c,bx,y+3,3,H-6,C.ol); R(c,bx+1,y+4,1,H-8,col); R(c,bx+1,y+2,1,1,C.glassL); } },
  banco(c,x,y,W,H){ sbox(c,x,y,W,H,C.wood,C.woodL,C.woodD); R(c,x+1,y+Math.round(H/3),W-2,1,C.woodD); R(c,x+1,y+Math.round(2*H/3),W-2,1,C.woodD); },
  alfombra(c,x,y,W,H,it){ box(c,x,y,W,H,it.col); for(let i=x+3;i<x+W-3;i+=4) R(c,i,y+1,2,H-2,shade(it.col,0.25)); R(c,x+1,y+1,W-2,1,shade(it.col,0.4)); R(c,x+1,y+H-2,W-2,1,shade(it.col,-0.3)); oell(c,x+3,cy_(y,H),2,Math.floor(H/2)-1,shade(it.col,-0.15)); },
  alfombraroja(c,x,y,W,H){ box(c,x,y,W,H,'#b03a3a'); R(c,x+1,y+1,W-2,1,C.gold); R(c,x+1,y+H-2,W-2,1,C.gold); for(let i=x+4;i<x+W-3;i+=6) R(c,i,cy_(y,H)-1,2,2,C.gold); },
  tv(c,x,y,W,H){ sbox(c,x,y,W,H,'#8a5d3b','#a8774f','#5e3c25'); R(c,x+Math.round(W*0.15),y+Math.round(H*0.3),Math.round(W*0.7),Math.max(2,Math.round(H*0.28)),C.black); R(c,x+Math.round(W*0.15)+1,y+Math.round(H*0.3),Math.round(W*0.25),1,C.glassL); },
  sillon(c,x,y,W,H,it){ const col=it.col, d=shade(col,-0.3), l=shade(col,0.22); box(c,x,y,W,H,d); const a=Math.max(2,Math.round(W*0.2)), b=Math.max(2,Math.round(H*0.3));
    R(c,x+a,y+b,W-2*a,H-b-1,col); R(c,x+a,y+b,W-2*a,1,l); R(c,x+a-1,y+b,1,H-b-1,C.ol); R(c,x+W-a,y+b,1,H-b-1,C.ol); R(c,x+a,y+b-1,W-2*a,1,C.ol); },
  mecedora(c,x,y,W,H){ R(c,x,y+1,1,H-2,C.woodD); R(c,x+W-1,y+1,1,H-2,C.woodD); SPR.sillon(c,x+2,y,W-4,H,{col:'#b07a4a'}); },
  sofa(c,x,y,W,H,it){ const col=it.col, d=shade(col,-0.3), l=shade(col,0.22); box(c,x,y,W,H,d); const a=Math.max(2,Math.round(H*0.3)), b=Math.max(2,Math.round(H*0.32));
    R(c,x+a,y+b,W-2*a,H-b-1,col); R(c,x+a,y+b-1,W-2*a,1,C.ol); R(c,x+a-1,y+b,1,H-b-1,C.ol); R(c,x+W-a,y+b,1,H-b-1,C.ol);
    const n=Math.max(2,Math.round((W-2*a)/(H*0.9))); for(let i=1;i<n;i++) R(c,x+a+Math.round((W-2*a)*i/n),y+b,1,H-b-1,d); for(let i=0;i<n;i++) R(c,x+a+Math.round((W-2*a)*i/n)+1,y+b,Math.round((W-2*a)/n)-2,1,l); },
  lavadora(c,x,y,W,H){ sbox(c,x,y,W,H,C.white,'#ffffff',C.whiteD); R(c,x+1,y+1,W-2,Math.max(2,Math.round(H*0.22)),C.metal); R(c,x+W-5,y+2,2,1,C.yellow); const r=Math.max(2,Math.floor(Math.min(W,H*0.75)/2)-1), cx=cx_(x,W), cy=y+Math.round(H*0.6); odisc(c,cx,cy,r,C.metal); disc(c,cx,cy,Math.max(1,r-2),C.glass); R(c,cx-1,cy-1,1,1,C.glassL); },
  mesaredonda(c,x,y,W,H,it){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,C.wood); disc(c,cx-1,cy-1,Math.max(1,r-3),C.woodL); const pr=Math.round(r*0.55); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) disc(c,cx+dx*pr,cy+dy*pr,1,'#ffffff'); R(c,cx-1,cy-1,2,2,it.col); },
  mesa(c,x,y,W,H,it){ sbox(c,x,y,W,H,C.wood,C.woodL,C.woodD); for(let i=3;i<H-3;i+=3) R(c,x+2+((i*7)%5),y+i,Math.round(W*0.4),1,'#9a6840'); R(c,cx_(x,W)-2,cy_(y,H)-2,4,4,C.ol); R(c,cx_(x,W)-1,cy_(y,H)-1,2,2,it.col); for(const [fx,fy] of [[0.2,0.25],[0.8,0.25],[0.2,0.75],[0.8,0.75]]) R(c,x+Math.round(W*fx)-1,y+Math.round(H*fy)-1,3,3,'#ffffff'); },
  escritorio(c,x,y,W,H,it){ sbox(c,x,y,W,H,'#c89a6a','#e0b688','#8f6a43'); R(c,x+Math.round(W*0.33),y+2,Math.round(W*0.34),Math.max(2,Math.round(H*0.2)),C.black); R(c,x+Math.round(W*0.35),y+Math.round(H*0.5),Math.round(W*0.3),Math.max(1,Math.round(H*0.15)),C.metal); R(c,x+3,y+Math.round(H*0.35),Math.round(W*0.18),Math.round(H*0.4),'#ffffff'); R(c,x+W-6,y+Math.round(H*0.5),3,3,it.col); },
  banera(c,x,y,W,H){ sbox(c,x,y,W,H,C.white,'#ffffff',C.whiteD); R(c,x+2,y+2,W-4,H-4,C.whiteD); R(c,x+3,y+3,W-6,H-6,C.water); R(c,x+4,y+4,Math.round(W*0.3),1,C.waterL); R(c,x+W-3,cy_(y,H)-1,2,2,C.metalD); R(c,x+Math.round(W*0.6),y+Math.round(H*0.4),3,2,C.yellow); },
  cama(c,x,y,W,H,it){ box(c,x,y,W,H,C.woodD); R(c,x+3,y+1,W-4,H-2,C.white); const pw=Math.max(3,Math.round(W*0.16)); box(c,x+4,y+2,pw,H-4,'#fbf7ee'); const bx=x+Math.round(W*0.38);
    R(c,bx,y+1,x+W-1-bx,H-2,it.col); R(c,bx,y+1,2,H-2,shade(it.col,0.3)); for(let i=bx+4;i<x+W-2;i+=4) R(c,i,y+1,1,H-2,shade(it.col,-0.15)); },
  camagrande(c,x,y,W,H,it){ box(c,x,y,W,H,C.woodD); R(c,x+3,y+1,W-4,H-2,C.white); const pw=Math.max(3,Math.round(W*0.14)), ph=Math.floor((H-5)/2); box(c,x+4,y+2,pw,ph,'#fbf7ee'); box(c,x+4,y+3+ph,pw,ph,'#fbf7ee'); const bx=x+Math.round(W*0.36);
    R(c,bx,y+1,x+W-1-bx,H-2,it.col); R(c,bx,y+1,2,H-2,shade(it.col,0.3)); for(let yy=y+4;yy<y+H-2;yy+=4) R(c,bx+2,yy,x+W-3-bx,1,shade(it.col,-0.15)); },
  camadosel(c,x,y,W,H,it){ SPR.camagrande(c,x,y,W,H,it); c.fillStyle='rgba(240,139,176,0.35)'; c.fillRect(x+1,y+1,W-2,H-2); for(let i=x+4;i<x+W-2;i+=6) R(c,i,y+1,1,H-2,'rgba(255,255,255,0.4)'); for(const [px,py] of [[x+2,y+2],[x+W-3,y+2],[x+2,y+H-3],[x+W-3,y+H-3]]) odisc(c,px,py,2,C.gold); },
  armario(c,x,y,W,H){ sbox(c,x,y,W,H,C.wood,C.woodL,C.woodD); R(c,x+2,y+2,W-4,1,C.woodL); R(c,cx_(x,W),y+1,1,H-2,C.woodD); R(c,cx_(x,W)-2,cy_(y,H)-1,1,3,C.metal); R(c,cx_(x,W)+2,cy_(y,H)-1,1,3,C.metal); R(c,x+3,y+H-4,W-6,1,C.woodD); },
  piano(c,x,y,W,H){ box(c,x,y,W,H,C.black); R(c,x+2,y+2,W-4,1,'#4a4352'); R(c,x+2,y+Math.round(H*0.35),W-4,1,'#3d3645'); const kh=Math.max(3,Math.round(H*0.3)), ky=y+H-kh-1; R(c,x+2,ky,W-4,kh,'#f6f1e6'); for(let i=x+3,k=0;i<x+W-3;i+=2,k++){ if(k%7!==2&&k%7!==6) R(c,i,ky,1,Math.max(2,Math.round(kh*0.6)),C.black); } },
  // ---------- abuela ----------
  reloj(c,x,y,W,H){ sbox(c,x,y,W,H,'#7a4a2a','#9a6a40','#5a3420'); const r=Math.max(2,Math.floor(mn(W,H)/2)-2); odisc(c,cx_(x,W),cy_(y,H),r,'#f6f1e6'); R(c,cx_(x,W),cy_(y,H)-r+2,1,r-1,C.ol); R(c,cx_(x,W),cy_(y,H),r-2,1,C.ol); R(c,cx_(x,W)-1,y+H-3,3,2,C.gold); },
  maquinacoser(c,x,y,W,H){ sbox(c,x,y,W,H,C.wood,C.woodL,C.woodD); box(c,x+Math.round(W*0.2),y+Math.round(H*0.25),Math.round(W*0.55),Math.round(H*0.5),'#f3efe6'); R(c,x+Math.round(W*0.2)+2,y+Math.round(H*0.25)+2,3,2,'#c4504a'); odisc(c,x+W-5,y+4,2,'#e06a9a'); odisc(c,x+W-5,y+H-5,2,'#57a7d9'); },
  rascador(c,x,y,W,H){ R(c,x+2,y+2,W-4,H-4,'#d8c3a0'); const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-2; odisc(c,cx,cy,r,'#c8ae86'); for(const [dx,dy] of [[-1,-1],[1,1]]) odisc(c,cx+dx*r*0.6,cy+dy*r*0.6,Math.max(2,r*0.35),'#b89a70');
    odisc(c,cx-1,cy,Math.max(3,Math.round(r*0.5)),'#e8943a'); R(c,cx-Math.round(r*0.4),cy-Math.round(r*0.6),2,2,'#e8943a'); R(c,cx+Math.round(r*0.2),cy-Math.round(r*0.6),2,2,'#e8943a'); R(c,cx-2,cy,1,1,C.ol); R(c,cx+1,cy,1,1,C.ol); },
  // ---------- gimnasio ----------
  cinta(c,x,y,W,H){ box(c,x,y,W,H,'#5f6573'); R(c,x+3,y+3,W-Math.round(W*0.22)-3,H-6,'#2d2733'); for(let i=x+5;i<x+W-Math.round(W*0.22);i+=4) R(c,i,y+3,1,H-6,'#3d3645'); box(c,x+W-Math.round(W*0.22),y+1,Math.round(W*0.22)-1,H-2,'#8d93a0'); R(c,x+W-Math.round(W*0.15),cy_(y,H)-1,4,3,'#e8574b'); },
  pesas(c,x,y,W,H){ R(c,x+Math.round(W*0.2),y+Math.round(H*0.3),Math.round(W*0.6),Math.round(H*0.4),C.ol); R(c,x+Math.round(W*0.2)+1,y+Math.round(H*0.3)+1,Math.round(W*0.6)-2,Math.round(H*0.4)-2,'#a83a31');
    const bx=x+Math.round(W*0.3); R(c,bx,y,2,H,C.metalD); for(const py of [y,y+H-4]) box(c,bx-3,py,8,4,C.black); },
  mancuernas(c,x,y,W,H){ box(c,x,y,W,H,'#5f6573'); for(let i=x+3;i<x+W-4;i+=6){ R(c,i+1,y+2,1,H-4,C.metalL); box(c,i,y+1,3,3,C.black); box(c,i,y+H-4,3,3,C.black); } },
  saco(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,'#c4504a'); disc(c,cx-Math.round(r/3),cy-Math.round(r/3),Math.max(1,Math.round(r/3)),'#e87a6e'); R(c,cx-1,cy-1,2,2,C.metalD); },
  bici(c,x,y,W,H){ oell(c,x+4,cy_(y,H),3,Math.floor(H/2)-1,'#2d2733'); oell(c,x+W-5,cy_(y,H),3,Math.floor(H/2)-1,'#2d2733'); R(c,x+4,cy_(y,H),W-9,2,'#e8574b'); R(c,x+W-6,y+2,2,H-4,C.metal); box(c,x+Math.round(W*0.35),cy_(y,H)-2,5,4,C.black); },
  ringboxeo(c,x,y,W,H){ box(c,x,y,W,H,'#3d6fb6'); R(c,x+3,y+3,W-6,H-6,'#5a8ad0'); for(const [col,o] of [['#e8574b',2],['#f7ecd6',4],['#3f7fc0',6]]){ R(c,x+o,y+o,W-2*o,1,col); R(c,x+o,y+H-o-1,W-2*o,1,col); R(c,x+o,y+o,1,H-2*o,col); R(c,x+W-o-1,y+o,1,H-2*o,col); }
    for(const [px,py,col] of [[x+3,y+3,'#e8574b'],[x+W-4,y+3,'#3f7fc0'],[x+3,y+H-4,'#f7ecd6'],[x+W-4,y+H-4,'#f7ecd6']]) odisc(c,px,py,2,col); },
  // ---------- laboratorio ----------
  labmesa(c,x,y,W,H){ sbox(c,x,y,W,H,'#c9ccd2','#e4e6ea','#8d93a0'); for(let i=0,bx=x+4;bx<x+W-5;bx+=Math.max(6,Math.round(W/4)),i++){ const col=['#7ccf5b','#57a7d9','#f08bb0','#ffd23f'][i%4]; odisc(c,bx+2,cy_(y,H),Math.max(2,Math.floor(H/4)),col); R(c,bx+1,cy_(y,H)-1,1,1,'#fff'); } R(c,x+W-6,y+2,4,H-4,C.metalD); },
  tanque(c,x,y,W,H){ box(c,x,y,W,H,C.metalD); R(c,x+2,y+2,W-4,H-4,'#3f9a5a'); R(c,x+2,y+2,W-4,2,'#7ccf5b'); const cx=cx_(x,W), cy=cy_(y,H); oell(c,cx,cy,Math.max(3,Math.floor(W/4)),Math.max(2,Math.floor(H/4)),'#f2a0b0'); R(c,cx-2,cy-1,4,1,'#c96f80'); R(c,cx,cy-2,1,4,'#c96f80'); R(c,x+3,y+3,1,H-6,'#b8f0c8'); },
  robot(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; box(c,cx-r,cy-r+1,2*r,2*r-1,C.metal); odisc(c,cx,cy,Math.max(2,Math.round(r*0.6)),C.metalL); const on=Math.floor(NOW()*3)%2;
    R(c,cx-Math.round(r*0.35)-1,cy-1,2,2,on?'#e8574b':'#ffd23f'); R(c,cx+Math.round(r*0.35)-1,cy-1,2,2,on?'#e8574b':'#ffd23f'); R(c,cx,cy-r-1,1,3,C.metalD); R(c,cx-1,cy-r-2,3,1,'#e8574b'); },
  pizarra(c,x,y,W,H){ box(c,x,y,W,H,'#8a5d3b'); R(c,x+2,y+2,W-4,H-4,'#2f5a3e'); if(H>=9&&W>=30) ptext(c,'6x7=42',x+4,cy_(y,H)-2,'#e8efe0'); else for(let i=x+4;i<x+W-4;i+=5) R(c,i,cy_(y,H),3,1,'#e8efe0'); },
  // ---------- acuario ----------
  acuario(c,x,y,W,H,it){ box(c,x,y,W,H,C.metalD); R(c,x+2,y+2,W-4,H-4,C.water); R(c,x+2,y+2,W-4,Math.max(1,Math.round(H*0.2)),C.waterL); R(c,x+2,y+H-4,W-4,2,'#e3c98f');
    for(let i=x+4;i<x+W-4;i+=7) R(c,i,y+H-7,2,4,C.green); const t=NOW(); for(let k=0;k<Math.max(2,Math.round(W/14));k++){ const fx=x+3+((hash(k,it.seed)*(W-10)+t*(8+k*3))%(W-10)), fy=y+3+hash(k+3,it.seed)*(H-9); R(c,fx,fy,4,2,k%2?'#ff9a4a':'#ffd23f'); R(c,fx+(Math.floor(t*2)%2?-1:4),fy,1,2,k%2?'#ff9a4a':'#ffd23f'); R(c,fx+3,fy,1,1,C.ol); } },
  tanquetiburon(c,x,y,W,H){ box(c,x,y,W,H,C.metalD); R(c,x+2,y+2,W-4,H-4,C.waterD); R(c,x+2,y+2,W-4,3,C.water); const t=NOW(), sx=x+6+((t*10)%(W-26)), sy=cy_(y,H);
    oell(c,sx+8,sy,9,4,'#8d9aa8'); R(c,sx+2,sy-1,6,1,'#c9d2dc'); R(c,sx+14,sy-2,2,1,C.ol); R(c,sx-2,sy-4,3,8,'#8d9aa8'); R(c,sx+7,sy-7,3,3,'#6f7b8a'); R(c,sx+13,sy+1,3,1,'#ffffff'); },
  surf(c,x,y,W,H,it){ oell(c,cx_(x,W),cy_(y,H),Math.floor(W/2)-1,Math.floor(H/2)-1,it.col); R(c,x+3,cy_(y,H),W-6,1,'#ffffff'); },
  pecera(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,C.waterL); disc(c,cx,cy,r-2,C.water); R(c,cx-1+(Math.floor(NOW()*2)%2),cy,3,2,'#ff9a4a'); },
  // ---------- botánica ----------
  carnivora(c,x,y,W,H){ SPR.planta(c,x,y,W,H); const cx=cx_(x,W), cy=cy_(y,H), r=Math.max(2,Math.floor(mn(W,H)/3)); const open=Math.floor(NOW()*1.5)%3!==0;
    for(const [dx,dy] of [[-1,0],[1,0]]){ const hx=cx+dx*r*0.7, hy=cy+dy; odisc(c,hx,hy,r*0.7,'#6fb04a'); if(open){ R(c,hx-r*0.5,hy,r,1,'#c4304a'); R(c,hx-r*0.5,hy-1,1,1,'#fff'); R(c,hx,hy-1,1,1,'#fff'); } } },
  cactus(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,C.pot); oell(c,cx,cy,Math.max(2,r-2),Math.max(2,r-3),'#5f9e3e'); R(c,cx-1,cy-2,1,1,'#fff'); R(c,cx+1,cy+1,1,1,'#fff'); R(c,cx,cy-r+2,2,2,C.pink); },
  macetero(c,x,y,W,H){ box(c,x,y,W,H,'#8a5d3b'); R(c,x+2,y+2,W-4,H-4,'#5b3a2a'); for(let i=x+4,k=0;i<x+W-4;i+=5,k++){ disc(c,i,cy_(y,H),Math.max(1,Math.floor(H/3)),C.green); R(c,i,cy_(y,H)-1,2,2,RAINBOW[k%7]); } },
  invernadero(c,x,y,W,H){ box(c,x,y,W,H,'#cfe8ee'); for(let i=0;i<8;i++) disc(c,x+4+hash(i,1)*(W-8),y+4+hash(i,2)*(H-8),3+Math.floor(hash(i,3)*3),i%2?C.green:C.greenL); c.fillStyle='rgba(200,235,245,0.45)'; c.fillRect(x+1,y+1,W-2,H-2);
    for(let i=x+6;i<x+W-2;i+=7) R(c,i,y+1,1,H-2,'#f6fbfc'); for(let j=y+6;j<y+H-2;j+=7) R(c,x+1,j,W-2,1,'#f6fbfc'); R(c,x+1,cy_(y,H),W-2,2,'#9ab8c0'); },
  arbolmaceta(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,Math.max(3,r-2),C.pot); odisc(c,cx,cy,r,'#3f8a3a'); disc(c,cx-2,cy-2,Math.max(2,r-4),'#63b04f'); R(c,cx-3,cy-3,2,2,'#a8e08a'); },
  // ---------- realeza ----------
  trono(c,x,y,W,H){ box(c,x,y,W,H,C.gold); R(c,x+1,y+1,W-2,1,'#ffe48a'); const b=Math.max(2,Math.round(H*0.3)), a=Math.max(2,Math.round(W*0.18)); R(c,x+a,y+b,W-2*a,H-b-2,'#a8233a'); R(c,x+a,y+b,W-2*a,1,'#d8506a');
    for(let i=0;i<3;i++) R(c,x+Math.round(W*(0.25+i*0.25))-1,y+1,2,2,['#e8574b','#57a7d9','#7ccf5b'][i]); },
  cofre(c,x,y,W,H){ sbox(c,x,y,W,H,'#8a5a30','#a8743f','#5e3a1e'); R(c,x+1,y+Math.round(H*0.35),W-2,2,C.gold); R(c,x+Math.round(W*0.25),y+1,2,H-2,C.gold); R(c,x+W-Math.round(W*0.25)-2,y+1,2,H-2,C.gold); box(c,cx_(x,W)-2,cy_(y,H)-1,4,4,C.gold); for(let i=0;i<4;i++) R(c,x+3+hash(i,7)*(W-6),y+2+hash(i,9)*3,2,1,'#ffe48a'); },
  armadura(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H); oell(c,cx,cy,Math.floor(W/2)-1,Math.floor(H/2)-1,'#9aa2ae'); odisc(c,cx,cy,Math.max(2,Math.floor(H/2)-2),'#c9d0da'); R(c,cx-3,cy,7,1,C.ol); R(c,cx,cy-2,1,5,C.ol); R(c,x+1,cy+2,W-2,1,'#6f7b8a'); },
  // ---------- estrella pop ----------
  pelucas(c,x,y,W,H,it){ sbox(c,x,y,W,H,'#f3e3ef','#ffffff','#c9a8bf'); const n=Math.max(1,Math.round(W/12)); for(let i=0;i<n;i++){ const px=x+Math.round((i+0.5)*W/n), r=Math.max(3,Math.floor(Math.min(W/n,H)/2)-1), col=RAINBOW[(i+it.seed)%7];
    odisc(c,px,cy_(y,H),r,col); for(let k=0;k<5;k++) R(c,px-r+1+hash(k,i)*(2*r-2),cy_(y,H)-r+1+hash(i,k)*(2*r-2),2,1,shade(col,0.35)); } },
  tocador(c,x,y,W,H){ sbox(c,x,y,W,H,'#f3e3ef','#ffffff','#c9a8bf'); R(c,x+Math.round(W*0.2),y+1,Math.round(W*0.6),Math.max(2,Math.round(H*0.35)),C.glassL); for(let i=x+3;i<x+W-2;i+=4) R(c,i,y+1,2,1,C.yellow); R(c,x+4,y+H-5,3,3,'#e06a9a'); R(c,x+9,y+H-5,2,3,'#8b5fa8'); },
  altavoz(c,x,y,W,H){ box(c,x,y,W,H,C.black); const r=Math.max(2,Math.floor(mn(W,H)/2)-2); odisc(c,cx_(x,W),cy_(y,H),r,'#3d3645'); disc(c,cx_(x,W),cy_(y,H),Math.max(1,Math.floor(r/2)),'#5a5266'); },
  discoball(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,'#b7bcc6'); for(let i=-r+1;i<r;i+=2) for(let j=-r+1;j<r;j+=2) if(i*i+j*j<r*r) R(c,cx+i,cy+j,1,1,(Math.floor(NOW()*6)+i+j)%4===0?'#ffffff':'#8d93a0'); },
  mesadj(c,x,y,W,H){ box(c,x,y,W,H,C.black); const r=Math.max(2,Math.floor(H/2)-2), a=Math.floor(NOW()*8); for(const px of [x+r+2,x+W-r-3]){ odisc(c,px,cy_(y,H),r,'#1e1a22'); R(c,px+Math.round(Math.cos(a)*(r-2)),cy_(y,H)+Math.round(Math.sin(a)*(r-2)),1,1,'#fff'); } box(c,cx_(x,W)-3,y+2,6,H-4,'#5a5266'); for(let i=0;i<3;i++) R(c,cx_(x,W)-2+i*2,y+3+((a+i)%3)*2,1,1,RAINBOW[i*2]); },
  escenario(c,x,y,W,H){ box(c,x,y,W,H,'#8a5d3b'); for(let j=y+3;j<y+H-1;j+=3) R(c,x+1,j,W-2,1,'#7a5030'); c.fillStyle='rgba(255,230,120,0.35)'; for(const [fx,fy] of [[0.3,0.4],[0.7,0.6]]){ const cx=x+W*fx, cy=y+H*fy; disc(c,cx,cy,Math.floor(mn(W,H)/4),'rgba(255,230,120,0.35)'); }
    R(c,cx_(x,W),cy_(y,H)-4,1,8,C.metalD); odisc(c,cx_(x,W),cy_(y,H)-5,2,C.black); R(c,x+1,y+1,W-2,2,'#a8233a'); },
  // ---------- granja ----------
  caballo(c,x,y,W,H){ const cy=cy_(y,H), bw=Math.round(W*0.36), bh=Math.floor(H/2)-1; oell(c,x+Math.round(W*0.45),cy,bw,bh,'#8a5a36'); R(c,x+Math.round(W*0.2),cy-1,Math.round(W*0.5),2,'#6e4428');
    oell(c,x+W-Math.round(W*0.14),cy,Math.round(W*0.12),Math.max(2,Math.round(bh*0.55)),'#8a5a36'); R(c,x+W-4,cy-1,1,1,C.ol); R(c,x+W-4,cy+1,1,1,C.ol); R(c,x+W-Math.round(W*0.22),cy-bh+2,2,2,'#6e4428');
    R(c,x+Math.round(W*0.55),cy-1,Math.round(W*0.25),2,'#3a2418'); R(c,x+1,cy-1,Math.round(W*0.12),3,'#3a2418'); },
  balapaja(c,x,y,W,H){ sbox(c,x,y,W,H,'#e3c35a','#f3dc8a','#b59530'); for(let j=y+3;j<y+H-2;j+=3) R(c,x+2,j,W-4,1,'#c9a740'); R(c,x+Math.round(W*0.3),y+1,1,H-2,'#7a5030'); R(c,x+Math.round(W*0.7),y+1,1,H-2,'#7a5030'); },
  gallinero(c,x,y,W,H){ box(c,x,y,W,H,'#e3c35a'); for(let i=x+2;i<x+W-1;i+=3) R(c,i,y+1,1,H-2,'rgba(90,90,100,0.6)'); for(let k=0;k<Math.max(2,Math.round(W/10));k++){ const px=x+5+hash(k,4)*(W-10), py=y+4+hash(k,8)*(H-8); odisc(c,px,py,3,'#fbf7ee'); R(c,px-1,py-3,2,1,'#e8574b'); R(c,px+2,py,2,1,'#ff9a4a'); } },
  cerdo(c,x,y,W,H){ const cy=cy_(y,H); oell(c,cx_(x,W)-1,cy,Math.floor(W/2)-2,Math.floor(H/2)-1,'#f2a6b5'); oell(c,x+W-4,cy,2,Math.max(2,Math.floor(H/4)),'#e48a9c'); R(c,x+W-4,cy-1,1,1,C.ol); R(c,x+W-4,cy+1,1,1,C.ol); R(c,x+W-8,cy-Math.floor(H/2)+1,2,2,'#e48a9c'); R(c,x+1,cy,2,1,'#e48a9c'); },
  tractor(c,x,y,W,H){ for(const py of [y,y+H-3]) { box(c,x+1,py,Math.round(W*0.35),3,C.black); box(c,x+W-Math.round(W*0.25),py+(py===y?1:0),Math.round(W*0.2),2,C.black); } box(c,x+2,y+3,W-4,H-6,'#c4304a'); R(c,x+3,y+4,W-6,1,'#e8574b'); box(c,x+Math.round(W*0.15),cy_(y,H)-2,5,5,C.black); R(c,x+W-6,cy_(y,H)-1,3,2,C.metalD); },
  // ---------- circo ----------
  elefante(c,x,y,W,H){ const cy=cy_(y,H), bw=Math.round(W*0.34), bh=Math.floor(H/2)-2, g='#9aa2ae', gd='#7a8290';
    oell(c,x+Math.round(W*0.42),cy,bw,bh,g); R(c,x+Math.round(W*0.2),cy,Math.round(W*0.45),1,gd);
    const hx=x+W-Math.round(W*0.24); oell(c,hx-2,cy-Math.round(bh*0.55),Math.round(W*0.1),Math.round(bh*0.55),gd); oell(c,hx-2,cy+Math.round(bh*0.55),Math.round(W*0.1),Math.round(bh*0.55),gd);
    odisc(c,hx,cy,Math.max(3,Math.round(bh*0.55)),g); const sw=Math.round(Math.sin(NOW()*2)*2); for(let i=0;i<Math.round(W*0.16);i++) R(c,hx+3+i,cy-1+Math.round(Math.sin(i/2)*sw*0.5),2,3,i%3?g:gd);
    R(c,hx+2,cy-3,3,1,'#fff'); R(c,hx+2,cy+3,3,1,'#fff'); R(c,hx,cy-2,1,1,C.ol); R(c,hx,cy+2,1,1,C.ol); R(c,x+1,cy,Math.round(W*0.08),1,gd); },
  jaulaperro(c,x,y,W,H){ R(c,x,y,W,H,C.ol); R(c,x+1,y+1,W-2,H-2,'#d8cbb0'); const cy=cy_(y,H), wag=Math.floor(NOW()*6)%2;
    oell(c,cx_(x,W)-1,cy,Math.round(W*0.3),Math.floor(H/2)-3,'#a0683a'); odisc(c,x+W-Math.round(W*0.22),cy,Math.max(3,Math.floor(H/3)),'#a0683a'); R(c,x+W-Math.round(W*0.22)-3,cy-Math.floor(H/3),3,3,'#6e4428'); R(c,x+W-Math.round(W*0.22)-3,cy+Math.floor(H/3)-2,3,3,'#6e4428');
    R(c,x+W-Math.round(W*0.12),cy,2,1,C.ol); R(c,x+3,cy-1+(wag?-2:2),Math.round(W*0.12),2,'#a0683a'); for(let i=x+2;i<x+W-1;i+=3) R(c,i,y+1,1,H-2,'#8d93a0'); R(c,x+1,y+1,W-2,1,'#8d93a0'); R(c,x+1,y+H-2,W-2,1,'#8d93a0'); },
  canon(c,x,y,W,H,it){ const col=it.id==='canonpirata'?'#2d2733':'#c4304a'; for(const px of [x+Math.round(W*0.25),x+Math.round(W*0.6)]){ box(c,px,y,4,2,'#7a5030'); box(c,px,y+H-2,4,2,'#7a5030'); }
    oell(c,cx_(x,W),cy_(y,H),Math.floor(W/2)-1,Math.max(2,Math.floor(H/2)-2),col); R(c,x+W-3,cy_(y,H)-1,2,3,C.ol); if(it.id!=='canonpirata') for(let i=x+5;i<x+W-5;i+=6) R(c,i,cy_(y,H)-1,2,2,C.yellow); },
  monociclo(c,x,y,W,H){ oell(c,cx_(x,W),cy_(y,H),2,Math.floor(H/2)-1,C.black); box(c,cx_(x,W)-2,cy_(y,H)-2,5,4,'#e8574b'); },
  camaelastica(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H); oell(c,cx,cy,Math.floor(W/2)-1,Math.floor(H/2)-1,'#3f7fc0'); oell(c,cx,cy,Math.floor(W/2)-4,Math.floor(H/2)-4,C.black); for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; R(c,cx+Math.cos(a)*(W/2-3),cy+Math.sin(a)*(H/2-3),1,1,C.metalL); } },
  // ---------- gamer ----------
  consola(c,x,y,W,H){ sbox(c,x,y,W,H,'#3d3645','#5a5266','#1e1a22'); R(c,x+Math.round(W*0.1),y+1,Math.round(W*0.55),Math.max(2,Math.round(H*0.4)),C.black); const g=Math.floor(NOW()*3)%3; R(c,x+Math.round(W*0.1)+1,y+2,Math.round(W*0.55)-2,Math.max(1,Math.round(H*0.4)-2),['#3f7fc0','#7ccf5b','#e8574b'][g]);
    box(c,x+Math.round(W*0.7),y+2,Math.round(W*0.22),Math.round(H*0.35),'#b7bcc6'); for(const px of [x+4,x+Math.round(W*0.45)]){ box(c,px,y+H-6,8,4,'#e4e6ea'); R(c,px+1,y+H-5,2,1,C.ol); R(c,px+2,y+H-6+1,0,0,C.ol); R(c,px+5,y+H-5,1,1,'#e8574b'); R(c,px+6,y+H-4,1,1,'#3f7fc0'); } },
  recreativa(c,x,y,W,H){ box(c,x,y,W,H,'#3a2b46'); const g=Math.floor(NOW()*4)%2; R(c,x+2,y+2,Math.round(W*0.45),H-4,g?'#57a7d9':'#8b5fa8'); R(c,x+3,y+3,2,2,'#fff'); odisc(c,x+W-Math.round(W*0.3),cy_(y,H)-2,2,'#e8574b'); for(let i=0;i<3;i++) R(c,x+W-Math.round(W*0.35)+i*3,cy_(y,H)+2,2,2,RAINBOW[i*2]); R(c,x+1,y+1,W-2,1,'#e06a9a'); },
  sillagamer(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,C.black); box(c,cx-Math.round(r*0.6),cy-r+1,Math.round(r*1.2),Math.round(r*1.6),'#2d2733'); R(c,cx-1,cy-r+2,2,Math.round(r*1.4),'#e8574b'); },
  puf(c,x,y,W,H,it){ odisc(c,cx_(x,W),cy_(y,H),Math.floor(mn(W,H)/2)-1,it.col); disc(c,cx_(x,W)-2,cy_(y,H)-2,Math.max(1,Math.floor(mn(W,H)/5)),shade(it.col,0.3)); },
  // ---------- juguetes ----------
  cajajuguetes(c,x,y,W,H){ box(c,x,y,W,H,'#e0a23a'); R(c,x+2,y+2,W-4,H-4,'#7a5030'); for(let i=0;i<Math.round(W*H/30);i++){ const bx=x+3+hash(i,1)*(W-9), by=y+3+hash(i,2)*(H-8); box(c,bx,by,4,4,RAINBOW[i%7]); }
    odisc(c,x+W-6,y+5,3,'#e8574b'); R(c,x+W-7,y+4,2,1,'#fff'); },
  balancin(c,x,y,W,H){ R(c,x+1,y,W-2,1,C.woodD); R(c,x+1,y+H-1,W-2,1,C.woodD); oell(c,cx_(x,W),cy_(y,H),Math.floor(W/2)-3,Math.floor(H/2)-2,'#f3efe6'); odisc(c,x+W-5,cy_(y,H),3,'#f3efe6'); R(c,x+W-7,cy_(y,H)-1,4,1,'#c4504a'); R(c,x+3,cy_(y,H),3,1,'#c4504a'); },
  casamunecas(c,x,y,W,H){ box(c,x,y,W,cy_(y,H)-y+1,'#e06a9a'); box(c,x,cy_(y,H),W,H-(cy_(y,H)-y),'#c74e80'); for(let i=x+3;i<x+W-3;i+=4) R(c,i,y+2,2,1,'#f6a8c6'); R(c,x+W-5,y+2,3,3,'#b0b0b0'); },
  peluche(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx+Math.round(r*0.3),cy,Math.round(r*0.75),'#b07a4a'); const hx=cx-Math.round(r*0.45), hr=Math.max(3,Math.round(r*0.55));
    odisc(c,hx-hr+1,cy-hr+1,Math.max(2,Math.round(hr*0.45)),'#b07a4a'); odisc(c,hx-hr+1,cy+hr-1,Math.max(2,Math.round(hr*0.45)),'#b07a4a'); odisc(c,hx,cy,hr,'#c58f5b'); disc(c,hx-Math.round(hr*0.4),cy,Math.max(1,Math.round(hr*0.4)),'#f1dfa8'); R(c,hx,cy-2,1,1,C.ol); R(c,hx,cy+2,1,1,C.ol); R(c,hx-Math.round(hr*0.6),cy,1,1,C.ol); },
  castillohinchable(c,x,y,W,H){ box(c,x,y,W,H,'#e8574b'); for(let i=x+1;i<x+W-1;i+=6) R(c,i,y+1,3,H-2,'#ffd23f'); R(c,x+5,y+5,W-10,H-10,'#57a7d9'); for(const [px,py] of [[x+4,y+4],[x+W-5,y+4],[x+4,y+H-5],[x+W-5,y+H-5]]) { odisc(c,px,py,4,'#7ccf5b'); R(c,px-1,py-1,2,2,'#c4f0a8'); } },
  piscinabolas(c,x,y,W,H,it){ box(c,x,y,W,H,'#3f7fc0'); R(c,x+2,y+2,W-4,H-4,'#2f5f98'); for(let j=y+3;j<y+H-3;j+=3) for(let i=x+3+((j/3)%2)*2;i<x+W-3;i+=4) R(c,i,j,2,2,RAINBOW[Math.floor(hash(i,j)*7)]); R(c,x+1,y+1,W-2,1,'#7cb8f0'); },
  // ---------- spa ----------
  jacuzzi(c,x,y,W,H){ box(c,x,y,W,H,'#e9e2d0'); R(c,x+3,y+3,W-6,H-6,C.ol); R(c,x+4,y+4,W-8,H-8,'#4fb3cf'); const t=NOW(); for(let i=0;i<Math.round(W*H/24);i++){ const bx=x+5+hash(i,3)*(W-11), by=y+5+((hash(i,5)*(H-11)+t*6*(1+hash(i,7)))%(H-11)); R(c,bx,by,1,1,'#e6fbff'); } R(c,x+1,y+1,W-2,1,'#fff'); },
  camilla(c,x,y,W,H){ sbox(c,x,y,W,H,'#f6f1e6','#ffffff','#c9c0b0'); odisc(c,x+4,cy_(y,H),2,'#c9c0b0'); R(c,x+Math.round(W*0.45),y+1,Math.round(W*0.3),H-2,'#7ccf5b'); },
  sauna(c,x,y,W,H){ box(c,x,y,W,H,'#c08a55'); for(let j=y+3;j<y+H-1;j+=3) R(c,x+1,j,W-2,1,'#a8743f'); box(c,x+W-Math.round(W*0.3),y+2,Math.round(W*0.25),Math.round(H*0.4),C.metalD); for(let i=0;i<4;i++) disc(c,x+W-Math.round(W*0.27)+(i%2)*4+2,y+4+Math.floor(i/2)*3,1,'#8d93a0'); },
  bonsai(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; box(c,cx-r,cy-Math.floor(r/2),2*r,r,'#6b4a8a'); disc(c,cx-1,cy-1,Math.max(2,r-2),'#3f8a3a'); R(c,cx-2,cy-2,2,1,'#86c25a'); },
  // ---------- pirata ----------
  barcobotella(c,x,y,W,H){ oell(c,cx_(x,W)-1,cy_(y,H),Math.floor(W/2)-3,Math.floor(H/2)-1,'#bfe0ea'); R(c,x+W-4,cy_(y,H)-1,3,2,'#8a5d3b'); R(c,cx_(x,W)-4,cy_(y,H),7,2,'#8a5d3b'); R(c,cx_(x,W)-1,cy_(y,H)-3,3,3,'#ffffff'); },
  loro(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; disc(c,cx,cy,r,'#e9b93a'); disc(c,cx,cy,r-1,'#f5e9c8'); R(c,cx-2,cy-2,4,5,'#e8574b'); R(c,cx-2,cy+1,4,2,'#3f7fc0'); R(c,cx+1,cy-2,2,1,C.yellow); R(c,cx-1,cy-1,1,1,C.ol); for(let i=-r+2;i<r;i+=3) R(c,cx+i,cy-r+1,1,2*r-2,'rgba(160,130,60,0.7)'); },
  timon(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; line(c,cx,cy,cx+Math.round(Math.cos(a)*r),cy+Math.round(Math.sin(a)*r),'#7a4a2a',2); } disc(c,cx,cy,Math.round(r*0.65),'#a8743f'); disc(c,cx,cy,Math.round(r*0.65)-2,'rgba(0,0,0,0)'); odisc(c,cx,cy,Math.max(2,Math.round(r*0.25)),C.gold); },
  bote(c,x,y,W,H){ oell(c,cx_(x,W),cy_(y,H),Math.floor(W/2)-1,Math.floor(H/2)-1,'#a8743f'); oell(c,cx_(x,W),cy_(y,H),Math.floor(W/2)-3,Math.floor(H/2)-3,'#7a5030'); for(const f of [0.35,0.65]) R(c,x+Math.round(W*f),y+2,2,H-4,'#c08a55'); line(c,x+Math.round(W*0.3),y,x+Math.round(W*0.55),y+H-1,'#d9b27a'); },
  // ---------- astronauta ----------
  cohete(c,x,y,W,H){ const cy=cy_(y,H), hh=Math.floor(H/2)-2; for(const s of [-1,1]) R(c,x+1,cy+s*(hh+1)-(s<0?2:0),Math.round(W*0.18),3,'#e8574b'); box(c,x+Math.round(W*0.08),cy-hh,Math.round(W*0.72),2*hh+1,'#f3efe6');
    for(let i=0;i<3;i++){ const nx=x+Math.round(W*0.8)+i*Math.round(W*0.06); R(c,nx,cy-hh+i*Math.round(hh/3),Math.round(W*0.07),2*hh+1-2*i*Math.round(hh/3),'#e8574b'); }
    for(const f of [0.35,0.55]) odisc(c,x+Math.round(W*f),cy,Math.max(2,Math.round(hh*0.45)),'#57a7d9'); R(c,x,cy-1,2,3,'#ff9a4a'); },
  traje(c,x,y,W,H){ box(c,x+2,y+1,W-4,H-2,'#f3efe6'); odisc(c,x+W-Math.round(H/2),cy_(y,H),Math.max(3,Math.floor(H/2)-1),'#f3efe6'); disc(c,x+W-Math.round(H/2)+1,cy_(y,H),Math.max(2,Math.floor(H/3)),'#ff9a4a'); R(c,x+3,cy_(y,H)-2,3,4,'#e8574b'); R(c,x+6,cy_(y,H)-1,2,2,'#57a7d9'); },
  telescopio(c,x,y,W,H){ line(c,x+3,y+2,x+W-3,y+H-3,'#f3efe6',3); line(c,x+3,y+2,x+W-3,y+H-3,'#c9c0b0',1); odisc(c,x+W-4,y+H-4,2,C.black); for(const [dx,dy] of [[0,1],[1,0],[-1,0]]) line(c,cx_(x,W),cy_(y,H),cx_(x,W)+dx*Math.floor(W/3),cy_(y,H)+dy*Math.floor(H/3)+3,C.metalD); },
  satelite(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,'#e4e6ea'); disc(c,cx+1,cy+1,Math.round(r*0.7),'#c9ccd2'); line(c,cx-r+2,cy,cx,cy,C.metalD); line(c,cx+r-2,cy,cx,cy,C.metalD); line(c,cx,cy-r+2,cx,cy,C.metalD); odisc(c,cx,cy,2,'#e8574b'); },
  meteorito(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H); oell(c,cx,cy,Math.floor(W/2)-1,Math.floor(H/2)-1,'#6f6a7a'); for(let i=0;i<4;i++) odisc(c,x+4+hash(i,1)*(W-8),y+4+hash(i,2)*(H-8),2,'#57536a'); const g=(Math.sin(NOW()*3)+1)/2; line(c,x+4,cy,cx,cy+2,g>0.5?'#ffb24a':'#ff7a3a'); line(c,cx,cy+2,x+W-5,cy-2,g>0.5?'#ffb24a':'#ff7a3a'); },
  // ---------- músico ----------
  bateria(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy+Math.round(r*0.2),Math.round(r*0.55),'#f6f1e6'); disc(c,cx,cy+Math.round(r*0.2),Math.round(r*0.55)-2,'#e8e0cc');
    for(const [dx,dy,rr,col] of [[-0.6,-0.4,0.3,'#f6f1e6'],[0.6,-0.4,0.3,'#f6f1e6'],[-0.75,0.5,0.3,C.gold],[0.75,0.5,0.3,C.gold]]) odisc(c,cx+dx*r,cy+dy*r,Math.max(2,Math.round(rr*r)),col); },
  arpa(c,x,y,W,H){ line(c,x+1,y+H-2,x+W-2,y+H-2,C.gold,2); line(c,x+1,y+H-2,x+3,y+1,C.gold,2); line(c,x+3,y+1,x+W-2,y+H-3,C.goldD,2); for(let i=x+5;i<x+W-3;i+=2) R(c,i,y+3+Math.round((i-x)*(H-6)/W),1,H-4-Math.round((i-x)*(H-6)/W),'#f6f1e6'); },
  guitarras(c,x,y,W,H){ box(c,x,y,W,H,'#5e3c25'); for(let i=0,px=x+3;px<x+W-6;px+=Math.max(8,Math.round(W/3)),i++){ const col=['#e8574b','#3f7fc0','#e0a23a'][i%3]; odisc(c,px+3,y+H-5,3,col); odisc(c,px+3,y+H-9,2,col); R(c,px+3,y+2,1,H-10,'#d9b27a'); } },
  organo(c,x,y,W,H){ box(c,x,y,W,H,'#5e3c25'); for(let i=x+2,k=0;i<x+W-2;i+=3,k++) R(c,i,y+2,2,Math.round(H*0.45)+((k*3)%4),C.metalL); R(c,x+2,y+H-Math.round(H*0.3)-1,W-4,Math.round(H*0.3),'#f6f1e6'); for(let i=x+3;i<x+W-3;i+=3) R(c,i,y+H-Math.round(H*0.3)-1,1,Math.round(H*0.18),C.black); },
  // ---------- chef ----------
  hornopizza(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,'#b4573c'); for(let i=-r+2;i<r;i+=3) R(c,cx-r+2,cy+i,2*r-4,1,'#9a4630'); const f=Math.floor(NOW()*6)%2; oell(c,cx,cy+Math.round(r*0.4),Math.round(r*0.45),Math.round(r*0.3),C.black); R(c,cx-2,cy+Math.round(r*0.4)-1,4,2,f?'#ff9a4a':'#ffd23f'); },
  ollas(c,x,y,W,H){ box(c,x,y,W,H,'#3d3645'); for(let i=0,px=x+Math.round(H/2);px<x+W-3;px+=Math.max(H-1,8),i++){ odisc(c,px,cy_(y,H),Math.floor(H/2)-2,C.metalL); disc(c,px,cy_(y,H),Math.floor(H/2)-4,i%2?'#e8574b':'#e0a23a'); } },
  // ---------- vampiro ----------
  ataud(c,x,y,W,H){ const cy=cy_(y,H); for(let i=0;i<W;i++){ const t=i/W, hh=Math.round((H/2-1)*(t<0.3?0.6+t*1.3:1-(t-0.3)*0.5)); R(c,x+i,cy-hh,1,2*hh+1,C.ol); } for(let i=1;i<W-1;i++){ const t=i/W, hh=Math.round((H/2-1)*(t<0.3?0.6+t*1.3:1-(t-0.3)*0.5))-1; R(c,x+i,cy-hh,1,2*hh+1,'#4a2a3a'); }
    R(c,x+Math.round(W*0.3),cy-1,Math.round(W*0.4),2,C.gold); R(c,x+Math.round(W*0.45),cy-Math.round(H*0.25),2,Math.round(H*0.5),C.gold); },
  candelabro(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,C.gold); const f=Math.floor(NOW()*8)%2; for(const [dx,dy] of [[0,0],[-1,-1],[1,1]]){ const px=cx+dx*Math.round(r*0.5), py=cy+dy*Math.round(r*0.5); R(c,px-1,py-1,2,2,'#f6f1e6'); R(c,px-1+f,py-2,1,1,'#ffd23f'); } },
  murcielagos(c,x,y,W,H){ box(c,x,y,W,H,'#3a2b46'); const t=Math.floor(NOW()*4)%2; for(let k=0;k<3;k++){ const px=x+3+hash(k,2)*(W-8), py=y+3+hash(k,5)*(H-6); R(c,px,py,4,1,C.black); R(c,px-1-t,py-1,1,1,C.black); R(c,px+4+t,py-1,1,1,C.black); R(c,px+1,py,1,1,'#e8574b'); } for(let i=x+2;i<x+W-1;i+=3) R(c,i,y+1,1,H-2,'rgba(140,140,150,0.6)'); },
  // ---------- mago ----------
  caldero(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,'#2d2733'); disc(c,cx,cy,r-2,'#5fd65a'); const t=NOW(); for(let i=0;i<4;i++){ const a=t*2+i*1.7; R(c,cx+Math.cos(a)*(r-4),cy+Math.sin(a*1.3)*(r-4),2,2,'#b8ffb0'); } },
  bolacristal(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; R(c,cx-r+1,cy+r-3,2*r-2,3,C.gold); odisc(c,cx,cy-1,r-1,'#8b5fa8'); const p=(Math.sin(NOW()*3)+1)/2; disc(c,cx,cy-1,Math.max(1,Math.round((r-3)*p)),'#d8b0f0'); R(c,cx-2,cy-3,1,1,'#fff'); },
  escobas(c,x,y,W,H){ for(let j=0;j<Math.max(1,Math.floor(H/4));j++){ const py=y+2+j*4; R(c,x+1,py,Math.round(W*0.65),2,'#8a5d3b'); for(let i=0;i<4;i++) R(c,x+Math.round(W*0.65)+i*2,py-1+(i%2),Math.round(W*0.3)-i,1,'#e3c35a'); } },
  sombrero(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,'#3a3a8a'); odisc(c,cx+1,cy-1,Math.round(r*0.55),'#4a4ab0'); disc(c,cx+2,cy-2,Math.round(r*0.25),'#5a5ad0'); for(let i=0;i<5;i++) R(c,cx+Math.cos(i*1.3)*r*0.75,cy+Math.sin(i*1.3)*r*0.75,1,1,C.yellow); },
  // ---------- dino / perros ----------
  fosil(c,x,y,W,H){ sbox(c,x,y,W,H,'#b8a888','#d0c2a4','#8f8064'); const cx=cx_(x,W), cy=cy_(y,H); let a=0,r=1; for(let i=0;i<40;i++){ a+=0.4; r+=0.25; R(c,cx+Math.cos(a)*r,cy+Math.sin(a)*r,1,1,'#6f6450'); if(r>mn(W,H)/2-3) break; } },
  huevo(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; disc(c,cx,cy,r,'#d9b27a'); for(let i=0;i<10;i++) R(c,cx+Math.cos(i)*r*0.8,cy+Math.sin(i)*r*0.8,2,1,'#b0894a'); oell(c,cx,cy,Math.max(2,Math.round(r*0.55)),Math.max(2,Math.round(r*0.75)),'#eef0d8'); R(c,cx-1,cy-1,2,1,'#7ccf5b'); R(c,cx+1,cy+2,1,1,'#7ccf5b'); },
  casetaperro(c,x,y,W,H){ box(c,x,y,W,cy_(y,H)-y+1,'#c4504a'); box(c,x,cy_(y,H),W,H-(cy_(y,H)-y),'#a83a31'); for(let i=x+2;i<x+W-2;i+=3) R(c,i,y+2,1,H-4,'rgba(0,0,0,0.12)'); odisc(c,x+W-4,y+H-4,2,C.metal); },
  camaperro(c,x,y,W,H,it){ oell(c,cx_(x,W),cy_(y,H),Math.floor(W/2)-1,Math.floor(H/2)-1,shade(it.col,-0.2)); oell(c,cx_(x,W),cy_(y,H),Math.floor(W/2)-3,Math.floor(H/2)-3,it.col); R(c,cx_(x,W)-3,cy_(y,H),6,2,'#f6f1e6'); R(c,cx_(x,W)-4,cy_(y,H)-1,2,4,'#f6f1e6'); R(c,cx_(x,W)+2,cy_(y,H)-1,2,4,'#f6f1e6'); },
  huesos(c,x,y,W,H){ box(c,x,y,W,H,C.card); for(let i=0;i<Math.max(2,Math.round(W/6));i++){ const bx=x+3+hash(i,4)*(W-10), by=y+3+hash(i,6)*(H-7); R(c,bx,by+1,6,1,'#f6f1e6'); R(c,bx,by,2,3,'#f6f1e6'); R(c,bx+5,by,2,3,'#f6f1e6'); } },
};
SPR.canonpirata=SPR.canon;


/* catálogo: s=[aMin,aMax,bMin,bMax] (a=lado corto, b=lado largo), th=temas ('*'=cualquiera) */
const CAT=[
  {id:'caja',n:{es:'Caja',en:'Box'},s:[1,1,1,1],th:'*'},
  {id:'cajas',n:{es:'Montón de cajas',en:'Pile of boxes'},s:[1,7,2,7],th:'*',w:0.25},
  {id:'contenedor',n:{es:'Cajón de madera',en:'Wooden crate'},s:[3,7,3,7],th:'*',w:0.6},
  {id:'planta',n:{es:'Planta',en:'Plant'},s:[1,1,1,1],th:'*'},{id:'lampara',n:{es:'Lámpara',en:'Lamp'},s:[1,1,1,1],th:'*'},{id:'taburete',n:{es:'Taburete',en:'Stool'},s:[1,1,1,1],th:'*'},
  {id:'mesita',n:{es:'Mesita de noche',en:'Bedside table'},s:[1,1,2,2],th:'*'},{id:'nevera',n:{es:'Nevera',en:'Fridge'},s:[1,1,2,2],th:'*'},
  {id:'estanteria',n:{es:'Estantería',en:'Bookcase'},s:[1,1,2,6],th:'*'},{id:'banco',n:{es:'Banco',en:'Bench'},s:[1,1,3,4],th:'*'},{id:'tv',n:{es:'Mueble de la tele',en:'TV stand'},s:[1,1,3,5],th:'*'},
  {id:'alfombra',n:{es:'Alfombra enrollada',en:'Rolled-up rug'},s:[1,1,3,7],th:'*',w:0.7},
  {id:'sillon',n:{es:'Sillón',en:'Armchair'},s:[2,2,2,2],th:'*'},{id:'lavadora',n:{es:'Lavadora',en:'Washing machine'},s:[2,2,2,2],th:'*'},{id:'mesaredonda',n:{es:'Mesa redonda',en:'Round table'},s:[2,3,2,3],th:'*'},
  {id:'sofa',n:{es:'Sofá',en:'Sofa'},s:[2,2,3,5],th:'*'},{id:'mesa',n:{es:'Mesa',en:'Table'},s:[2,3,2,7],th:'*'},{id:'escritorio',n:{es:'Escritorio',en:'Desk'},s:[2,2,3,4],th:'*'},{id:'banera',n:{es:'Bañera',en:'Bathtub'},s:[2,2,3,4],th:'*'},
  {id:'cama',n:{es:'Cama',en:'Bed'},s:[2,2,3,5],th:'*'},{id:'camagrande',n:{es:'Cama de matrimonio',en:'Double bed'},s:[3,4,4,5],th:'*'},{id:'armario',n:{es:'Armario',en:'Wardrobe'},s:[2,3,2,4],th:'*'},{id:'piano',n:{es:'Piano',en:'Piano'},s:[2,4,3,6],th:['musico','abuela','vampiro']},
  // temas
  {id:'reloj',n:{es:'Reloj de pared',en:'Grandfather clock'},s:[1,1,1,2],th:['abuela','mago']},{id:'maquinacoser',n:{es:'Máquina de coser',en:'Sewing machine'},s:[1,2,2,3],th:['abuela']},
  {id:'rascador',n:{es:'Rascador con gato dormido',en:'Cat tower with sleeping cat'},s:[2,4,2,4],th:['abuela','perros']},{id:'mecedora',n:{es:'Mecedora',en:'Rocking chair'},s:[2,2,2,2],th:['abuela']},
  {id:'cinta',n:{es:'Cinta de correr',en:'Treadmill'},s:[2,3,3,6],th:['gym']},{id:'pesas',n:{es:'Banco de pesas',en:'Weight bench'},s:[2,4,3,5],th:['gym']},{id:'mancuernas',n:{es:'Estante de mancuernas',en:'Dumbbell rack'},s:[1,1,2,6],th:['gym']},
  {id:'saco',n:{es:'Saco de boxeo',en:'Punching bag'},s:[1,2,1,2],th:['gym']},{id:'bici',n:{es:'Bici estática',en:'Exercise bike'},s:[1,1,2,3],th:['gym']},{id:'ringboxeo',n:{es:'Ring de boxeo',en:'Boxing ring'},s:[4,7,4,7],th:['gym']},
  {id:'labmesa',n:{es:'Mesa con pociones raras',en:'Bench of weird potions'},s:[2,3,2,7],th:['lab','mago']},{id:'tanque',n:{es:'Tanque con cerebro',en:'Tank with a brain'},s:[2,5,2,6],th:['lab'],beh:'bubbles'},
  {id:'robot',n:{es:'Robot ayudante',en:'Robot helper'},s:[1,2,1,2],th:['lab','astro','gamer'],beh:'beep',anim:1},{id:'pizarra',n:{es:'Pizarra',en:'Chalkboard'},s:[1,1,3,6],th:['lab','astro','dino']},
  {id:'acuario',n:{es:'Acuario',en:'Aquarium'},s:[1,4,2,7],th:['acuario','pirata','spa'],beh:'bubbles',anim:1},{id:'tanquetiburon',n:{es:'Tanque con tiburón',en:'Shark tank'},s:[3,6,4,7],th:['acuario','pirata'],beh:'bubbles',anim:1},
  {id:'surf',n:{es:'Tabla de surf',en:'Surfboard'},s:[1,1,3,5],th:['acuario','spa','pirata']},{id:'pecera',n:{es:'Pecera',en:'Fishbowl'},s:[1,1,1,1],th:['acuario','abuela','mago'],anim:1},
  {id:'carnivora',n:{es:'Planta carnívora',en:'Carnivorous plant'},s:[1,2,1,2],th:['botanica','mago','vampiro'],beh:'chomp',anim:1},{id:'cactus',n:{es:'Cactus',en:'Cactus'},s:[1,1,1,1],th:['botanica','dino']},
  {id:'macetero',n:{es:'Jardinera con flores',en:'Flower planter'},s:[1,1,2,6],th:['botanica','abuela','granja']},{id:'invernadero',n:{es:'Invernadero portátil',en:'Portable greenhouse'},s:[3,6,3,7],th:['botanica']},
  {id:'arbolmaceta',n:{es:'Árbol en maceta',en:'Potted tree'},s:[2,5,2,5],th:['botanica','spa','realeza']},
  {id:'trono',n:{es:'Trono',en:'Throne'},s:[2,5,2,5],th:['realeza'],beh:'sparkle'},{id:'cofre',n:{es:'Cofre del tesoro',en:'Treasure chest'},s:[1,3,2,4],th:['realeza','pirata'],beh:'sparkle'},
  {id:'armadura',n:{es:'Armadura',en:'Suit of armour'},s:[1,2,2,2],th:['realeza','vampiro']},{id:'alfombraroja',n:{es:'Alfombra real',en:'Royal carpet'},s:[1,1,3,7],th:['realeza','pop']},
  {id:'camadosel',n:{es:'Cama con dosel',en:'Four-poster bed'},s:[3,5,4,6],th:['realeza','vampiro']},
  {id:'pelucas',n:{es:'Colección de pelucas de colores',en:'Rainbow wig collection'},s:[1,2,2,5],th:['pop','circo']},{id:'tocador',n:{es:'Tocador con bombillas',en:'Light-up vanity'},s:[1,1,2,4],th:['pop']},
  {id:'altavoz',n:{es:'Altavoz gigante',en:'Giant speaker'},s:[1,2,1,2],th:['pop','musico','gamer']},{id:'discoball',n:{es:'Bola de discoteca',en:'Disco ball'},s:[1,2,1,2],th:['pop'],beh:'sparkle',anim:1},
  {id:'mesadj',n:{es:'Mesa de DJ',en:'DJ deck'},s:[2,3,3,5],th:['pop'],anim:1},{id:'escenario',n:{es:'Escenario',en:'Stage'},s:[3,7,4,7],th:['pop','musico','circo']},
  {id:'caballo',n:{es:'Caballo',en:'Horse'},s:[2,4,3,6],th:['granja','realeza','circo'],beh:'poop'},{id:'balapaja',n:{es:'Bala de paja',en:'Hay bale'},s:[1,4,2,6],th:['granja']},
  {id:'gallinero',n:{es:'Gallinero',en:'Chicken coop'},s:[2,4,2,5],th:['granja'],beh:'cluck'},{id:'cerdo',n:{es:'Cerdito',en:'Piglet'},s:[1,1,2,2],th:['granja'],beh:'oink'},{id:'tractor',n:{es:'Minitractor',en:'Mini tractor'},s:[2,4,3,6],th:['granja']},
  {id:'elefante',n:{es:'Elefante',en:'Elephant'},s:[3,6,4,7],th:['circo'],beh:'trumpet',anim:1},{id:'jaulaperro',n:{es:'Jaula del perrazo',en:'Big dog crate'},s:[2,2,2,3],th:['circo','perros','granja'],beh:'bark',anim:1},
  {id:'canon',n:{es:'Cañón humano',en:'Human cannonball'},s:[1,2,3,4],th:['circo']},{id:'monociclo',n:{es:'Monociclo',en:'Unicycle'},s:[1,1,1,1],th:['circo']},{id:'camaelastica',n:{es:'Cama elástica',en:'Trampoline'},s:[3,6,3,6],th:['circo','juguetes'],beh:'boing'},
  {id:'consola',n:{es:'Videoconsola retro con tele',en:'Retro games console and TV'},s:[1,3,2,5],th:['gamer'],anim:1},{id:'recreativa',n:{es:'Máquina recreativa',en:'Arcade machine'},s:[1,2,2,2],th:['gamer'],beh:'beep',anim:1},
  {id:'sillagamer',n:{es:'Silla gamer',en:'Gaming chair'},s:[1,2,1,2],th:['gamer']},{id:'puf',n:{es:'Puf',en:'Beanbag'},s:[1,2,1,2],th:['gamer','pop','juguetes']},
  {id:'cajajuguetes',n:{es:'Caja de juguetes',en:'Toy box'},s:[1,2,2,3],th:['juguetes'],beh:'boing'},{id:'balancin',n:{es:'Caballito balancín',en:'Rocking horse'},s:[1,1,2,2],th:['juguetes']},
  {id:'casamunecas',n:{es:'Casa de muñecas',en:'Dolls\' house'},s:[2,2,2,3],th:['juguetes']},{id:'peluche',n:{es:'Osito de peluche gigante',en:'Giant teddy bear'},s:[2,5,2,6],th:['juguetes','abuela']},
  {id:'piscinabolas',n:{es:'Piscina de bolas',en:'Ball pit'},s:[3,6,3,7],th:['gamer','juguetes','circo','pop']},
  {id:'castillohinchable',n:{es:'Castillo hinchable',en:'Bouncy castle'},s:[4,7,4,7],th:['juguetes','circo'],beh:'boing'},
  {id:'jacuzzi',n:{es:'Jacuzzi',en:'Hot tub'},s:[2,5,2,7],th:['spa','realeza','pop'],beh:'bubbles',anim:1},{id:'camilla',n:{es:'Camilla de masaje',en:'Massage table'},s:[1,1,2,3],th:['spa']},
  {id:'sauna',n:{es:'Sauna portátil',en:'Portable sauna'},s:[2,4,3,6],th:['spa']},{id:'bonsai',n:{es:'Bonsái',en:'Bonsai'},s:[1,1,1,1],th:['spa','botanica']},
  {id:'canonpirata',n:{es:'Cañón pirata',en:'Pirate cannon'},s:[1,2,2,4],th:['pirata']},{id:'barcobotella',n:{es:'Barco en botella',en:'Ship in a bottle'},s:[1,1,2,2],th:['pirata','abuela']},
  {id:'loro',n:{es:'Loro en su jaula',en:'Parrot in a cage'},s:[1,2,1,2],th:['pirata','abuela'],beh:'squawk'},{id:'timon',n:{es:'Timón',en:'Ship\'s wheel'},s:[2,4,2,4],th:['pirata']},{id:'bote',n:{es:'Bote de remos',en:'Rowing boat'},s:[2,4,3,7],th:['pirata','acuario']},
  {id:'cohete',n:{es:'Cohete',en:'Rocket'},s:[2,4,4,7],th:['astro']},{id:'traje',n:{es:'Traje espacial',en:'Spacesuit'},s:[1,1,2,2],th:['astro']},{id:'telescopio',n:{es:'Telescopio',en:'Telescope'},s:[1,2,2,2],th:['astro','mago']},
  {id:'satelite',n:{es:'Antena parabólica',en:'Satellite dish'},s:[2,4,2,4],th:['astro']},{id:'meteorito',n:{es:'Meteorito',en:'Meteorite'},s:[2,4,2,5],th:['astro','dino'],anim:1},
  {id:'bateria',n:{es:'Batería',en:'Drum kit'},s:[2,4,2,4],th:['musico','pop']},{id:'arpa',n:{es:'Arpa',en:'Harp'},s:[1,2,2,2],th:['musico','realeza']},{id:'guitarras',n:{es:'Colección de guitarras',en:'Guitar collection'},s:[1,2,2,4],th:['musico','pop']},
  {id:'organo',n:{es:'Órgano tenebroso',en:'Spooky organ'},s:[2,3,3,6],th:['vampiro','musico']},
  {id:'hornopizza',n:{es:'Horno de pizza',en:'Pizza oven'},s:[2,4,2,4],th:['chef'],anim:1},{id:'neveragig',n:{es:'Nevera gigante',en:'Giant fridge'},s:[2,4,2,5],th:['chef']},{id:'ollas',n:{es:'Cocina con ollas',en:'Stove with pots'},s:[1,1,2,4],th:['chef']},
  {id:'ataud',n:{es:'Ataúd',en:'Coffin'},s:[1,1,2,3],th:['vampiro'],beh:'spooky'},{id:'candelabro',n:{es:'Candelabro',en:'Candelabra'},s:[1,1,1,1],th:['vampiro','mago'],anim:1},{id:'murcielagos',n:{es:'Jaula de murciélagos',en:'Bat cage'},s:[1,2,1,2],th:['vampiro'],anim:1},
  {id:'caldero',n:{es:'Caldero burbujeante',en:'Bubbling cauldron'},s:[1,4,1,4],th:['mago','vampiro'],beh:'bubbles',anim:1},{id:'bolacristal',n:{es:'Bola de cristal',en:'Crystal ball'},s:[1,1,1,1],th:['mago'],beh:'sparkle',anim:1},
  {id:'escobas',n:{es:'Escobas voladoras',en:'Flying brooms'},s:[1,1,2,3],th:['mago']},{id:'pociones',n:{es:'Estante de pociones',en:'Potion shelf'},s:[1,1,2,5],th:['mago','lab']},{id:'sombrero',n:{es:'Sombrero de mago gigante',en:'Giant wizard hat'},s:[2,4,2,4],th:['mago']},
  {id:'fosil',n:{es:'Fósil',en:'Fossil'},s:[2,5,2,6],th:['dino']},{id:'huevo',n:{es:'Huevo de dinosaurio',en:'Dinosaur egg'},s:[1,3,1,3],th:['dino'],beh:'boing'},
  {id:'casetaperro',n:{es:'Caseta del perro',en:'Doghouse'},s:[2,4,2,4],th:['perros']},{id:'camaperro',n:{es:'Cama de perro',en:'Dog bed'},s:[1,4,2,5],th:['perros']},{id:'huesos',n:{es:'Caja de huesos',en:'Box of bones'},s:[1,1,1,2],th:['perros','dino']},
];
const CATBY={}; CAT.forEach(e=>CATBY[e.id]=e);

/* formas no rectangulares */
const SHAPE_STYLES={
  sofaL:{es:'Sofá rinconera en {s}',en:'{s}-shaped corner sofa'}, lab:{es:'Mesa de laboratorio en {s}',en:'{s}-shaped lab bench'}, kitchen:{es:'Encimera en {s}',en:'{s}-shaped kitchen counter'},
  pool:{es:'Piscina hinchable en {s}',en:'{s}-shaped paddling pool'}, dino:{es:'Esqueleto de dinosaurio',en:'Dinosaur skeleton'}, deskL:{es:'Escritorio gamer en {s}',en:'{s}-shaped gaming desk'},
  hedge:{es:'Seto en {s} con maceta',en:'{s}-shaped potted hedge'}, train:{es:'Circuito de tren de juguete',en:'Toy train set'}, shelfL:{es:'Estantería en {s}',en:'{s}-shaped bookcase'}, crateL:{es:'Cajas en forma de {s}',en:'{s}-shaped stack of boxes'},
};
function drawMask(c,p,x,y,cs,cells){
  const set=new Set(cells.map(([a,b])=>a+','+b)), has=(a,b)=>set.has(a+','+b), st=p.style, col=p.col;
  const base={sofaL:shade(col,-0.3),lab:'#c9ccd2',kitchen:'#e2ddd0',pool:'#f3efe6',dino:'#d9c49a',deskL:'#4a3d33',hedge:'#3f7a35',train:'#5f9e3e',shelfL:C.woodD,crateL:C.card}[st]||C.card;
  for(const [a,b] of cells) R(c,x+a*cs,y+b*cs,cs,cs,base);
  const edges=(a,b)=>({t:!has(a,b-1),bo:!has(a,b+1),l:!has(a-1,b),r:!has(a+1,b)});
  for(const [a,b] of cells){ const px=x+a*cs, py=y+b*cs, e=edges(a,b), h=hash(a*7+p.seed,b*13), k=Math.max(2,Math.round(cs*0.3));
    if(st==='sofaL'){ R(c,px+(e.l?k:0),py+(e.t?k:0),cs-(e.l?k:0)-(e.r?k:0),cs-(e.t?k:0)-(e.bo?k:0),col); R(c,px+(e.l?k:0)+1,py+(e.t?k:0)+1,cs-(e.l?k:0)-(e.r?k:0)-2,1,shade(col,0.25)); }
    else if(st==='pool'){ const ins=2; R(c,px+(e.l?ins:0),py+(e.t?ins:0),cs-(e.l?ins:0)-(e.r?ins:0),cs-(e.t?ins:0)-(e.bo?ins:0),'#4fb3cf'); if(h<0.5) R(c,px+3,py+cs/2,cs-6,1,'#a8e6f5'); if(p.anim&&Math.floor(NOW()*3+h*5)%3===0) R(c,px+cs*h,py+cs*0.6,1,1,'#fff'); }
    else if(st==='lab'||st==='kitchen'){ R(c,px+1,py+1,cs-2,1,'#ffffff'); if(st==='lab'){ if(h<0.45) odisc(c,px+cs/2,py+cs/2,Math.max(2,Math.floor(cs/4)),RAINBOW[Math.floor(h*14)%7]); else if(h<0.6) box(c,px+3,py+3,cs-6,cs-6,C.black); }
      else { if(h<0.3){ box(c,px+2,py+2,cs-4,cs-4,C.metal); R(c,px+3,py+3,cs-6,cs-6,C.waterL); } else if(h<0.55) odisc(c,px+cs/2,py+cs/2,Math.max(2,Math.floor(cs/3)),C.metalL); else if(h<0.7) R(c,px+3,py+cs/2,cs-6,2,'#e0a23a'); } }
    else if(st==='deskL'){ if(h<0.4){ box(c,px+2,py+2,cs-4,Math.max(3,Math.floor(cs/3)),C.black); R(c,px+3,py+3,cs-6,1,['#57a7d9','#7ccf5b','#e06a9a'][Math.floor(h*10)%3]); } else if(h<0.6) R(c,px+2,py+cs/2,cs-4,2,'#8d93a0'); }
    else if(st==='hedge'){ for(let i=0;i<5;i++) disc(c,px+2+hash(i,a+b*9)*(cs-4),py+2+hash(b,i+a)*(cs-4),Math.max(1,Math.floor(cs/5)),i%2?'#5f9e3e':'#2f6a2c'); }
    else if(st==='train'){ /* rails below */ }
    else if(st==='shelfL'){ for(let i=1;i<cs-1;i+=2) { if(e.t) R(c,px+i,py+1,1,Math.max(2,Math.floor(cs/3)),BOOKS[(i+a+b)%7]); if(e.bo) R(c,px+i,py+cs-1-Math.max(2,Math.floor(cs/3)),1,Math.max(2,Math.floor(cs/3)),BOOKS[(i+a)%7]); } }
    else if(st==='crateL'){ SPR.caja(c,px,py,cs,cs); }
    if(st==='dino'||st==='train'){ const mid=Math.floor(cs/2); const rail=st==='dino'?'#f6f1e6':'#8d93a0';
      if(!e.r) R(c,px+mid,py+mid-1,cs,3,rail); if(!e.bo) R(c,px+mid-1,py+mid,3,cs,rail);
      if(st==='dino'){ R(c,px+mid-Math.floor(cs/3),py+mid,Math.floor(cs/3)*2,1,'#f6f1e6'); R(c,px+mid,py+mid-Math.floor(cs/3),1,Math.floor(cs/3)*2,'#f6f1e6'); }
      else { for(let i=2;i<cs;i+=3){ if(!e.r) R(c,px+mid+i,py+mid-2,1,5,'#7a5030'); if(!e.bo) R(c,px+mid-2,py+mid+i,5,1,'#7a5030'); } } }
  }
  if(st==='dino'){ const ends=cells.filter(([a,b])=>[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>has(a+dx,b+dy)).length===1); const sk=ends[0]||cells[0]; const px=x+sk[0]*cs+cs/2, py=y+sk[1]*cs+cs/2; odisc(c,px,py,Math.max(3,Math.floor(cs/2.6)),'#f6f1e6'); R(c,px-1,py-1,2,2,C.ol); R(c,px+1,py+2,3,1,C.ol); }
  if(st==='train'){ const tc=cells[Math.floor(NOW()*1.5)%cells.length]; const px=x+tc[0]*cs+cs/2, py=y+tc[1]*cs+cs/2; box(c,px-3,py-3,7,6,'#e8574b'); R(c,px-2,py-2,3,2,C.glassL); R(c,px+2,py-5,2,2,C.black); }
  for(const [a,b] of cells){ const px=x+a*cs, py=y+b*cs, e=edges(a,b); if(e.t) R(c,px,py,cs,1,C.ol); if(e.bo) R(c,px,py+cs-1,cs,1,C.ol); if(e.l) R(c,px,py,1,cs,C.ol); if(e.r) R(c,px+cs-1,py,1,cs,C.ol); }
  if(st==='deskL'){ for(const [a,b] of cells){ const px=x+a*cs, py=y+b*cs, e=edges(a,b); if(e.bo) for(let i=0;i<cs;i++) R(c,px+i,py+cs-2,1,1,RAINBOW[(a*cs+i+Math.floor(NOW()*10))%7]); } }
}

/* temas / inquilinos */
const THEMES=[
  {id:'abuela',t:{es:'la abuela Lola',en:'Grandma Lola'},env:'grass',roof:'#b5523f',sh:['shelfL','sofaL'],fl:['carpet','wood']},
  {id:'gym',t:{es:'Músculo Max',en:'Muscle Max'},env:'city',roof:'#5d6b8a',sh:['crateL'],fl:['rubber','wood']},
  {id:'lab',t:{es:'la Dra. Probeta',en:'Dr. Beaker'},env:'spooky',roof:'#4a5a6a',sh:['lab'],fl:['metal','tile']},
  {id:'acuario',t:{es:'Marina la buceadora',en:'Marina the diver'},env:'sand',roof:'#3f8f9a',sh:['pool'],fl:['bath','wood']},
  {id:'botanica',t:{es:'el señor Clorofila',en:'Mr Chlorophyll'},env:'forest',roof:'#5f8f3e',sh:['hedge'],fl:['wood','tile']},
  {id:'realeza',t:{es:'Su Majestad Panchito I',en:'King Panchito I'},env:'garden',roof:'#6b3f8a',sh:['sofaL'],fl:['checker','carpet']},
  {id:'pop',t:{es:'DJ Purpurina',en:'DJ Glitter'},env:'city',roof:'#c76b9a',sh:['sofaL'],fl:['checker','carpet']},
  {id:'granja',t:{es:'la granjera Rosi',en:'Farmer Rosie'},env:'farm',roof:'#a83a31',sh:['hedge','crateL'],fl:['wood','straw']},
  {id:'circo',t:{es:'el Gran Bombini',en:'The Great Bombini'},env:'grass',roof:'#e8574b',sh:['crateL'],fl:['wood','checker']},
  {id:'gamer',t:{es:'Pixel_Pro',en:'Pixel_Pro'},env:'city',roof:'#3a2b46',sh:['deskL'],fl:['carpet','metal']},
  {id:'juguetes',t:{es:'el abuelo Juguetes',en:'Grandpa Toys'},env:'snow',roof:'#e0a23a',sh:['train'],fl:['carpet','wood']},
  {id:'spa',t:{es:'Zen Zoe',en:'Zen Zoe'},env:'garden',roof:'#7a9a6a',sh:['pool'],fl:['wood','bath']},
  {id:'pirata',t:{es:'el capitán Patapalo',en:'Captain Pegleg'},env:'sand',roof:'#5e3c25',sh:['crateL'],fl:['wood','wood']},
  {id:'astro',t:{es:'la comandante Luna',en:'Commander Luna'},env:'snow',roof:'#8d93a0',sh:['lab'],fl:['metal','tile']},
  {id:'musico',t:{es:'el maestro Corchea',en:'Maestro Quaver'},env:'grass',roof:'#8a3c5a',sh:['shelfL'],fl:['wood','carpet']},
  {id:'chef',t:{es:'Chef Pimienta',en:'Chef Pepper'},env:'city',roof:'#c4504a',sh:['kitchen'],fl:['checker','tile']},
  {id:'vampiro',t:{es:'el conde Colmillo',en:'Count Fang'},env:'spooky',roof:'#3a2b46',sh:['shelfL'],fl:['stone','carpet']},
  {id:'mago',t:{es:'la maga Chispas',en:'Sparkles the Wizard'},env:'forest',roof:'#4a4ab0',sh:['shelfL'],fl:['stone','carpet']},
  {id:'dino',t:{es:'el profe Fósil',en:'Professor Fossil'},env:'sand',roof:'#b0894a',sh:['dino'],fl:['stone','wood']},
  {id:'perros',t:{es:'la señora Guau',en:'Mrs Woof'},env:'grass',roof:'#a0683a',sh:['sofaL'],fl:['wood','tile']},
];
const KINDS=[
  [{es:'la casita',en:'cottage'},{es:'el estudio',en:'studio'},{es:'la caravana',en:'caravan'},{es:'el piso',en:'flat'},{es:'la cabañita',en:'hut'}],
  [{es:'la casa',en:'house'},{es:'la cabaña',en:'cabin'},{es:'el loft',en:'loft'},{es:'el faro',en:'lighthouse'},{es:'la casa del árbol',en:'treehouse'}],
  [{es:'el chalet',en:'villa'},{es:'la casa de dos plantas',en:'two-storey house'},{es:'el molino',en:'windmill'},{es:'la casa del lago',en:'lake house'},{es:'el ático',en:'penthouse'}],
  [{es:'la mansión',en:'mansion'},{es:'el castillo',en:'castle'},{es:'el palacio',en:'palace'},{es:'la base secreta',en:'secret base'},{es:'el museo',en:'museum'}],
];
function houseName(li,k){ const th=THEMES[houseTheme(li,k)], kinds=KINDS[Math.min(3,Math.floor(li/2))], kd=kinds[(k+li)%kinds.length];
  if(LANG==='zh') return `${th.t.zh||th.t.en}的${kd.zh||kd.en}`;
  if(LANG==='en'){ const s=`${th.t.en}'s ${kd.en}`; return s.charAt(0).toUpperCase()+s.slice(1); }
  let ten=th.t.es; const de=ten.startsWith('el ')?'del '+ten.slice(3):'de '+ten; const s=`${kd.es} ${de}`; return s.charAt(0).toUpperCase()+s.slice(1); }
const houseTheme=(li,k)=>(k*2+li*3+(li%2))%THEMES.length;
function pickItem(a,b,theme,rng,used){
  const cands=[]; for(const e of CAT){ const [a0,a1,b0,b1]=e.s; if(a<a0||a>a1||b<b0||b>b1) continue; const themed=e.th!=='*'&&e.th.includes(theme); if(e.th!=='*'&&!themed) continue;
    let w=(e.w!=null?e.w:1)*(themed?5:1); if(used&&used[e.id]) w/=1+used[e.id]*1.5; cands.push([e,w]); }
  if(!cands.length) return CATBY[a===1&&b===1?'caja':'cajas'];
  let tot=cands.reduce((s,x)=>s+x[1],0), r=rng()*tot; for(const [e,w] of cands){ r-=w; if(r<=0) return e; } return cands[0][0]; }
/* ---------- frágiles ---------- */
Object.assign(SPR,{
  cuadro(c,x,y,W,H,it){ box(c,x,y,W,H,C.gold); R(c,x+1,y+1,W-2,1,'#ffe48a'); const ix=x+3, iy=y+3, iw=W-6, ih=H-6; R(c,ix-1,iy-1,iw+2,ih+2,C.goldD); const bgs=['#9fd3e8','#f3d9a8','#c9e0b0','#e8c0d8']; R(c,ix,iy,iw,ih,bgs[it.seed%4]);
    for(let i=0;i<Math.round(iw*ih/14);i++) R(c,ix+hash(i,it.seed)*(iw-3),iy+hash(it.seed,i)*(ih-2),3,1,RAINBOW[(i+it.seed)%7]); disc(c,ix+Math.round(iw*0.75),iy+Math.round(ih*0.3),Math.max(1,Math.floor(ih/5)),'#ffd23f');
    for(let i=0;i<iw;i++){ const hh=Math.round(ih*0.35*(1-Math.abs(i-iw*0.4)/(iw*0.6))); if(hh>0) R(c,ix+i,iy+ih-hh,1,hh,'#5f8f3e'); } },
  jarron(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; odisc(c,cx,cy,r,'#f6f6fb'); for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; R(c,cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2),1,1,'#3f6fc0'); }
    disc(c,cx,cy,Math.max(1,Math.round(r*0.55)),'#3f6fc0'); disc(c,cx,cy,Math.max(1,Math.round(r*0.3)),'#1e2a4a'); R(c,cx-Math.round(r*0.6),cy-Math.round(r*0.6),2,1,'#ffffff'); },
  cristaleria(c,x,y,W,H,it,ca,cb){ sbox(c,x,y,W,H,C.card,C.cardL,C.cardD); const n=Math.max(2,ca*2), m=Math.max(1,cb*2-1), gw=(W-4)/n, gh=(H-4)/m;
    for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const gx=Math.round(x+2+i*gw+gw/2), gy=Math.round(y+2+j*gh+gh/2), r=Math.max(1,Math.floor(Math.min(gw,gh)/2)-1); disc(c,gx,gy,r,'#d8f2ff'); disc(c,gx,gy,Math.max(0,r-1),'#9fd3e8'); R(c,gx-1,gy-1,1,1,'#fff'); } },
  espejo(c,x,y,W,H){ box(c,x,y,W,H,'#8a5d3b'); R(c,x+2,y+2,W-4,H-4,'#bfe0ea'); for(let i=0;i<W;i+=7) line(c,x+3+i,y+H-3,x+3+i+Math.min(H-6,W-6-i),y+3,'#ffffff'); R(c,x+2,y+2,W-4,1,'#e8f6fb'); },
  lamparaarana(c,x,y,W,H){ const cx=cx_(x,W), cy=cy_(y,H), r=Math.floor(mn(W,H)/2)-1; disc(c,cx,cy,r,'rgba(255,240,180,0.25)'); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; line(c,cx,cy,cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2),C.gold); R(c,cx+Math.cos(a)*(r-1)-1,cy+Math.sin(a)*(r-1)-1,2,3,i%2?'#d8f2ff':'#ffffff'); }
    odisc(c,cx,cy,Math.max(2,Math.round(r*0.35)),C.gold); R(c,cx-1,cy-1,2,2,'#fff3a0'); },
  vajilla(c,x,y,W,H,it,ca,cb){ box(c,x,y,W,H,'#c08a55'); for(let j=y+3;j<y+H-1;j+=4) R(c,x+1,j,W-2,1,'#a8743f'); const n=Math.max(2,ca*2), m=Math.max(1,cb); for(let i=0;i<n;i++) for(let k=0;k<m;k++){ const px=Math.round(x+(i+0.5)*W/n), py=Math.round(y+(k+0.5)*H/m), r=Math.max(2,Math.floor(Math.min(W/n,H/m)/2)-1); odisc(c,px,py,r,'#ffffff'); disc(c,px,py,Math.max(1,r-2),'#e8eef8'); R(c,px-r+1,py,1,1,'#3f6fc0'); R(c,px+r-1,py,1,1,'#3f6fc0'); } },
  trozos(c,x,y,W,H,it){ sbox(c,x,y,W,H,C.card,C.cardL,C.cardD); R(c,x+2,y+2,W-4,H-4,'#7a5030'); for(let i=0;i<Math.round(W*H/10);i++){ const sx=x+3+hash(i,it.seed)*(W-6), sy=y+3+hash(it.seed+1,i)*(H-6); R(c,sx,sy,2,1,i%3?'#d8f2ff':(i%2?'#f6f6fb':'#3f6fc0')); R(c,sx+1,sy+1,1,1,'#ffffff'); }
    line(c,x+2,y+2,x+W-3,y+H-3,'#e8574b',2); line(c,x+W-3,y+2,x+2,y+H-3,'#e8574b',2); },
});
CAT.push(
  {id:'cuadro',n:{es:'Cuadro de un pintor famoso',en:'Painting by a famous artist'},s:[1,2,2,3],th:'*',w:0.15,fr:1},
  {id:'jarron',n:{es:'Jarrón de porcelana china',en:'Chinese porcelain vase'},s:[1,2,1,2],th:'*',w:0.15,fr:1},
  {id:'cristaleria',n:{es:'Caja de copas de cristal',en:'Box of crystal glasses'},s:[1,2,1,3],th:'*',w:0.15,fr:1},
  {id:'espejo',n:{es:'Espejo antiguo',en:'Antique mirror'},s:[1,1,2,4],th:'*',w:0.12,fr:1},
  {id:'lamparaarana',n:{es:'Lámpara de araña de cristal',en:'Crystal chandelier'},s:[2,3,2,3],th:'*',w:0.12,fr:1},
  {id:'vajilla',n:{es:'Vajilla de la bisabuela',en:'Great-grandma\'s china'},s:[1,2,2,3],th:'*',w:0.15,fr:1},
);
CATBY.trozos={id:'trozos'}; CAT.forEach(e=>CATBY[e.id]=e);
['acuario','tanque','tanquetiburon','pecera','bolacristal','discoball'].forEach(id=>{ if(CATBY[id]) CATBY[id].fr=1; });
const RARE={
  caballo:{es:'hace caca cuando menos te lo esperas',en:'poops when you least expect it'}, elefante:{es:'barrita si lo levantas',en:'trumpets when you lift it'},
  jaulaperro:{es:'el perrazo ladra a todo el que pasa',en:'the big dog barks at everyone'}, carnivora:{es:'muerde a quien se acerca',en:'bites anyone who gets close'},
  tanque:{es:'el cerebro todavía está pensando',en:'the brain is still thinking'}, tanquetiburon:{es:'el tiburón está de muy mal humor',en:'the shark is in a very bad mood'},
  acuario:{es:'los peces se marean si corres',en:'the fish get seasick if you run'}, robot:{es:'dice «bip bup» sin parar',en:'says "beep boop" non-stop'}, pelucas:{es:'siete pelucas de siete colores',en:'seven wigs in seven colours'},
  trono:{es:'solo para culos reales',en:'for royal bottoms only'}, loro:{es:'repite todo lo que dices',en:'repeats everything you say'}, ataud:{es:'el conde está echándose la siesta dentro',en:'the count is napping inside'},
  caldero:{es:'la sopa de la maga hace blub blub',en:'the wizard\'s soup goes blub blub'}, bolacristal:{es:'dice que vas a acertar todas',en:'predicts you\'ll get them all right'}, discoball:{es:'brilla aunque no haya fiesta',en:'sparkles even with no party'},
  recreativa:{es:'tiene el récord de la abuela',en:'grandma holds the high score'}, castillohinchable:{es:'hay que desinflarlo… o no',en:'should be deflated… or not'}, piscinabolas:{es:'¡10 000 bolas de colores!',en:'10,000 coloured balls!'},
  cohete:{es:'cuenta atrás desactivada (eso esperamos)',en:'countdown switched off (we hope)'}, meteorito:{es:'todavía está calentito',en:'still a bit warm'}, huevo:{es:'¿se ha movido?',en:'did it just move?'},
  cerdo:{es:'no quiere bañarse',en:'refuses to take a bath'}, gallinero:{es:'seis gallinas cotillas',en:'six nosy hens'}, cofre:{es:'lleno de monedas de chocolate',en:'full of chocolate coins'},
  armadura:{es:'¿hay alguien dentro?',en:'is anyone in there?'}, murcielagos:{es:'duermen boca abajo',en:'they sleep upside down'}, sombrero:{es:'a veces sale un conejo',en:'sometimes a rabbit pops out'},
  peluche:{es:'pesa más que tú',en:'heavier than you'}, canon:{es:'para lanzar artistas de circo',en:'for launching circus stars'}, camaelastica:{es:'imposible no saltar',en:'impossible not to bounce'},
  jacuzzi:{es:'con el agua todavía caliente',en:'the water is still hot'}, ringboxeo:{es:'campeón de los pesos pluma',en:'featherweight champion\'s ring'}, pizarra:{es:'alguien escribió 6 × 7 = 42',en:'someone wrote 6 × 7 = 42'},
  rascador:{es:'con un gato que no quiere bajarse',en:'with a cat that won\'t get off'}, tractor:{es:'huele a granja',en:'smells like a farm'}, sauna:{es:'aún sale vapor',en:'still steaming'},
  invernadero:{es:'con tomates gigantes',en:'with giant tomatoes'}, escenario:{es:'con focos de estrella del rock',en:'with rock-star spotlights'}, mesadj:{es:'los discos siguen girando',en:'the records are still spinning'},
  telescopio:{es:'apunta a la casa del vecino',en:'points at the neighbour\'s house'}, traje:{es:'huele a espacio',en:'smells like outer space'}, fosil:{es:'tiene 65 millones de años',en:'65 million years old'},
  organo:{es:'solo toca canciones tenebrosas',en:'only plays spooky tunes'}, hornopizza:{es:'todavía hay una pizza dentro',en:'there\'s still a pizza inside'}, neveragig:{es:'cabe una vaca entera',en:'fits a whole cow'},
  candelabro:{es:'las velas no se apagan nunca',en:'the candles never go out'}, escobas:{es:'intentan salir volando',en:'they keep trying to fly off'}, cuadro:{es:'vale más que la casa',en:'worth more than the house'},
  jarron:{es:'tiene 500 años',en:'500 years old'}, lamparaarana:{es:'200 cristalitos que tintinean',en:'200 tinkling crystals'}, vajilla:{es:'nadie la ha usado nunca',en:'nobody has ever used it'},
};
Object.entries(RARE).forEach(([id,r])=>{ if(CATBY[id]) CATBY[id].r=r; });
