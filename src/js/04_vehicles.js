/* =====================================================================
   VEHÍCULOS (vista cenital, mirando a la izquierda)
   ===================================================================== */
const VEH={
  van:{body:'#ece6da',dark:'#bdb3a2',accent:'#3f7fc0',integrated:true,len:56,wid:26},
  van2:{body:'#dfe6ea',dark:'#a9b4bb',accent:'#e0703a',integrated:true,len:66,wid:28},
  box:{body:'#f1c64a',dark:'#c69a2a',cab:'#ece6da',accent:'#2f2a3a',len:82,wid:32},
  truck:{body:'#e8743b',dark:'#b5522a',cab:'#ece6da',accent:'#f7ecd6',len:96,wid:34},
  big:{body:'#3fa08f',dark:'#2b7268',cab:'#ece6da',accent:'#ffd23f',len:112,wid:36},
  semi:{body:'#c94b45',dark:'#94332f',cab:'#3e5f9a',accent:'#f7ecd6',len:140,wid:36},
  mega:{body:'#3a3446',dark:'#25202e',cab:'#2d2733',accent:'#ff9a4a',len:156,wid:40,flames:true},
  megatrailer:{body:'#7a3fa0',dark:'#55287a',cab:'#2d2733',accent:'#ffd23f',len:206,wid:40,flames:true,trailer:true},
};
/* geometría: o.open → a partir de casillas; si no, del tamaño exterior */
function vehGeom(type,o={}){
  const V=VEH[type];
  if(o.open){ const t=o.t, cs=o.cs, H=Math.max(...o.bays.map(b=>b.H)); const wid=H*cs+2*t; const cl=o.cl||Math.round(clamp(wid*0.42,18,36)); const gap=V.integrated?0:(type==='semi'||V.trailer||type==='mega'?4:2);
    let x0=cl+gap; const segs=o.bays.map((b,i)=>{ const s={x0,len:b.W*cs+2*t,W:b.W,H:b.H}; x0+=s.len+6; return s; }); const len=segs[segs.length-1].x0+segs[segs.length-1].len; return {cl,gap,segs,len,wid}; }
  const len=o.len||V.len, wid=o.wid||V.wid, cl=Math.round(clamp(wid*0.75,16,32)), gap=V.integrated?0:(type==='semi'||V.trailer||type==='mega'?4:2);
  const rest=len-cl-gap; let segs; if(V.trailer){ const a=Math.round((rest-6)*0.53); segs=[{x0:cl+gap,len:a},{x0:cl+gap+a+6,len:rest-a-6}]; } else segs=[{x0:cl+gap,len:rest}];
  return {cl,gap,segs,len,wid}; }

function drawCargoRoof(c,V,kx,y,kl,wid){
  box(c,kx,y,kl,wid,V.body); R(c,kx+1,y+1,kl-2,1,shade(V.body,0.25)); R(c,kx+1,y+wid-2,kl-2,1,V.dark);
  for(let i=kx+5;i<kx+kl-3;i+=5) R(c,i,y+2,1,wid-4,V.dark);
  R(c,kx+2,y+Math.round(wid/2)-1,kl-4,3,V.accent); R(c,kx+kl-3,y+1,1,wid-2,V.dark);
  if(V.flames){ for(let i=0;i<5;i++){ const fx=kx+4+i*6; R(c,fx,y+3,4,2,'#ff9a4a'); R(c,fx+1,y+5,3,2,'#ffd23f'); R(c,fx,y+wid-5,4,2,'#ff9a4a'); R(c,fx+1,y+wid-7,3,2,'#ffd23f'); } }
}
/* o: {open,t,cs,bays,doors(0..1),roofA,rearOpen,cl} */
function drawVehicle(c,type,x,y,o={}){
  const V=VEH[type]; x=Math.round(x); y=Math.round(y);
  const g=vehGeom(type,o), cl=g.cl, wid=g.wid, len=g.len;
  const cabCol=V.integrated?V.body:V.cab, cabW=V.integrated?wid:wid-4, cabY=y+Math.round((wid-cabW)/2);
  c.fillStyle='rgba(0,0,0,0.28)'; c.fillRect(x+3,y+3,len,wid);
  const wheel=wx=>{ const ww=wid>=38?9:7; R(c,wx,y-1,ww,2,'#1e1a22'); R(c,wx,y+wid-1,ww,2,'#1e1a22'); if(wid>=38){ R(c,wx+3,y-1,2,1,C.metalL); R(c,wx+3,y+wid,2,1,C.metalL); } };
  wheel(x+4); for(const s of g.segs){ wheel(x+s.x0+s.len-12); if(s.len>60) wheel(x+s.x0+s.len-22); }
  for(let i=0;i<g.segs.length;i++){ const s=g.segs[i], kx=x+s.x0, kl=s.len, last=i===g.segs.length-1;
    if(i>0) R(c,kx-6,y+Math.round(wid/2)-1,6,2,'#2d2733');
    if(o.open){ const t=o.t, cs=o.cs, W=s.W, H=s.H, fy=y+t+Math.floor((wid-2*t-H*cs)/2);
      R(c,kx,y,kl,wid,C.ol); R(c,kx+1,y+1,kl-1-(last?0:1),wid-2,V.body); R(c,kx+1,y+1,kl-2,1,shade(V.body,0.25));
      const bx=kx+t; R(c,bx,fy,W*cs+(last?t:0),H*cs,'#8f949d');
      for(let a=0;a<W;a++) for(let b=0;b<H;b++){ R(c,bx+a*cs+Math.floor(cs/2)-1,fy+b*cs+Math.floor(cs/2),1,1,'#a3a8b1'); R(c,bx+a*cs+Math.floor(cs/2)+1,fy+b*cs+Math.floor(cs/2)-1,1,1,'#a3a8b1'); }
      for(let a=0;a<=W;a++) R(c,bx+a*cs,fy,1,H*cs,'#6e737d'); for(let b=0;b<=H;b++) R(c,bx,fy+b*cs,W*cs,1,'#6e737d'); R(c,bx,fy,W*cs,1,'#5a5f69');
      if(last){ const d=o.doors==null?1:o.doors, rx=kx+kl;
        if(d<0.05){ R(c,rx-t,y,t,wid,C.ol); R(c,rx-t+1,y+1,t-2,wid-2,V.dark); }
        else { const dl=Math.round(Math.floor(wid*0.32)*d); R(c,rx,y,dl,3,C.ol); R(c,rx,y+1,dl-1,1,V.dark); R(c,rx,y+wid-3,dl,3,C.ol); R(c,rx,y+wid-2,dl-1,1,V.dark);
          if(d<1){ const half=Math.floor(wid/2)-Math.round(Math.floor(wid/2)*d); R(c,rx-2,y,2,half,V.dark); R(c,rx-2,y+wid-half,2,half,V.dark); } } }
      if(o.roofA>0){ c.globalAlpha=o.roofA; drawCargoRoof(c,V,kx,y,kl,wid); c.globalAlpha=1; }
    } else { drawCargoRoof(c,V,kx,y,kl,wid); if(last&&o.rearOpen){ R(c,kx+kl,y,7,2,C.ol); R(c,kx+kl,y+wid-2,7,2,C.ol); } }
  }
  if(g.gap>2) R(c,x+cl,y+Math.round(wid/2)-1,g.gap,2,'#2d2733');
  box(c,x,cabY,cl+(V.integrated?1:0),cabW,cabCol);
  R(c,x+1,cabY+1,cl-1,1,shade(cabCol,0.3));
  const ws=Math.max(4,Math.round(cl*0.3));
  R(c,x+2,cabY+2,ws,cabW-4,C.glass); R(c,x+3,cabY+3,1,cabW-7,C.glassL);
  R(c,x+3+ws,cabY+3,cl-ws-6,cabW-6,shade(cabCol,-0.1)); R(c,x+4+ws,cabY+4,cl-ws-8,1,shade(cabCol,0.25));
  if(V.flames){ for(let i=0;i<3;i++){ R(c,x+ws+5+i*4,cabY+3,3,2,'#ff9a4a'); R(c,x+ws+5+i*4,cabY+cabW-5,3,2,'#ff9a4a'); } R(c,x+cl-4,cabY-3,2,4,C.metalL); R(c,x+cl-4,cabY+cabW-1,2,4,C.metalL); }
  R(c,x+4,cabY-2,2,2,'#2d2733'); R(c,x+4,cabY+cabW,2,2,'#2d2733');
  R(c,x,cabY+2,1,2,'#ffe9a0'); R(c,x,cabY+cabW-4,1,2,'#ffe9a0'); R(c,x-1,cabY+4,1,cabW-8,'#3a3440');
  if(V.integrated) R(c,x+cl,y+Math.round(wid/2)-1,1,2,V.accent);
}
