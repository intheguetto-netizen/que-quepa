/* =====================================================================
   AUDIO — 9 pistas de "música de gimnasio" procedurales + efectos
   ===================================================================== */
const mtof=m=>440*Math.pow(2,(m-69)/12);
const _=null;
/* pista: acordes relativos a la tónica; patrones de 16 pasos */
const TRACKS=[
  {name:'Menú',bpm:108,root:60,ch:[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2]],kick:'x...x...x...x...',clap:'....x.......x...',hat:'..x...x...x...x.',bass:'0..0..0.0.8.0..5',bw:'sawtooth',bc:500,arp:'0.1.2.1.0.1.2.3.',aw:'triangle',ag:0.05},
  {name:'Calentamiento',bpm:118,root:65,ch:[[0,4,7],[-5,-1,2],[-3,0,4],[-7,-3,0]],kick:'x...x...x...x...',clap:'....x.......x...',hat:'xxxxxxxxxxxxxxxx',ohat:'..x...x...x...x.',bass:'..0...0...0...0.',bw:'square',bc:700,arp:'0120012001200120',aw:'square',ag:0.03,
    lead:[12,_,14,_,16,_,_,12,_,_,9,_,12,_,_,_,7,_,9,_,12,_,14,_,12,_,_,_,_,_,_,_],lw:'triangle'},
  {name:'Cardio disco',bpm:124,root:62,ch:[[0,3,7,10],[5,9,12],[0,3,7,10],[5,9,12]],kick:'x...x...x...x...',clap:'....x.......x...',hat:'x.x.x.x.x.x.x.x.',ohat:'..x...x...x...x.',bass:'0.8.0.8.0.8.0.8.',bw:'sawtooth',bc:900,arp:'0...1...2...1...',aw:'sawtooth',ag:0.03,pad:1,
    lead:[7,_,_,10,_,12,_,_,10,_,7,_,5,_,_,_,7,_,_,10,_,12,_,15,_,14,_,12,_,10,_,_],lw:'square'},
  {name:'Pesas',bpm:128,root:57,ch:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],kick:'x...x...x...x...',clap:'....x.......x...',hat:'..x...x...x...x.',bass:'..00..00..00..08',bw:'sawtooth',bc:520,arp:'01210212',aw:'square',ag:0.03,pad:1},
  {name:'Zumba',bpm:120,root:55,ch:[[0,4,7],[5,9,12],[7,11,14],[5,9,12]],kick:'x...x...x...x...',clap:'...x..x....x..x.',hat:'..x...x...x...x.',perc:'x.xx.x.xx.x.x.xx',bass:'0..0..0.0..5..8.',bw:'triangle',bc:900,arp:'',
    lead:[7,_,9,7,_,4,_,2,4,_,_,7,_,_,_,_,12,_,11,9,_,7,_,4,7,_,_,_,_,_,_,_],lw:'triangle'},
  {name:'Spinning',bpm:130,root:52,ch:[[0,3,7],[-4,0,3],[-2,2,5],[0,3,7]],kick:'x...x...x...x...',clap:'....x.......x...',hat:'xxxxxxxxxxxxxxxx',bass:'0000000000000000',bw:'sawtooth',bc:420,arp:'0120',aw:'sawtooth',ag:0.03,pad:1,
    lead:[12,_,_,_,10,_,_,_,7,_,_,_,5,_,7,_,12,_,_,_,15,_,_,_,14,_,12,_,10,_,_,_],lw:'square'},
  {name:'Aeróbic 80',bpm:126,root:62,ch:[[0,4,7],[4,7,11],[5,9,12],[7,11,14]],kick:'x...x...x...x...',clap:'....x.......x...',hat:'x.x.x.x.x.x.x.x.',bass:'0.0.8.0.0.0.8.0.',bw:'square',bc:800,arp:'0.2.1.2.',aw:'square',ag:0.025,
    lead:[14,_,16,_,18,_,16,14,_,11,_,9,_,11,14,_,18,_,21,_,19,18,_,16,14,_,_,_,_,_,_,_],lw:'square'},
  {name:'Crossfit',bpm:136,root:48,ch:[[0,3,7],[5,8,12],[-4,0,3],[-5,-1,2]],kick:'x.....x...x.....',clap:'....x.......x...',hat:'xxxxxxxxxxxxxxxx',perc:'.......x.......x',bass:'0..0..0...0.0.3.',bw:'sawtooth',bc:650,arp:'0123',aw:'square',ag:0.025,pad:1},
  {name:'Jefe final',bpm:140,root:57,ch:[[0,3,7],[-4,0,3],[-7,-4,0],[-5,-1,2]],kick:'x...x...x...x..x',clap:'....x.......x...',hat:'xxxxxxxxxxxxxxxx',ohat:'..x...x...x...x.',bass:'0.0.0.0.0.0.0.8.',bw:'sawtooth',bc:700,arp:'0123',aw:'sawtooth',ag:0.03,pad:1,
    lead:[12,_,_,15,_,_,19,_,17,_,15,_,14,_,12,_,11,_,_,14,_,_,17,_,16,_,_,_,11,_,_,_],lw:'square'},
];
const AU={ctx:null,musicOn:true,playing:false,step:0,next:0,timer:null,track:TRACKS[0],pending:null,
  init(){ try{
    if(this.ctx){ if(this.ctx.state==='suspended') this.ctx.resume(); return; }
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    const c=this.ctx=new AC();
    const comp=c.createDynamicsCompressor(); comp.threshold.value=-12; comp.ratio.value=4; comp.connect(c.destination);
    this.mus=c.createGain(); this.mus.gain.value=this.musicOn?0.3:0; this.mus.connect(comp);
    this.duck=c.createGain(); this.duck.connect(this.mus);
    this.sfxG=c.createGain(); this.sfxG.gain.value=0.5; this.sfxG.connect(comp);
    const b=c.createBuffer(1,c.sampleRate,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; this.noise=b;
    this.start();
  }catch(e){ this.ctx=null; } },
  start(){ if(!this.ctx||this.playing) return; this.playing=true; this.step=0; this.next=this.ctx.currentTime+0.1; this.timer=setInterval(()=>this.sched(),25); },
  play(i){ const tr=TRACKS[i]||TRACKS[0]; if(tr===this.track&&!this.pending) return; this.pending=tr; },
  toggle(){ this.musicOn=!this.musicOn; if(this.mus) this.mus.gain.setTargetAtTime(this.musicOn?0.3:0,this.ctx.currentTime,0.05); return this.musicOn; },
  sched(){ const c=this.ctx; if(!c) return; if(c.state!=='running'){ this.next=c.currentTime+0.05; return; }
    while(this.next<c.currentTime+0.12){ if(this.pending&&this.step%16===0){ this.track=this.pending; this.pending=null; this.step=0; } this.playStep(this.step,this.next); this.next+=60/this.track.bpm/4; this.step++; } },
  playStep(s,t){ const T=this.track, bar=Math.floor(s/16), st=s%16, chord=T.ch[bar%T.ch.length], sec=Math.floor(bar/8)%4, spb=60/T.bpm/4;
    const breakdown=sec===2&&bar%8<2;
    if(T.kick[st]==='x'&&!breakdown) this.kick(t);
    if(T.clap[st]==='x') this.clap(t);
    if(T.hat[st]==='x') this.noiseHit(t,'highpass',7500,0.7,0.05,0.025);
    if(T.ohat&&T.ohat[st]==='x') this.noiseHit(t,'highpass',6500,0.7,0.12,0.09);
    if(T.perc&&T.perc[st]==='x') this.tone(T.name==='Zumba'?800:1600,t,0.05,'square',0.06,3000);
    const bc=T.bass[st]; if(bc&&bc!=='.'&&!breakdown){ const off=bc==='0'?0:bc==='5'?7:bc==='8'?12:bc==='3'?3:0; const m=T.root+chord[0]+off-24; this.tone(mtof(m),t,spb*1.6,T.bw,0.22,T.bc,this.duck); if(m>40) this.tone(mtof(m-12),t,spb*1.6,'sine',0.18,300,this.duck); }
    if(st===0&&T.pad) this.pad(chord.map(x=>T.root+x),t,16*spb*0.96);
    if(T.arp&&sec>=1){ const ch=T.arp[st%T.arp.length]; if(ch&&ch!=='.'){ const i=Number(ch); const n=i>=chord.length?chord[0]+12:chord[i]; this.tone(mtof(T.root+n+12),t,0.09,T.aw,T.ag,2600); } }
    if(T.lead&&sec>=2){ const n=T.lead[(bar%2)*16+st]; if(n!=null) this.tone(mtof(T.root+n),t,spb*2.2,T.lw,0.05,3200); }
    if(bar%8===7&&st>=8) this.noiseHit(t,'bandpass',2000+(st-8)*600,1,0.03+(st-8)*0.012,0.06);
  },
  kick(t){ const c=this.ctx,o=c.createOscillator(),g=c.createGain(); o.type='sine'; o.frequency.setValueAtTime(160,t); o.frequency.exponentialRampToValueAtTime(42,t+0.13);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.9,t+0.004); g.gain.exponentialRampToValueAtTime(0.001,t+0.3); o.connect(g); g.connect(this.mus); o.start(t); o.stop(t+0.32);
    const d=this.duck.gain; d.cancelScheduledValues(t); d.setValueAtTime(0.25,t); d.linearRampToValueAtTime(1,t+0.2); },
  noiseHit(t,type,freq,q,gain,dec,dest){ const c=this.ctx,s=c.createBufferSource(); s.buffer=this.noise; const f=c.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q; const g=c.createGain();
    g.gain.setValueAtTime(gain,t); g.gain.exponentialRampToValueAtTime(0.001,t+dec); s.connect(f); f.connect(g); g.connect(dest||this.mus); s.start(t,Math.random()*0.5); s.stop(t+dec+0.02); },
  clap(t){ [0,0.012,0.024].forEach(o=>this.noiseHit(t+o,'bandpass',1400,0.9,0.3,0.08)); this.noiseHit(t+0.03,'bandpass',1200,0.7,0.22,0.17); },
  tone(freq,t,dur,type,gain,cut,dest){ const c=this.ctx,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(); o.type=type; o.frequency.setValueAtTime(freq,t); f.type='lowpass'; f.frequency.value=cut;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(gain,t+0.008); g.gain.exponentialRampToValueAtTime(0.0008,t+dur); o.connect(f); f.connect(g); g.connect(dest||this.mus); o.start(t); o.stop(t+dur+0.03); return o; },
  sweep(f0,f1,t,dur,type,gain,cut,dest){ const c=this.ctx,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+dur); f.type='lowpass'; f.frequency.value=cut;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(gain,t+0.02); g.gain.exponentialRampToValueAtTime(0.001,t+dur); o.connect(f); f.connect(g); g.connect(dest); o.start(t); o.stop(t+dur+0.05); return o; },
  pad(ch,t,d){ const c=this.ctx; ch.forEach(m=>{ const o=c.createOscillator(),fl=c.createBiquadFilter(),g=c.createGain(); o.type='sawtooth'; o.frequency.value=mtof(m); o.detune.value=(Math.random()-0.5)*14; fl.type='lowpass'; fl.frequency.value=900;
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.025,t+0.08); g.gain.setValueAtTime(0.025,t+d-0.15); g.gain.linearRampToValueAtTime(0.0001,t+d); o.connect(fl); fl.connect(g); g.connect(this.duck); o.start(t); o.stop(t+d+0.05); }); },
  sfx(n){ if(!this.ctx) return; const t=this.ctx.currentTime+0.01, d=this.sfxG; try{ switch(n){
    case 'click': this.tone(1200,t,0.05,'square',0.12,4000,d); break;
    case 'pick': this.tone(520,t,0.07,'square',0.16,3000,d); this.tone(780,t+0.06,0.09,'square',0.16,3000,d); break;
    case 'lift': this.sweep(200,420,t,0.25,'square',0.15,2000,d); break;
    case 'place': this.tone(200,t,0.12,'triangle',0.45,1200,d); this.noiseHit(t,'lowpass',700,0.7,0.25,0.08,d); break;
    case 'bad': this.tone(180,t,0.14,'square',0.18,1200,d); this.tone(130,t+0.13,0.2,'square',0.18,1000,d); break;
    case 'good': [660,880,1320].forEach((f,i)=>this.tone(f,t+i*0.07,0.12,'square',0.15,4000,d)); break;
    case 'horn': for(const o of [0,0.22]){ this.tone(392,t+o,0.17,'square',0.17,1800,d); this.tone(494,t+o,0.17,'square',0.12,1800,d); } break;
    case 'win': [523,659,784,1047,784,1047].forEach((f,i)=>this.tone(f,t+i*0.1,0.16,'square',0.15,5000,d)); break;
    case 'finale': [392,392,392,523,0,659,523,659,784,0,1047,988,1047].forEach((f,i)=>{ if(f) { this.tone(f,t+i*0.13,0.2,'square',0.14,5000,d); this.tone(f/2,t+i*0.13,0.2,'triangle',0.15,2000,d); } }); for(let i=0;i<6;i++) this.noiseHit(t+1.8+i*0.25,'bandpass',800+i*300,0.6,0.25,0.4,d); break;
    case 'rot': this.tone(900,t,0.05,'triangle',0.25,4000,d); this.tone(1200,t+0.04,0.05,'triangle',0.25,4000,d); break;
    case 'drop': this.tone(300,t,0.08,'triangle',0.3,1500,d); break;
    case 'tick': this.tone(880,t,0.09,'square',0.15,3000,d); break;
    case 'go': this.tone(1320,t,0.35,'square',0.16,5000,d); break;
    case 'step': this.tone(140+Math.random()*30,t,0.03,'triangle',0.06,600,d); break;
    case 'stairs': [500,600,700].forEach((f,i)=>this.tone(f,t+i*0.05,0.05,'triangle',0.15,3000,d)); break;
    case 'bark': for(const o of [0,0.22]){ this.sweep(520,260,t+o,0.12,'sawtooth',0.3,1800,d); this.noiseHit(t+o,'bandpass',900,1,0.25,0.08,d); } break;
    case 'trumpet': { const o=this.sweep(260,520,t,0.7,'sawtooth',0.28,2400,d); const l=this.ctx.createOscillator(), lg=this.ctx.createGain(); l.frequency.value=9; lg.gain.value=18; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+0.75); break; }
    case 'plop': this.sweep(300,60,t,0.18,'sine',0.5,800,d); this.noiseHit(t+0.05,'lowpass',400,0.7,0.2,0.1,d); break;
    case 'chomp': this.noiseHit(t,'bandpass',1500,2,0.4,0.05,d); this.noiseHit(t+0.09,'bandpass',1200,2,0.4,0.05,d); break;
    case 'squawk': this.sweep(1600,900,t,0.15,'square',0.15,4000,d); this.sweep(1700,1000,t+0.18,0.15,'square',0.15,4000,d); break;
    case 'oink': this.sweep(300,220,t,0.2,'sawtooth',0.2,900,d); break;
    case 'cluck': for(let i=0;i<3;i++) this.sweep(900,600,t+i*0.08,0.06,'square',0.12,2500,d); break;
    case 'beep': this.tone(1200,t,0.06,'square',0.12,5000,d); this.tone(900,t+0.08,0.06,'square',0.12,5000,d); break;
    case 'boing': this.sweep(200,700,t,0.25,'sine',0.35,2000,d); break;
    case 'bubbles': for(let i=0;i<4;i++) this.sweep(400+Math.random()*400,900,t+i*0.06,0.05,'sine',0.12,3000,d); break;
    case 'sparkle': [1568,2093,2637].forEach((f,i)=>this.tone(f,t+i*0.05,0.12,'triangle',0.1,8000,d)); break;
    case 'spooky': this.sweep(300,180,t,0.9,'triangle',0.2,1200,d); this.sweep(310,185,t,0.9,'triangle',0.15,1200,d); break;
    case 'sneeze': this.noiseHit(t,'bandpass',2500,0.8,0.15,0.12,d); this.noiseHit(t+0.15,'highpass',3000,0.6,0.35,0.15,d); break;
    case 'scrape': { const c=this.ctx,src=c.createBufferSource(); src.buffer=this.noise; const f=c.createBiquadFilter(); f.type='bandpass'; f.Q.value=6; f.frequency.setValueAtTime(380,t); f.frequency.linearRampToValueAtTime(720,t+0.25); f.frequency.linearRampToValueAtTime(300,t+0.6);
      const g=c.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.6,t+0.05); g.gain.setValueAtTime(0.5,t+0.45); g.gain.exponentialRampToValueAtTime(0.001,t+0.7); const l=c.createOscillator(), lg=c.createGain(); l.frequency.value=23; lg.gain.value=0.35; l.connect(lg); lg.connect(g.gain);
      src.connect(f); f.connect(g); g.connect(d); src.start(t); src.stop(t+0.75); l.start(t); l.stop(t+0.75); this.sweep(90,70,t,0.5,'sawtooth',0.12,300,d); break; }
    case 'creak': { const o=this.sweep(180,120,t,0.55,'sawtooth',0.12,900,d); const l=this.ctx.createOscillator(), lg=this.ctx.createGain(); l.frequency.value=14; lg.gain.value=25; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+0.6); break; }
    case 'reverse': for(let i=0;i<3;i++) this.tone(1050,t+i*0.3,0.16,'square',0.12,4000,d); break;
    case 'clink': [2400,3100,2800].forEach((f,i)=>this.tone(f,t+i*0.06,0.18,'sine',0.12,9000,d)); break;
    case 'crack': this.noiseHit(t,'highpass',3500,1,0.45,0.06,d); this.tone(2600,t,0.05,'square',0.08,8000,d); break;
    case 'crash': this.noiseHit(t,'highpass',2000,0.6,0.6,0.5,d); for(let i=0;i<9;i++) this.tone(1800+Math.random()*3000,t+Math.random()*0.35,0.12,'sine',0.09,9000,d); break;
    case 'warn': for(let i=0;i<3;i++){ this.tone(880,t+i*0.16,0.07,'square',0.12,4000,d); this.tone(660,t+i*0.16+0.08,0.07,'square',0.12,4000,d); } break;
    case 'grunt': this.sweep(160,95,t,0.22,'sawtooth',0.16,500,d); break;
    case 'whoosh': this.noiseHit(t,'bandpass',900,0.8,0.18,0.18,d); break;
    case 'thud': this.sweep(120,45,t,0.25,'sine',0.6,600,d); this.noiseHit(t,'lowpass',300,0.7,0.35,0.15,d); break;
    case 'chime': [988,1319].forEach((f,i)=>this.tone(f,t+i*0.08,0.25,'triangle',0.12,6000,d)); break;
    case 'cheer': { const c=this.ctx,src=c.createBufferSource(); src.buffer=this.noise; src.loop=true; const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1100; f.Q.value=0.5; const g=c.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.25,t+0.4); g.gain.exponentialRampToValueAtTime(0.001,t+2.4); src.connect(f); f.connect(g); g.connect(d); src.start(t); src.stop(t+2.5); for(let i=0;i<6;i++) this.sweep(900+Math.random()*600,1400+Math.random()*600,t+0.2+i*0.25,0.2,'triangle',0.05,4000,d); break; }
    case 'engine': { const c=this.ctx,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter(); o.type='sawtooth'; o.frequency.setValueAtTime(45,t); o.frequency.linearRampToValueAtTime(95,t+1.4); f.type='lowpass'; f.frequency.value=380; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.35,t+0.1); g.gain.exponentialRampToValueAtTime(0.001,t+1.6); o.connect(f); f.connect(g); g.connect(d); o.start(t); o.stop(t+1.7); break; }
  } }catch(e){} },
};
