/* original chiptune music and sound effects, generated live with the Web Audio API */

let ac=null,master,musicBus,duckGain,mLP,mRevLP,qG,sfxBus,revIn,mDelay,sDelay,mFxRev,mFxDly,sFxRev,sFxDly,noiseBuf,waves={};
function init(){
  if(ac) return;
  ac=new (window.AudioContext||window.webkitAudioContext)();
  master=ac.createGain();master.gain.value=.8;
  const hp=ac.createBiquadFilter();hp.type="highpass";hp.frequency.value=28;
  const glue=ac.createDynamicsCompressor();glue.threshold.value=-20;glue.ratio.value=2.5;glue.attack.value=.012;glue.release.value=.22;glue.knee.value=8;
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-4;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;lim.knee.value=0;
  master.connect(hp);hp.connect(glue);glue.connect(lim);lim.connect(ac.destination);
  musicBus=ac.createGain();duckGain=ac.createGain();sfxBus=ac.createGain();
  const mPeak=ac.createBiquadFilter();mPeak.type="peaking";mPeak.frequency.value=3000;mPeak.Q.value=.9;mPeak.gain.value=-2.5;
  const mShelf=ac.createBiquadFilter();mShelf.type="highshelf";mShelf.frequency.value=5500;mShelf.gain.value=-5;
  mLP=ac.createBiquadFilter();mLP.type="lowpass";mLP.frequency.value=13000;mLP.Q.value=.5;qG=ac.createGain();
  musicBus.connect(mPeak);mPeak.connect(mShelf);mShelf.connect(mLP);mLP.connect(qG);qG.connect(duckGain);duckGain.connect(master);sfxBus.connect(master);
  const conv=ac.createConvolver();conv.buffer=makeIR(2.4);revIn=ac.createGain();const revOut=ac.createGain();revOut.gain.value=.55;
  const revHp=ac.createBiquadFilter();revHp.type="highpass";revHp.frequency.value=350;
  revIn.connect(revHp);revHp.connect(conv);conv.connect(revOut);revOut.connect(master);
  mDelay=makeDelay(.357,.24,2400,false);mDelay.out.connect(mPeak);
  sDelay=makeDelay(.18,.36,5000,true);sDelay.out.connect(master);
  mFxRev=ac.createGain();mFxDly=ac.createGain();sFxRev=ac.createGain();sFxDly=ac.createGain();
  mRevLP=ac.createBiquadFilter();mRevLP.type="lowpass";mRevLP.frequency.value=6000;mRevLP.Q.value=.5;mFxRev.connect(mRevLP);mRevLP.connect(revIn);mFxDly.connect(mDelay.inp);sFxRev.connect(revIn);sFxDly.connect(sDelay.inp);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  for(const k of [.125,.25,.5]) waves[k]=pulseWave(k);
  setVol(true);loadScream();
}
function makeIR(sec){
  const n=Math.floor(ac.sampleRate*sec),b=ac.createBuffer(2,n,ac.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate,k=.18+.6*Math.min(1,t/1.2);lp+=(Math.random()*2-1-lp)*(1-k*.8);d[i]=lp*Math.pow(1-i/n,3.2)*(i<ac.sampleRate*.012?i/(ac.sampleRate*.012):1)}}
  return b;
}
function makeDelay(time,fb,lpf,pingPong){
  const inp=ac.createGain(),out=ac.createGain();
  if(!pingPong){const d=ac.createDelay(2),f=ac.createGain(),lp=ac.createBiquadFilter();d.delayTime.value=time;f.gain.value=fb;lp.type="lowpass";lp.frequency.value=lpf;
    inp.connect(d);d.connect(lp);lp.connect(f);f.connect(d);lp.connect(out);return {inp,out,d}}
  const dl=ac.createDelay(2),dr=ac.createDelay(2),fl=ac.createGain(),fr=ac.createGain(),lp=ac.createBiquadFilter(),m=ac.createChannelMerger(2);
  dl.delayTime.value=time;dr.delayTime.value=time;fl.gain.value=fb;fr.gain.value=fb;lp.type="lowpass";lp.frequency.value=lpf;
  inp.connect(lp);lp.connect(dl);dl.connect(fl);fl.connect(dr);dr.connect(fr);fr.connect(dl);
  dl.connect(m,0,0);dr.connect(m,0,1);m.connect(out);return {inp,out,d:dl}
}
function pulseWave(duty){
  const n=64,re=new Float32Array(n),im=new Float32Array(n);
  for(let i=1;i<n;i++) re[i]=2/(i*Math.PI)*Math.sin(i*Math.PI*duty);
  return ac.createPeriodicWave(re,im);
}
let volM=.7,volS=.85,lvl=1;
export function setVolumes(m,s){ volM=m; volS=s; setVol(); }
function setVol(now){ if(!ac)return; const m=volM*.62,s=volS*.95,t=ac.currentTime,set=(g,v)=>{ if(now){ g.gain.value=v; return; } g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value,t); g.gain.setTargetAtTime(v,t,.02); }; for(const g of [musicBus,mFxRev,mFxDly]) set(g,m); for(const g of [sfxBus,sFxRev,sFxDly]) set(g,s); }
export function muffle(on){ if(!ac) return; const t=ac.currentTime;
  for(const [p,a,b] of [[mLP.frequency,3200,13000],[mRevLP.frequency,1800,6000],[qG.gain,.84,1]]){ p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.setTargetAtTime(on?a:b,t,on?.3:.2); } }
export function resume(){ if(ac&&ac.state!=="running") ac.resume().catch(()=>{}); }
const NOTES={C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11};
function midi(n){ if(typeof n==="number") return n; const m=n.match(/^([A-G][#b]?)(-?\d)$/); return NOTES[m[1]]+(+m[2]+1)*12; }
function mhz(m){ return 440*Math.pow(2,(m-69)/12); }
function hz(n){ return typeof n==="number"?n:mhz(midi(n)); }

/* ---------- voices ---------- */
function osc(type,f,t0){
  const o=ac.createOscillator();
  if(type==="p12"||type==="p25"||type==="p50") o.setPeriodicWave(waves[{p12:.125,p25:.25,p50:.5}[type]]);
  else o.type={tri:"triangle",sq:"square",saw:"sawtooth",sine:"sine"}[type]||type;
  o.frequency.setValueAtTime(f,t0);return o;
}
function v({ins="p25",f=69,f2=null,hz:fh=null,hz2=null,t=0,at=null,dur=.1,vol=.2,a=.004,d=0,s=1,r=.03,pan=0,rev=0,dly=0,dest=null,detune=0,vib=0,vibD=.12,vibR=5.5,filt=null,glide="exp",send=true}){
  const t0=at??ac.currentTime+t,fr=fh??mhz(midi(f)),o=osc(ins,fr,t0),g=ac.createGain();if(!dest)vol*=lvl;
  o.detune.value=detune;
  if(f2!==null||hz2!==null){const f2h=hz2??mhz(midi(f2));glide==="lin"?o.frequency.linearRampToValueAtTime(f2h,t0+dur):o.frequency.exponentialRampToValueAtTime(Math.max(20,f2h),t0+dur)}
  if(vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=vibR;lg.gain.setValueAtTime(0,t0);lg.gain.linearRampToValueAtTime(vib,t0+dur*vibD+.06);l.connect(lg);lg.connect(o.detune);l.start(t0);l.stop(t0+dur+r+.05)}
  const end=t0+dur;
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+a);
  if(d) g.gain.setTargetAtTime(vol*s,t0+a,d/3);
  g.gain.setTargetAtTime(0,end,r/5);
  let node=o;
  if(filt){const bq=ac.createBiquadFilter();bq.type=filt.type||"lowpass";bq.frequency.setValueAtTime(filt.f,t0);if(filt.f2)bq.frequency.exponentialRampToValueAtTime(filt.f2,t0+(filt.ft||dur));bq.Q.value=filt.q||.7;o.connect(bq);node=bq}
  node.connect(g);route(g,pan,rev,dly,dest,send);
  o.start(t0);o.stop(end+r+.05);
  return o;
}
function route(g,pan,rev,dly,dest,send){
  let out=g;
  if(pan){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);out=p}
  out.connect(dest||sfxBus);
  if(send&&!dest){if(rev){const s=ac.createGain();s.gain.value=rev;out.connect(s);s.connect(sFxRev)} if(dly){const s=ac.createGain();s.gain.value=dly;out.connect(s);s.connect(sFxDly)}}
}
function nz({t=0,at=null,dur=.1,vol=.2,type="highpass",f=3000,f2=null,q=.7,a=.002,r=null,pan=0,rev=0,dly=0,dest=null,rate=1}){
  const t0=at??ac.currentTime+t,src=ac.createBufferSource(),bq=ac.createBiquadFilter(),g=ac.createGain();if(!dest)vol*=lvl;
  src.buffer=noiseBuf;src.loop=true;src.playbackRate.value=rate;bq.type=type;bq.frequency.setValueAtTime(f,t0);bq.Q.value=q;
  if(f2) bq.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+a);g.gain.setTargetAtTime(0,t0+a,(r??dur)/4);
  src.connect(bq);bq.connect(g);route(g,pan,rev,dly,dest,true);src.start(t0,Math.random()*1.5);src.stop(t0+(r??dur)*1.6+.05);
}
function duck(db,attack=.015,hold=.2,release=.5,t=0){
  const t0=ac.currentTime+t,g=duckGain.gain,lv=Math.pow(10,-db/20);
  g.cancelScheduledValues(t0);g.setValueAtTime(g.value,t0);g.linearRampToValueAtTime(lv,t0+attack);g.setValueAtTime(lv,t0+attack+hold);g.setTargetAtTime(1,t0+attack+hold,release/3);
}

/* ---------- keyed sting helpers ---------- */
const MAJ=[0,2,4,5,7,9,11];
let stingRoot=65;
function deg(n,oct=0){ const o=Math.floor((n-1)/7),i=((n-1)%7+7)%7; return stingRoot+(typeof shift==="number"?shift:0)+MAJ[i]+12*(o+oct); }
function coin(t,m,vol=.12,pan=0,rev=.08){ v({ins:"p25",f:m,t,dur:.045,vol,pan,rev,send:true}); v({ins:"p25",f:m+5,t:t+.045,dur:.2,vol,r:.12,pan,rev}); }
function blip(t,m,vol=.06,pan=0,rev=.2,dur=.035){ v({ins:"p12",f:m,t,dur,vol,pan,rev,r:.05}); }
function brass(t,m,dur,vol=.08,pan=0,rev=.25,w=7){ for(const dt of [-w,w]) v({ins:"saw",f:m,t,dur,vol,a:.012,r:.18,pan:pan+(dt>0?.12:-.12),rev,detune:dt,filt:{type:"lowpass",f:1100,f2:3600,ft:.08,q:1.2},vib:dur>.4?14:0,vibD:.5}); }
function kick(t,vol=.5,dest){ v({ins:"sine",hz:160,hz2:42,t,dur:.13,vol,r:.08,dest}); nz({t,dur:.012,vol:vol*.25,type:"bandpass",f:3000,dest}); }
function clap(t,vol=.18,pan=0,rev=.25){ for(let i=0;i<3;i++) nz({t:t+i*.011,dur:.012,vol:vol*.7,type:"bandpass",f:1400,q:1.4,pan}); nz({t:t+.033,dur:.12,vol,type:"bandpass",f:1300,q:1.1,pan,rev}); }
function riser(t,len,m0,m1,vol=.06){ v({ins:"p50",f:m0,f2:m1,t,dur:len,vol,a:len*.8,r:.03,filt:{type:"highpass",f:200}}); nz({t,dur:len,vol:vol*1.4,type:"highpass",f:900,f2:9000,a:len*.9,r:.04}); }
function sub(t,f0,f1,dur,vol=.5){ v({ins:"sine",hz:f0,hz2:f1,t,dur,vol,a:.006,r:.15}); }
function bellTone(t,m,vol=.12,dur=.9,pan=0,rev=.3){ v({ins:"tri",f:m,t,dur:.02,vol,r:dur,pan,rev}); v({ins:"sine",hz:mhz(m)*2.76,t,dur:.02,vol:vol*.4,r:dur*.5,pan,rev}); v({ins:"sine",hz:mhz(m)*5.4,t,dur:.01,vol:vol*.18,r:dur*.25,pan,rev}); }
const PENT=[1,2,3,5,6];
function sparkle(t,n,spread,oct=2,vol=.05,width=.6,accel=1){ let tt=t,gap=spread/n; for(let i=0;i<n;i++){ blip(tt,deg(PENT[Math.random()*5|0],oct+(Math.random()<.4?1:0)),vol*(1-i/n*.5),(Math.random()*2-1)*width,.3); tt+=gap; gap*=accel; } }
let rr={};
function pick(k,n){ rr[k]=((rr[k]??-1)+1)%n; return rr[k]; }

/* ---------- music: step sequencer with height stages ---------- */
export const ZONES=[0,600,1800,3400,5200,7500,10500,14500,26000,42000];
const SONGS={},ALIAS={};
let timer=null,song=null,step=0,nextT=0,parts=[],stage=0,want=0,shift=0,rising=false,riseEnd=0,qMix=false,lastFill=-1,fillPick={},alt=0,below=0,pending=[];
function P(s){ return s.trim().split(/\s+/).map(x=>x==="."?null:x); }
const QUAL={"":[0,4,7],m:[0,3,7],"7":[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],sus4:[0,5,7],sus2:[0,2,7],dim:[0,3,6],aug:[0,4,8],add9:[0,4,7,14],m9:[0,3,7,10,14],"5":[0,7]};
function chord(sym){ const m=sym.match(/^([A-G][#b]?)(.*)$/); return {root:NOTES[m[1]],iv:QUAL[m[2]]||QUAL[""]}; }
function progAt(s,st){ const bar=Math.floor(st/16)%s.prog.length,c=s.prog[bar]; if(!Array.isArray(c)) return c; return c[Math.floor((st%16)/(16/c.length))]; }
function prep(s){
  s.prog=s.prog.trim().split(/\s+/).map(x=>x.includes(",")?x.split(",").map(chord):chord(x));
  s.steps=s.steps||s.prog.length*16;
  for(const p of s.parts){ if(p.pat) p.pat=P(p.pat); if(p.fill) p.fill=p.fill.map(P); if(p.rhythm) p.rhythm=p.rhythm.replace(/\s/g,"").split(""); }
  s.ready=true;
}
function genNote(p,st){
  const c=progAt(song,st);if(!c) return null;
  const i=st%(p.rhythm?p.rhythm.length:16),hit=p.rhythm?p.rhythm[i]:"x";
  if(hit==="."||!hit) return null;
  const base=12*((p.oct??3)+1)+c.root,iv=c.iv;
  if(p.gen==="bass"){ const map={x:0,o:12,f:7,t:iv[1],"-":-12,s:10}; return [base+(map[hit]??0)]; }
  if(p.gen==="arp"){ const sh=p.shape||[0,1,2,1],k=sh[Math.floor(st/(p.rate||1))%sh.length],n=iv.length; return [base+iv[((k%n)+n)%n]+12*Math.floor(k/n)]; }
  if(p.gen==="chord"){ return (p.voices||[0,1,2]).map(k=>base+iv[k%iv.length]+12*Math.floor(k/iv.length)); }
  return null;
}
const MODES={minor:[0,2,3,5,7,8,10],major:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],mixo:[0,2,4,5,7,9,10]};
function dia(m,n){ const root=song.root??2,sc=MODES[song.mode||"minor"],pc=((m-root)%12+12)%12;let i=0,best=99;sc.forEach((x,k)=>{const d=Math.abs(x-pc);if(d<best){best=d;i=k}});const off=pc-sc[i],j=i+n,oc=Math.floor(j/7);return m-pc+sc[((j%7)+7)%7]+12*oc+off; }
function noteAt(p,st){
  if(p.from){ const src=song.parts.find(x=>x.id===p.from),s2=st-(p.lag||0); if(s2<0) return null; const ns=noteAt(src,s2); if(!ns) return null; if(p.lag&&src.pat&&src.pat[(s2)%src.pat.length]===null) return null; const c=progAt(song,st);return ns.map(n=>{const m=typeof n==="number"?n:midi(n);if(p.harm==="up"||p.harm==="down"){const pcs=c.iv.map(x=>(x+c.root)%12);let k=m+(p.harm==="up"?3:-3);while(!pcs.includes(((k%12)+12)%12))k+=p.harm==="up"?1:-1;return k}return p.harm?dia(m,p.harm):m}); }
  if(p.gen==="spark"){ const c=progAt(song,st);const hit=p.rhythm?p.rhythm[st%p.rhythm.length]:"x"; if(hit==="."||Math.random()>(p.chance??.5)) return null; const iv=c.iv;return [12*((p.oct??6)+1)+c.root+iv[Math.random()*iv.length|0]+(Math.random()<.3?12:0)]; }
  if(p.gen) return genNote(p,st);
  let pat=p.pat;
  if(p.fill&&song.fillEvery){ const bar=Math.floor(st/16),per=song.fillEvery; if(bar%per===per-1){ if(fillPick[p.id]?.bar!==bar){ let k;do{k=Math.random()*p.fill.length|0}while(p.fill.length>1&&k===fillPick[p.id]?.k);fillPick[p.id]={bar,k}} pat=p.fill[fillPick[p.id].k]; return pat[st%16]; } }
  const n=pat[st%pat.length];return n?[n]:null;
}
let solo=null;export function setSolo(id){solo=id}
function partOn(p){
  if(solo&&p.id!==solo&&p.from!==solo&&!(solo.includes(',')&&solo.split(',').includes(p.id))) return 0;
  const [a,b]=p.st||[0,99];let on=stage>=a&&stage<=b;
  if(p.rise) on=on&&rising;
  if(p.notRise) on=on&&!rising;
  return on?(qMix&&p.q?Math.pow(10,-(p.q===true?4:p.q)/20):1):0;
}
function makeParts(sg,dk){
  return sg.parts.map((p,i)=>{ p.id=p.id||"p"+i; const g=ac.createGain(),on=partOn(p); g.gain.value=on; let out=g;
    if(p.pan){const pn=ac.createStereoPanner();pn.pan.value=p.pan;g.connect(pn);out=pn}
    out.connect(dk.out); if(p.rev){const s=ac.createGain();s.gain.value=p.rev;out.connect(s);s.connect(dk.rev)} if(p.dly){const s=ac.createGain();s.gain.value=p.dly;out.connect(s);s.connect(dk.dly)}
    return {p,g,on,offAt:on?Infinity:0}; });
}
let mainD=null,altD=null,curD=null,altDeck=null,altOn=false;
function mkDeck(v){ const d={out:ac.createGain(),rev:ac.createGain(),dly:ac.createGain(),offT:v?Infinity:0}; d.out.connect(musicBus);d.rev.connect(mFxRev);d.dly.connect(mFxDly); for(const n of [d.out,d.rev,d.dly]) n.gain.value=v; return d; }
function deckTo(d,v,t,fade){ for(const n of [d.out,d.rev,d.dly]){ const g=n.gain; if(g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(g.value,t); } if(fade) g.linearRampToValueAtTime(v,t+fade); else g.setValueAtTime(v,t); } d.offT=v?Infinity:t+(fade||0)+.05; }
function dropDeck(d,t,fade){ if(!d) return; deckTo(d,0,t,fade); setTimeout(()=>{ for(const n of [d.out,d.rev,d.dly]) try{n.disconnect()}catch(e){} },(t-ac.currentTime+fade)*1000+1500); }
function outs(){ if(!mainD){ mainD=mkDeck(1);curD=mainD; } }
function playSong(name,at){
  init(); stopMusic(true,at); outs();
  song=SONGS[ALIAS[name]||name];if(!song.ready) prep(song);stingRoot=song.sting||65;
  step=0;nextT=at??ac.currentTime+.08;fillPick={};shift=song.shift?song.shift[stage]||0:0;
  parts=makeParts(song,mainD);
  mDelay.d.delayTime.value=60/song.bpm*.75;
  timer=setInterval(sched,25);
  if(name==="title"&&ALIAS.titleAlt) startAlt(ALIAS.titleAlt);
}
function startAlt(name){
  const sg=SONGS[name];if(!sg.ready) prep(sg);
  altD=mkDeck(0);
  altDeck={song:sg,step:0,nextT:ac.currentTime+.08,fillPick:{},shift:0,parts:null};
  const keep=song;song=sg;altDeck.parts=makeParts(sg,altD);song=keep;
  altOn=false;
  altDeck.timer=setInterval(()=>withDeck(altDeck,sched),25);
}
function withDeck(d,fn){
  const save=[song,step,nextT,parts,shift,fillPick,timer,stage];
  song=d.song;step=d.step;nextT=d.nextT;parts=d.parts;shift=d.shift;fillPick=d.fillPick;timer=d.timer;curD=altD;
  try{ fn(); } finally { d.step=step;d.nextT=nextT;d.fillPick=fillPick; [song,step,nextT,parts,shift,fillPick,timer,stage]=save;curD=mainD; }
}
function stopAlt(at){ if(!altDeck) return; clearInterval(altDeck.timer); dropDeck(altD,Math.max(ac.currentTime,at||0),.08); altD=null; altDeck=null;altOn=false; }
export function titleMix(toAlt){
  if(!altDeck||!ac||toAlt===altOn) return; altOn=toAlt; const t=ac.currentTime,fade=1.6;
  deckTo(toAlt?altD:mainD,1,t,fade); deckTo(toAlt?mainD:altD,0,t,fade);
  stingRoot=(toAlt?altDeck.song:song)?.sting||stingRoot;
}
function applyGains(t,beat){
  for(const x of parts){ const on=partOn(x.p); if(on===x.on) continue; const up=on>x.on;
    x.g.gain.cancelScheduledValues(t);x.g.gain.setTargetAtTime(on,t,(up?beat:beat*2)/3);x.on=on;x.offAt=on?Infinity:t+beat*3; }
}
function sched(){
  const sd=60/song.bpm/4,beat=sd*4;
  if(nextT<ac.currentTime-.03){ const k=Math.ceil((ac.currentTime-nextT)/sd); step=(step+k)%song.steps; nextT+=k*sd; }
  while(nextT<ac.currentTime+.15){
    if(step%4===0){
      if(want!==stage){ const newShift=song.shift?song.shift[want]||0:0; if(newShift===shift||step%16===0){ const up=want>stage;stage=want; if(newShift!==shift){shift=newShift;crashAt(nextT,.12)} else if(up&&step%16===0&&song.crashOn&&song.crashOn.includes(stage)) crashAt(nextT,.11); } }
      applyGains(nextT,beat);
    }
    if(nextT<(curD?curD.offT:Infinity)) for(const x of parts){ if(!x.on&&nextT>x.offAt) continue; const ns=noteAt(x.p,step); if(ns) for(const n of ns) playIns(x.p,n,nextT,sd,x.g); }
    step++;nextT+=sd;
    if(step>=song.steps){ if(song.next){ const nx=SONGS[song.next]; if(!nx.ready) prep(nx); const keep=nextT; playSongKeep(song.next,keep); return; } if(song.loop===false){ clearInterval(timer);timer=null;return; } step=0; }
  }
}
function playSongKeep(name,t){ playSong(name,t); }
function crashAt(t,vol,dest){ dest=dest||(curD?curD.out:musicBus); nz({at:t,dur:1.8,vol,type:"highpass",f:5000,dest}); nz({at:t,dur:.5,vol:vol*.6,type:"bandpass",f:3000,q:.6,dest}); }
function playIns(p,n,t,sd,dest){
  const vol=p.vol,len=(p.len||1)*sd*.92,isDrum=typeof n==="string"&&!/\d$/.test(n);
  if(isDrum||p.drum){ drum(p.drum||p.ins,n,t,vol,dest); return; }
  const m=(typeof n==="number"?n:midi(n))+shift+(p.tr||0),f=m;
  const ins=p.ins;
  if(ins==="sqd"){ v({ins:"p25",f,at:t,dur:len,vol,a:p.a??.006,d:p.d??.08,s:p.s??.7,r:p.r??.04,dest,vib:p.vib&&len>sd*3?p.vib:0,vibD:.35,send:false}); v({ins:"p12",f,at:t,dur:len,vol:vol*.35,a:.006,d:.08,s:.6,r:.04,dest,detune:p.det??10,send:false}); return; }
  if(ins==="saw2"){ for(const dt of [-8,8]) v({ins:"saw",f,at:t,dur:len,vol:vol*.6,a:p.a??.01,d:p.d??.15,s:p.s??.6,r:p.r??.08,dest,detune:dt,filt:{type:"lowpass",f:p.cut||2600,q:.8},vib:p.vib&&len>sd*3?p.vib:0,send:false}); return; }
  if(ins==="pad"){ for(const dt of [-7,7]) v({ins:"saw",f,at:t,dur:len,vol:vol*.5,a:p.a??.25,r:p.r??.4,dest,detune:dt,filt:{type:"lowpass",f:p.cut||1400},send:false}); return; }
  if(ins==="bell"){ v({ins:"tri",f,at:t,dur:.02,vol,r:p.r??.8,dest,send:false}); v({ins:"sine",hz:mhz(f)*2.76,at:t,dur:.01,vol:vol*.3,r:(p.r??.8)*.4,dest,send:false}); return; }
  v({ins,f,at:t,dur:len,vol,a:p.a??.005,d:p.d??0,s:p.s??1,r:p.r??.03,dest,vib:p.vib&&len>sd*3?p.vib:0,vibD:.35,detune:p.det||0,send:false,filt:p.cut?{type:"lowpass",f:p.cut}:null});
}
function drum(kind,n,t,vol,dest){
  const acc=n==="X"?1.35:n==="g"?.45:1;vol*=acc;
  switch(kind){
    case "kick": v({ins:"sine",hz:150,hz2:44,at:t,dur:.14,vol,r:.08,dest,send:false}); v({ins:"tri",hz:90,hz2:40,at:t,dur:.06,vol:vol*.5,r:.03,dest,send:false}); nz({at:t,dur:.01,vol:vol*.3,type:"bandpass",f:2500,dest}); break;
    case "snare": nz({at:t,dur:.13,vol,type:"bandpass",f:1900,q:.7,dest}); nz({at:t,dur:.05,vol:vol*.5,type:"highpass",f:6000,dest}); v({ins:"tri",hz:230,hz2:160,at:t,dur:.05,vol:vol*.7,r:.03,dest,send:false}); break;
    case "clap": for(let i=0;i<3;i++) nz({at:t+i*.01,dur:.01,vol:vol*.6,type:"bandpass",f:1300,q:1.2,dest}); nz({at:t+.03,dur:.1,vol,type:"bandpass",f:1200,q:1,dest}); break;
    case "hat": nz({at:t,dur:.03,vol,type:"highpass",f:8000,dest}); break;
    case "ohat": nz({at:t,dur:.16,vol,type:"highpass",f:7000,dest}); break;
    case "shaker": nz({at:t,dur:.045,vol,type:"bandpass",f:7500,q:1.5,a:.015,dest}); break;
    case "crash": crashAt(t,vol,dest); break;
    case "tom": v({ins:"sine",hz:n==="h"?220:n==="m"?165:120,hz2:n==="h"?150:n==="m"?110:80,at:t,dur:.16,vol,r:.08,dest,send:false}); break;
    case "coin": v({ins:"p25",f:stingRoot+24+shift+7,at:t,dur:.045,vol,dest,send:false}); v({ins:"p25",f:stingRoot+24+shift+12,at:t+.045,dur:.18,vol,r:.1,dest,send:false}); break;
  }
}
function stopMusic(quiet,at){
  if(timer){clearInterval(timer);timer=null;}
  if(!ac){ parts=[]; return; }
  const t=Math.max(ac.currentTime,at||0);
  if(altDeck) stopAlt(t);
  if(at===undefined){ clearTimeout(oiatT); oiatT=null; clearTimeout(oiatF1); clearTimeout(oiatF2); riseStop(true); rising=false; qMix=false; muffle(false); }
  if(mainD){ dropDeck(mainD,t,quiet?.06:.3); mainD=null; curD=null; }
  const ps=parts; setTimeout(()=>ps.forEach(x=>{try{x.g.disconnect()}catch(e){}}),(t-ac.currentTime)*1000+2000);
  parts=[];
}
function stageFor(a){ let s=0; for(let i=0;i<ZONES.length;i++) if(a>=ZONES[i]) s=i; return s; }
export function setAltitude(a){
  alt=a; const s=stageFor(a);
  if(s>want){ want=s; below=0; }
  else if(s<want){ if(a<ZONES[want]*.9){ below++; if(below>90) { want=s; below=0; } } else below=0; }
}
export function resetClimb(){ want=0;stage=0;below=0;shift=0; if(timer&&parts.length&&ac) applyGains(ac.currentTime,.3); }
export function setRising(on,ms=0){ rising=on; if(ac) riseEnd=ac.currentTime+ms/1000; }
export function setRiseLeft(ms){ if(ac) riseEnd=ac.currentTime+ms/1000; }
export function land(){ rising=false; }
export function setQuestion(on){ qMix=on; muffle(on); }
export function landStage(a){ alt=a; const s=stageFor(a); if(s>want){ want=s; below=0; } if(!timer||!song||want===stage||!ac) return; stage=want; shift=song.shift?song.shift[stage]||0:0; applyGains(ac.currentTime+.01,60/song.bpm*.5); }
function setLevel(l){ setAltitude(ZONES[Math.min(ZONES.length-1,l)]); }

export function scanSong(name,stg){
  const s=SONGS[ALIAS[name]||name];if(!s.ready) prep(s);const keep=[song,stage,rising,qMix];song=s;stage=stg;rising=false;qMix=false;const out=[];
  for(let st=0;st<s.steps;st++){ const c=progAt(s,st); for(const p of s.parts){ if(p.drum||p.gen==="spark"||!partOn(p)) continue; const ns=noteAt(p,st); if(ns) for(const n of ns){ const m=(typeof n==="number"?n:midi(n))+(p.tr||0); out.push({st,id:p.id,m,len:p.len||1,root:c.root,iv:c.iv}); } } }
  [song,stage,rising,qMix]=keep;return out;
}

/* ---------- tier stings (three takes each, built on the music's key) ---------- */
const TIER={
  tech:{
    A(){ const m=[deg(3),deg(3)-1,deg(2)];
      [[0,.17],[.19,.17],[.38,.42]].forEach(([t,d],i)=>{ for(const dt of [-12,12]) v({ins:"saw",f:m[i],f2:i===2?m[i]-2:null,t,dur:d,vol:.075,a:.02,r:.08,detune:dt,glide:"lin",filt:{type:"lowpass",f:1100,q:2},vib:i===2?30:0,vibD:.3,vibR:7}); });
      nz({t:.38,dur:.07,vol:.05,type:"bandpass",f:1000,q:2}); },
    B(){ v({ins:"sine",f:deg(5,1),f2:deg(1),t:0,dur:.42,vol:.16,a:.02,r:.05,vib:40,vibR:9});
      v({ins:"tri",f:deg(1),f2:deg(1)+7,t:.46,dur:.07,vol:.16,r:.02,glide:"lin"}); v({ins:"tri",f:deg(1)+7,f2:deg(1)-2,t:.53,dur:.18,vol:.14,r:.06,vib:60,vibR:14,glide:"lin"}); },
    C(){ const m=[deg(2),deg(2)-1,deg(1),deg(1)-1];
      m.forEach((n,i)=>{ const t=i*.21,d=i===3?.55:.17; v({ins:"p50",f:n,t,dur:d,vol:.09,a:.02,r:.07,vib:i===3?35:0,vibD:.25,vibR:6,filt:{type:"bandpass",f:500,f2:1400,ft:.08,q:3}}); v({ins:"tri",f:n-12,t,dur:d,vol:.03,a:.02,r:.07}); }); }
  },
  pocket:{
    A(){ const pr=[[5,1],[3,6],[1,4]][pick("pA",3)],p=(rr.pA-1)*.15; v({ins:"p12",f:deg(pr[0],1),t:0,dur:.04,vol:.12,pan:p}); v({ins:"p12",f:deg(pr[1],pr[1]<pr[0]?2:1),t:.04,dur:.2,vol:.12,r:.14,pan:p,dly:.18}); },
    B(){ const p=rr.pB=(rr.pB||1)*-1; coin(0,deg(5,1),.1,p*.2,.1); coin(.09,deg(5,2),.07,-p*.3,.15); },
    C(){ for(let i=0;i<5;i++) blip(i*.028,deg(i%2?6:3,2),.04,(i%2?-.2:.2),.05,.02); coin(.15,deg(1,2),.11,0,.15); }
  },
  allow:{
    A(){ duck(3,.015,.25,.3); [1,3,5].forEach((n,i)=>v({ins:"p25",f:deg(n,1),t:i*.055,dur:i===2?.26:.05,vol:.1,r:i===2?.18:.03,dly:i===2?.22:0}));
      v({ins:"tri",f:deg(1),t:.11,dur:.25,vol:.12,r:.12}); },
    B(){ duck(3,.015,.3,.3); for(let i=0;i<5;i++) nz({t:i*.022,dur:.02,vol:.09,type:"bandpass",f:2200+i*350,q:4,pan:-.1});
      nz({t:.12,dur:.05,vol:.08,type:"bandpass",f:900,q:2}); bellTone(.14,deg(5,2),.12,.6,-.15,.15); bellTone(.21,deg(1,3),.12,.9,.15,.2); coin(.32,deg(3,2),.06,.3,.15); },
    C(){ duck(3,.01,.3,.3); [[1,-.35],[3,0],[5,.35]].forEach(([n,p],i)=>coin(i*.07,deg(n,1),.08,p,.12)); bellTone(0,deg(5,1),.05,.4,0,.15); bellTone(.21,deg(1,2),.1,.7,0,.25); }
  },
  butler:{
    A(){ duck(5,.01,.4,.45); bellTone(0,deg(1,2),.13,.9,0,.35); v({ins:"tri",f:deg(1,-1),t:0,dur:.12,vol:.16,r:.05});
      [1,3,5,8].forEach((n,i)=>v({ins:"p25",f:deg(n),t:i*.04,dur:i===3?.5:.04,vol:.1,r:i===3?.3:.03,rev:.15,pan:(i-1.5)*.1}));
      [1,3,5].forEach(n=>v({ins:"p12",f:deg(n),t:.12,dur:.45,vol:.035,r:.25,rev:.2}));
      sparkle(.16,5,.38,2,.045,.5); },
    B(){ duck(5,.015,.45,.45); bellTone(0,deg(5,2),.13,.7,-.25,.3); bellTone(.16,deg(5,2),.13,1,.25,.35);
      for(let i=0;i<8;i++) v({ins:"p12",f:deg(1+i),t:.3+i*.03,dur:.028,vol:.06,r:.03,pan:-.3+i*.08,rev:.15});
      [1,3,5,8].forEach(n=>v({ins:"p25",f:deg(n),t:.55,dur:.32,vol:.05,r:.25,rev:.3})); v({ins:"tri",f:deg(1,-1),t:.55,dur:.14,vol:.15,r:.05}); },
    C(){ duck(5,.015,.45,.45); [0,.07,.14].forEach(t=>{ v({ins:"p25",f:deg(5),t,dur:.05,vol:.09,r:.02}); v({ins:"p12",f:deg(3),t,dur:.05,vol:.04,r:.02}); });
      v({ins:"p25",f:deg(1,1),t:.21,dur:.5,vol:.11,r:.3,vib:18,vibD:.4,rev:.2}); v({ins:"p12",f:deg(5),t:.21,dur:.5,vol:.05,r:.3,rev:.2}); v({ins:"p12",f:deg(3,1),t:.21,dur:.5,vol:.04,r:.3,rev:.2});
      kick(.21,.3); bellTone(.21,deg(5,2),.08,.8,.2,.35); sparkle(.3,4,.3,2,.04,.5); }
  },
  prop:{
    A(){ duck(8,.01,1.1,.7); riser(0,.25,deg(5,-1),deg(5),.06); const h=.25;
      kick(h,.55); clap(h,.16); v({ins:"tri",f:deg(1,-1),t:h,dur:.25,vol:.2,r:.08});
      [0,.07,.14].forEach(t=>brass(h+t,deg(5),.055,.075)); brass(h+.21,deg(1,1),.65,.09);
      brass(h+.28,deg(3,1),.58,.05,-.3); brass(h+.35,deg(5,1),.51,.05,.3);
      let tt=h+.15,gap=.07; for(let i=0;i<10;i++){ blip(tt,deg(PENT[i%5],2+(i>4?1:0)),.06*(1-i*.05),(Math.random()*1.4-.7),.3); tt+=gap; gap*=.94; }
      for(let i=0;i<14;i++) v({ins:"p12",f:deg(i%2?6:5,2),t:h+.3+i*.04,dur:.035,vol:.022*(1-i/14),r:.02,pan:i%2?.3:-.3,rev:.2}); },
    B(){ duck(8,.01,1.2,.7); for(let i=0;i<12;i++) nz({t:i*.03*(1-i*.025),dur:.025,vol:.09,type:"bandpass",f:350+i*90,q:3,pan:-.2+i*.03});
      v({ins:"saw",hz:55,hz2:180,t:.05,dur:.38,vol:.07,a:.05,r:.04,filt:{type:"lowpass",f:500,f2:1800}}); v({ins:"saw",hz:55.6,hz2:182,t:.05,dur:.38,vol:.07,a:.05,r:.04,filt:{type:"lowpass",f:500,f2:1800}});
      const h=.42; kick(h,.6); nz({t:h,dur:1.1,vol:.07,type:"highpass",f:5000,rev:.3}); v({ins:"tri",f:deg(1,-1),t:h,dur:.3,vol:.2,r:.1});
      [1,5,8].forEach((n,i)=>brass(h,deg(n),.75,.065,(i-1)*.35,.3,9)); v({ins:"p25",f:deg(1,2),t:h,dur:.15,vol:.07,r:.05}); v({ins:"p25",f:deg(3,2),t:h+.15,dur:.15,vol:.07,r:.05}); v({ins:"p25",f:deg(5,2),t:h+.3,dur:.5,vol:.07,r:.3,dly:.2,vib:15});
      sparkle(h+.1,9,.9,2,.05,.7,.95); },
    C(){ duck(8,.006,1.3,.7); kick(0,.45); sub(0,80,40,.35,.2); nz({dur:1.2,vol:.09,type:"highpass",f:5000,rev:.35}); clap(0,.12);
      [1,3,5,8].forEach((n,i)=>v({ins:"p25",f:deg(n),t:0,dur:.3,vol:.055,r:.12,pan:(i-1.5)*.3,rev:.25})); v({ins:"tri",f:deg(1,-1),t:0,dur:.3,vol:.18,r:.08});
      for(let i=0;i<14;i++) bellTone(.06+i*.055,deg(i%2?8:5,1),.05*(1-i/20),.22,i%2?.4:-.4,.1);
      [[4,.5,.16],[1,.7,.75]].forEach(([r0,tt,d])=>{ kick(tt,.3); [r0,r0+2,r0+4].forEach((n,i)=>v({ins:"p25",f:deg(n),t:tt,dur:d,vol:.06,r:d>.3?.35:.05,pan:(i-1)*.3,rev:.25})); v({ins:"tri",f:deg(r0,-1),t:tt,dur:d,vol:.16,r:.08}); });
      v({ins:"p25",f:deg(1,2),t:.7,dur:.75,vol:.08,r:.35,vib:18,rev:.3}); sparkle(.75,10,.8,2,.05,.8); }
  },
  oiat:{
    A(){ const t=0;kick(t,.6); nz({t,dur:1.6,vol:.1,type:"highpass",f:4500,rev:.4}); sub(t,70,34,.7,.5);
      const chords=[[4,6,8],[5,7,9],[1,3,5]],ts=[0,.38,.76];
      chords.forEach((c,i)=>{ const d=i===2?1.6:.34; c.forEach((n,j)=>brass(t+ts[i],deg(n),d,.055,(j-1)*.45,.35,10)); v({ins:"tri",f:deg(c[0],-1),t:t+ts[i],dur:d,vol:.2,r:.15}); if(i<2) kick(t+ts[i]+.0001,.3); });
      [[8,0,.34],[9,.38,.34],[11,.76,.25],[10,1.01,1.2]].forEach(([n,dt,d])=>{ v({ins:"p25",f:deg(n),t:t+dt,dur:d,vol:.1,r:.35,rev:.3,vib:d>.5?20:0,vibD:.3}); v({ins:"p25",f:deg(n,1),t:t+dt,dur:d,vol:.045,r:.35,rev:.3,pan:.4,detune:10}); });
      kick(t+.76,.55); nz({t:t+.76,dur:1.8,vol:.11,type:"highpass",f:5000,rev:.5});
      for(let i=0;i<24;i++) blip(t+.76+i*.03,deg(1+(i%3)*2+Math.floor(i/3)*7%21,0)+12,.045,(i%2?.6:-.6),.35,.03);
      sparkle(t+1.1,26,1.8,2,.045,1,.98); },
    B(){ const t=0; kick(0,.45); sub(0,65,32,.9,.3); nz({dur:2,vol:.1,type:"highpass",f:4500,rev:.5});
      [1,5,8,10].forEach((n,i)=>{ for(const dt of [-9,9]) v({ins:"saw",f:deg(n),t,dur:2.4,vol:.035,a:.12,r:.9,pan:(i-1.5)*.35+(dt>0?.15:-.15),detune:dt,rev:.5,filt:{type:"lowpass",f:900,f2:4000,ft:.8}}); });
      v({ins:"p50",f:deg(4,1),t,dur:.45,vol:.05,a:.03,r:.08,rev:.5}); v({ins:"p50",f:deg(3,1),t:.45,dur:1.8,vol:.06,a:.05,r:.9,rev:.5,vib:15});
      [8,7,6,5,4,3,2,1].forEach((n,i)=>bellTone(.12+i*.13,deg(n,1),.1,1.4,(i%2?.5:-.5),.5));
      sparkle(.1,24,2,2,.04,1,.99); },
    C(){ const t=0,steps=[[4,0],[5,.35]]; for(let i=0;i<8;i++) nz({t:i*.045+.34,dur:.04,vol:.05+i*.012,type:"bandpass",f:1800,q:1});
      steps.forEach(([r0,t0])=>{ for(let i=0;i<10;i++){ const n=r0+[0,2,4][i%3]+7*Math.floor(i/3); v({ins:"p12",f:deg(n),t:t+t0+i*.03,dur:.028,vol:.07,r:.02,pan:-.5+i*.1,rev:.2}); } v({ins:"tri",f:deg(r0,-1),t:t+t0,dur:.33,vol:.2,r:.05}); kick(t+t0,.35); });
      const h=.72; kick(h,.6); sub(h,70,35,.6,.5); nz({t:h,dur:1.8,vol:.11,type:"highpass",f:4500,rev:.5});
      [[8,0,.2],[10,.2,.2],[12,.4,.2],[15,.6,1.5]].forEach(([n,dt,d])=>{ v({ins:"p25",f:deg(n),t:h+dt,dur:d,vol:.09,r:.3,rev:.3,vib:d>1?22:0,vibD:.25}); v({ins:"p25",f:deg(n,-1),t:h+dt,dur:d,vol:.06,r:.3,rev:.3,pan:-.35}); v({ins:"p12",f:deg(n,1),t:h+dt+.01,dur:d,vol:.03,r:.3,rev:.3,pan:.45}); });
      [1,3,5].forEach((n,i)=>v({ins:"p50",f:deg(n),t:h+.6,dur:1.5,vol:.04,r:.5,rev:.4,pan:(i-1)*.5})); v({ins:"tri",f:deg(1,-1),t:h+.6,dur:1.5,vol:.2,r:.3});
      sparkle(h+.6,28,1.6,2,.045,1,.99); }
  }
};

/* ---------- small ui sounds ---------- */
function tone({type="square",f=440,f2=null,t=0,dur=.1,vol=.2,a=.004,r=null,detune=0,curve="exp",filt=null,pan=0,rev=0}){
  const t0=ac.currentTime+t,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(hz(f),t0);o.detune.value=detune;
  if(f2!==null){ curve==="lin"?o.frequency.linearRampToValueAtTime(hz(f2),t0+dur):o.frequency.exponentialRampToValueAtTime(Math.max(20,hz(f2)),t0+dur); }
  g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+a);g.gain.exponentialRampToValueAtTime(0.0001,t0+(r??dur));
  let node=o;
  if(filt){const bq=ac.createBiquadFilter();bq.type=filt.type;bq.frequency.value=filt.f;bq.Q.value=filt.q||1;o.connect(bq);node=bq;}
  node.connect(g);route(g,pan,rev,0,null,true);o.start(t0);o.stop(t0+(r??dur)+.05);
}
function noise(o){ nz({...o,r:o.dur}); }
const PICK={tech:"B",pocket:"B",allow:"C",butler:"A",prop:"C",oiat:"B",count:"new",rise:"new"};
export function setPicks(p){ Object.assign(PICK,p); }
const TIERKEYS=["pocket","tech","allow","butler","prop"];
const LV={tech:{A:-2.6,B:-7.9,C:4.1},pocket:{A:2.5,B:.1,C:-3.4},allow:{A:-3.5,B:.1,C:-2.2},butler:{A:-.2,B:-.6,C:-3.3},prop:{A:-2.7,B:-3,C:-4.1},oiat:{A:-4.8,B:-1.2,C:-4.3}};
function playTier(k,o){ lvl=Math.pow(10,(LV[k]?.[o]??0)/20); try{ TIER[k][o](); }finally{ lvl=1; } }
function tierSting(k){ playTier(k,PICK[k]); }
let riseN=null;
function riseStart(tier=0){ init(); riseStop(true); const t0=ac.currentTime,k=Math.max(0,Math.min(5,tier|0)),R={src:[],last:t0,top:[7,9,12,14,17,24][k],lv:[.55,.62,.72,.82,.92,1][k],en:[.62,.68,.76,.86,.95,1][k]};
  const src=ac.createBufferSource();src.buffer=noiseBuf;src.loop=true;const bp=ac.createBiquadFilter();bp.type="bandpass";bp.Q.value=1.1;bp.frequency.value=300;const ng=ac.createGain();ng.gain.value=0;
  src.connect(bp);bp.connect(ng);route(ng,0,.15,0,null,true);src.start(t0);R.src.push(src);
  const og=ac.createGain(),lp=ac.createBiquadFilter();og.gain.value=0;lp.type="lowpass";lp.Q.value=.8;lp.frequency.value=700;og.connect(lp);route(lp,0,.2,0,null,true);
  const trem=ac.createOscillator(),tg=ac.createGain();trem.frequency.value=3;tg.gain.value=0;trem.connect(tg);tg.connect(og.gain);trem.start(t0);R.src.push(trem);
  R.os=[deg(1,-1),deg(5,-1)].map((m,i)=>{const o=osc("p50",mhz(m),t0);o.detune.value=i?6:-6;o.connect(og);o.start(t0);R.src.push(o);return {o,hz:mhz(m)}});
  Object.assign(R,{bp,ng,og,lp,trem,tg});riseN=R;
  R.dog=setInterval(()=>{ if(riseN!==R) return clearInterval(R.dog); if(ac.currentTime-R.last>1.2) riseStop(); },400); }
function riseDrive(speed,prog){ const R=riseN;if(!R||!ac) return; const t=ac.currentTime;R.last=t;
  const s=Math.max(0,Math.min(1.2,speed)),e=Math.min(1,s*R.en),p=Math.max(0,Math.min(1,prog)),L=R.lv*lvl;
  const go=(prm,v,tc=.06)=>{prm.cancelScheduledValues(t);prm.setTargetAtTime(v,t,tc)};
  go(R.bp.frequency,300*Math.pow(14,e));go(R.ng.gain,.075*L*Math.pow(s,.8));
  const tone=.032*L*Math.pow(Math.min(1,s*1.3),.6);go(R.og.gain,tone);go(R.tg.gain,tone*.55);
  go(R.lp.frequency,700*Math.pow(7.4,e));go(R.trem.frequency,3+12*e,.1);
  for(const {o,hz} of R.os) go(o.frequency,hz*Math.pow(2,R.top*p/12),.08); }
function riseSkip(){}
function riseStop(fast){ const R=riseN;if(!R||!ac) return; riseN=null;clearInterval(R.dog); const t=ac.currentTime;
  for(const g of [R.ng.gain,R.og.gain,R.tg.gain]){ g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.setTargetAtTime(0,t,fast?.01:.025); }
  R.src.forEach(s=>{try{s.stop(t+.2)}catch(e){}}); }
const SFX={
  whoosh(){ if(PICK.rise==="old"){ noise({dur:.7,vol:.22,type:"bandpass",f:300,f2:5000,q:1.5}); tone({type:"sawtooth",f:120,f2:700,dur:.6,vol:.06,filt:{type:"lowpass",f:2500}}); return; }
    nz({dur:.75,vol:.16,type:"bandpass",f:250,f2:6000,q:1.2,a:.3,r:.4,pan:-.3}); nz({t:.05,dur:.75,vol:.12,type:"bandpass",f:300,f2:7000,q:1.2,a:.3,r:.4,pan:.3});
    v({ins:"p50",f:deg(1,-1),f2:deg(1,1),dur:.6,vol:.035,a:.4,r:.05,filt:{type:"highpass",f:300}}); },
  pass(k){ if(PICK.rise==="old"){ const n=["C5","E5","G5","C6","E6","G6"][Math.min(5,k)]; tone({type:"square",f:n,dur:.08,vol:.09}); tone({type:"square",f:n,t:.08,dur:.14,vol:.07,detune:1200}); noise({dur:.08,vol:.08,f:6000}); return; }
    const n=[1,3,5,8,10,12][Math.min(5,k)],p=(k%2?.25:-.25); v({ins:"p25",f:deg(n,1),dur:.05,vol:.07,pan:p,rev:.15}); v({ins:"p12",f:deg(n,2),t:.05,dur:.12,vol:.05,r:.1,pan:-p,dly:.15}); nz({dur:.05,vol:.05,f:7000}); },
  riseStart(tier){ riseStart(tier); },
  riseDrive(sp,p){ riseDrive(sp,p); },
  riseSkip(){},
  riseStop(){ riseStop(); },
  stall(){ for(let i=0;i<3;i++){ tone({type:"sine",f:60,f2:45,t:i*.45,dur:.25,vol:.5}); tone({type:"triangle",f:"A2",t:i*.45,dur:.2,vol:.1}); } },
  pop(){ if(PICK.rise==="old"){ tone({type:"square",f:"C6",f2:"C7",dur:.12,vol:.1}); noise({dur:.15,vol:.15,f:3000}); return; }
    v({ins:"p25",f:deg(5,1),f2:deg(5,2),dur:.06,vol:.05,r:.04}); nz({dur:.08,vol:.06,type:"highpass",f:4000,rev:.1}); },
  sad(){ tone({type:"square",f:"E5",dur:.12,vol:.08}); tone({type:"square",f:"C5",t:.14,dur:.12,vol:.08}); tone({type:"square",f:"A4",t:.28,dur:.3,vol:.08}); tone({type:"triangle",f:"A2",f2:"E2",t:.28,dur:.5,vol:.18}); },
  vaultOpen(){ noise({dur:1.4,vol:.22,type:"lowpass",f:200,f2:2000,q:1}); tone({type:"sawtooth",f:55,f2:220,dur:1.3,vol:.08,filt:{type:"lowpass",f:900}}); [1,3,5,8,10,12].forEach((n,i)=>tone({type:"square",f:mhz(deg(n)),t:1.2+i*.07,dur:.12,vol:.07,rev:.2})); noise({t:1.2,dur:.6,vol:.12,f:5000}); },
  vaultClose(){ tone({type:"sine",f:120,f2:40,dur:.5,vol:.5}); noise({dur:.35,vol:.3,type:"lowpass",f:700}); tone({type:"square",f:"C3",t:.45,dur:.15,vol:.08}); tone({type:"square",f:"B2",t:.62,dur:.4,vol:.08}); },
  zoink(){ tone({type:"sine",f:70,f2:30,dur:1.2,vol:.55}); noise({dur:.5,vol:.25,type:"lowpass",f:400}); tone({type:"sawtooth",f:"C2",t:.1,dur:1.6,vol:.07,filt:{type:"lowpass",f:500}}); },
  glitch(){ for(let i=0;i<14;i++) tone({type:"square",f:200+Math.random()*1800,t:i*.05,dur:.04,vol:.06}); noise({dur:.6,vol:.12,type:"bandpass",f:2500,q:6}); tone({type:"sawtooth",f:80,f2:600,t:.7,dur:.3,vol:.06}); },
  door(){ for(let i=0;i<10;i++) noise({t:i*.05,dur:.04,vol:.09,type:"bandpass",f:900+Math.random()*500,q:3}); tone({type:"square",f:"C3",t:.52,dur:.08,vol:.07}); },
  beep(){ tone({type:"square",f:"E6",dur:.06,vol:.06}); tone({type:"square",f:"B5",t:.08,dur:.06,vol:.06}); tone({type:"square",f:"E6",t:.16,dur:.1,vol:.06}); },
  lift(){ tone({type:"square",f:"C5",f2:"C6",dur:.15,vol:.07}); noise({t:.15,dur:.4,vol:.08,type:"bandpass",f:4000,q:2}); },
  nope(){ tone({type:"square",f:"G3",dur:.1,vol:.1}); tone({type:"square",f:"D3",t:.12,dur:.2,vol:.1}); },
  bait(){ coin(0,deg(5,2),.1); coin(.1,deg(1,3),.1); },
  click(){ const p=1+Math.random()*.25; tone({type:"square",f:1900*p,f2:1200*p,dur:.025,vol:.06}); noise({dur:.02,vol:.05,f:5000}); },
  blip(){ tone({type:"square",f:mhz(deg(3,1)),dur:.05,vol:.08}); tone({type:"square",f:mhz(deg(7,1)),t:.05,dur:.07,vol:.08}); },
  submit(){ noise({dur:.28,vol:.16,type:"bandpass",f:600,f2:5000,q:2}); tone({type:"square",f:mhz(deg(1)),f2:mhz(deg(1,1)),dur:.18,vol:.08}); tone({type:"triangle",f:mhz(deg(5,1)),t:.12,dur:.15,vol:.12}); },
  buzz(){ tone({type:"square",f:"D3",dur:.13,vol:.13,detune:-15}); tone({type:"square",f:"D3",dur:.13,vol:.1,detune:25}); tone({type:"square",f:"A#2",t:.15,dur:.22,vol:.13,detune:-15}); tone({type:"square",f:"A#2",t:.15,dur:.22,vol:.1,detune:25}); },
  chime(){ bellTone(0,deg(3,2),.12,.7); bellTone(.11,deg(5,2),.12,.9); },
  tick(hi){ tone({type:"square",f:hi?2400:1600,dur:.03,vol:.1}); noise({dur:.015,vol:.06,f:6000}); },
  timesup(){ tone({type:"sine",f:160,f2:38,dur:.5,vol:.5}); noise({dur:.25,vol:.15,type:"lowpass",f:900}); tone({type:"square",f:"E3",t:.08,dur:.18,vol:.07}); tone({type:"square",f:"C3",t:.26,dur:.35,vol:.07}); },
  countdown(){ [0,1,2].forEach(i=>tone({type:"square",f:mhz(deg(5)),t:i*.8,dur:.12,vol:.11})); tone({type:"square",f:mhz(deg(5,1)),t:2.4,dur:.35,vol:.13}); tone({type:"triangle",f:mhz(deg(5)),t:2.4,dur:.35,vol:.14}); },
  t_tech(){ tierSting("tech"); },
  t_pocket(){ tierSting("pocket"); },
  t_allow(){ tierSting("allow"); },
  t_butler(){ tierSting("butler"); },
  t_prop(){ tierSting("prop"); },
  t_oiat(){ playTier("oiat",PICK.oiat); },
  rain(){ for(let i=0;i<22;i++) coin(Math.random()*1.6,deg(PENT[Math.random()*5|0],2),.04+Math.random()*.03,Math.random()*1.2-.6,.15); },
  count(k=2){ if(PICK.count==="old"){ const n=24; for(let i=0;i<n;i++) tone({type:"square",f:600*Math.pow(2,i/18),t:i*.042,dur:.03,vol:.07}); coin(n*.042+.02,deg(5,2),.12); return; }
    const n=[6,8,12,16,22][Math.min(4,k)]; let t=0,gap=.085; const sc=[1,2,3,5,6];
    for(let i=0;i<n;i++){ const d=sc[i%5]+7*Math.floor(i/5); v({ins:"p12",f:deg(d,1),t,dur:.03,vol:.05+i/n*.02,r:.02,pan:(i%2?.15:-.15)}); t+=gap; gap=Math.max(.05,gap*.94); }
    coin(t+.02,deg(1,3),.09,0,.2); },
  oiatmoment(){ stopMusic(true); clearTimeout(oiatT); tone({type:"sine",f:80,dur:.3,vol:.4}); noise({dur:.12,vol:.3,type:"lowpass",f:1500});
    if(!playScream(.25)){ oiatF1=setTimeout(()=>{ tone({type:"sawtooth",f:"A4",f2:"E5",dur:.35,vol:.07,curve:"lin",filt:{type:"lowpass",f:2500}}); tone({type:"sawtooth",f:"E5",f2:"C5",t:.35,dur:.9,vol:.07,curve:"lin",filt:{type:"lowpass",f:2500}}); },550); }
    oiatF2=setTimeout(()=>SFX.t_oiat(),900); oiatT=setTimeout(()=>{ if(!timer) playSong(jackpotSong); },4600); },
  cont(){ tone({type:"square",f:mhz(deg(3,1)),dur:.05,vol:.09}); tone({type:"square",f:mhz(deg(7,1)),t:.05,dur:.09,vol:.09}); noise({dur:.06,vol:.06,f:5000}); }
};
let oiatT=null,oiatF1=null,oiatF2=null,screamBuf=null,screamBytes=null,jackpotSong="oiatA";
export async function preloadScream(url){ try{ const r=await fetch(url); screamBytes=await r.arrayBuffer(); loadScream(); }catch(e){} }
export function setScreamBytes(b){ screamBytes=b; loadScream(); }
function loadScream(){ if(screamBuf||!ac||!screamBytes) return; ac.decodeAudioData(screamBytes.slice(0)).then(b=>screamBuf=b).catch(()=>{}); }
function playScream(t=0){ if(!screamBuf) return false; const src=ac.createBufferSource(),g=ac.createGain(); src.buffer=screamBuf; g.gain.value=.32; src.connect(g); g.connect(sfxBus); src.start(ac.currentTime+t); return true; }
export function continueBack(){ init(); clearTimeout(oiatT); if(!timer||song!==SONGS[gameSong]) playSong(gameSong); }
let gameSong="gameA";
export function setSongs(o){ Object.assign(ALIAS,o); if(o.game) gameSong=o.game; if(o.oiat) jackpotSong=o.oiat; }
export function currentSong(){ return timer?song:null; }
export function isGame(){ return !!timer&&song===SONGS[gameSong]; }
export function debugState(){ const name=song?Object.keys(SONGS).find(k=>SONGS[k]===song):null; return {ctx:ac?ac.state:null,scream:!!screamBuf,song:timer?name:null,stage,want,shift,rising,gains:parts.map(x=>+x.g.gain.value.toFixed(2))}; }
export function stingKey(m){ stingRoot=m; }
Object.assign(ALIAS,{game:"gameA",oiat:"oiatA",victory:"victoryA",title:"titleC",titleAlt:"titleA"});
export {init,SFX,TIER,playTier,LV,playSong,stopMusic,setLevel,SONGS,duck,ac as _ac};

{
const M1="A4 . . D5 . . E5 . F5 . E5 . D5 . . . C5 . . A4 . . C5 . D5 . . . . . . . A#4 . . D5 . . F5 . G5 . F5 . D5 . . . F5 . . G5 . . A5 . A5 . G5 . E5 . . .";
const M2="A4 . . D5 . . E5 . F5 . E5 . D5 . . . C5 . . A4 . . C5 . D5 . . . . . . . A#4 . . D5 . . F5 . G5 . A5 . A#5 . A5 . F5 . D5 . F5 . A5 . G5 . . . E5 . C5 .";
const MB="F5 . . . D5 . F5 . A#5 . . . A5 . G5 . G5 . . . E5 . G5 . C6 . . . A#5 . A5 . A5 . . . . . . . F5 . A5 . D6 . . . C6 . A5 . F5 . D5 . E5 . F5 . A5 . . . A#5 . . . A5 . G5 . D5 . . . G5 . A#5 . D6 . . . C6 . A#5 . F5 . . . A#5 . D6 . C#6 . . . . . . . E6 . . . C#6 . A5 . E5 . . . G5 . . . A5 . . . C#6 . E6 .";
const M3="A5 . . D6 . . E6 . F6 . E6 . D6 . . . C6 . . A5 . . C6 . D6 . . . F6 . E6 . A#5 . . D6 . . F6 . G6 . F6 . D6 . . . F6 . . G6 . . A6 . G6 . . . E6 . . .";
const lead=[M1,M2,MB,M1,M3].join(" ");
const bar=s=>s,rep=(s,n)=>Array(n).fill(s).join(" ");
const K4="x . . . x . . . x . . . x . . .",K4b="x . . . x . . . x . . . x . x .";
SONGS.gameA={bpm:126,root:2,mode:"minor",sting:65,fillEvery:8,crashOn:[3,6,8],shift:[0,0,0,0,0,0,0,2,2,3],
 prog:"Dm,F Bb,C Dm,F Bb,C Dm,F Bb,C Dm,F Bb,C Bb C Dm Dm Gm Bb A A Dm,F Bb,C Dm,F Bb,C Dm,F Bb,C Dm,F Bb,C",
 parts:[
  {id:"bass",ins:"tri",vol:0.11,len:1,gen:"bass",oct:2,rhythm:"x.o.x.o.x.o.x.o.",st:[0,4]},
  {id:"bass2",ins:"tri",vol:0.095,len:1,gen:"bass",oct:2,rhythm:"x.oxx.o.x.oxx.of",st:[8,9]},
  {id:"bassSp",ins:"tri",vol:0.1,len:1,gen:"bass",oct:2,rhythm:".o.o.o.o.o.o.o.o",st:[6,7]},
  {id:"sub",ins:"sine",vol:0.056,len:15,gen:"bass",oct:1,rhythm:"x...............",st:[5,7],a:.05,r:.3},
  {id:"kick",ins:"kick",drum:"kick",vol:0.12,pat:rep(K4,7)+" "+K4b,st:[0,4]},
  {id:"kickBd",drum:"kick",vol:0.1,pat:"x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .",st:[5,5]},
  {id:"kickHalf",drum:"kick",vol:0.11,pat:"x . . . . . . . . . x . . . . .",st:[6,7]},
  {id:"kickFull",drum:"kick",vol:0.12,pat:K4b,st:[8,9]},
  {id:"stab",ins:"p12",vol:0.05,len:1,gen:"chord",oct:4,voices:[0,1,2],rhythm:"..x...x...x...x.",st:[0,1],pan:.25,rev:.15},
  {id:"hat8",drum:"hat",vol:0.15,pat:". . x . . . x . . . x . . . x .",st:[1,1],pan:-.2},
  {id:"hat16",drum:"hat",vol:0.15,pat:"X . g . x . g . X . g . x . g g",st:[2,4],pan:-.2},
  {id:"hat16b",drum:"hat",vol:0.14,pat:"X g x g X g x g X g x g X g x g",st:[8,9],pan:-.2},
  {id:"shaker",drum:"shaker",vol:0.06,pat:"g g x g g g x g g g x g g g x g",st:[6,7],pan:.3},
  {id:"ohat",drum:"ohat",vol:0.075,pat:". . . . . . . . . . . . . . x .",st:[3,4],pan:.25},
  {id:"ohat2",drum:"ohat",vol:0.035,pat:". . x . . . x . . . x . . . x .",st:[8,9],pan:.25},
  {id:"snare",drum:"snare",vol:0.18,pat:". . . . x . . . . . . . x . . .",fill:[". . . . x . . . . . . . x . x x",". . . . x . . . . . x . x x x x",". . . . x . . . x x . x x . x x"],st:[2,4]},
  {id:"snareHalf",drum:"snare",vol:0.18,pat:". . . . . . . . x . . . . . . .",fill:[". . . . . . . . x . . . x x x x"],st:[6,7],rev:.2},
  {id:"snareFull",drum:"snare",vol:0.19,pat:". . . . x . . . . . . . x . . .",fill:[". . . . x . . . x . x . x x x x",". . . . x . x x . x x . x x x x"],st:[8,9]},
  {id:"arp",ins:"p25",vol:0.055,len:1,gen:"arp",oct:4,shape:[0,1,2,3,2,1,0,1],st:[2,4],pan:-.3,rev:.12,cut:3000},
  {id:"arpSp",ins:"p12",vol:0.048,len:1,gen:"arp",oct:5,shape:[0,1,2,3,4,3,2,1],st:[6,9],pan:-.35,rev:.3,dly:.2},
  {id:"lead",ins:"sqd",vol:0.12,len:2,pat:lead,st:[1,4],q:4,vib:14,rev:.12,dly:.12},
  {id:"leadSp",ins:"sqd",vol:0.12,len:2,pat:lead,st:[6,9],q:4,vib:16,rev:.25,dly:.22},
  {id:"leadBd",ins:"p50",vol:.03,len:6,pat:lead,st:[5,5],vib:12,rev:.45,dly:.3,a:.04,r:.3},
  {id:"harm",ins:"p25",vol:0.07,len:2,from:"lead",harm:"up",st:[3,4],pan:.35,rev:.15,q:4},
  {id:"harmSp",ins:"p25",vol:0.055,len:2,from:"leadSp",harm:"up",st:[7,9],pan:.35,rev:.25,q:4},
  {id:"echo",ins:"p12",vol:0.05,len:1,from:"lead",lag:3,tr:12,st:[4,4],pan:.45,rev:.2},
  {id:"echoSp",ins:"p12",vol:0.025,len:1,from:"leadSp",lag:3,tr:12,st:[6,9],pan:.5,rev:.3},
  {id:"oct",ins:"p12",vol:0.045,len:2,from:"lead",tr:12,st:[4,4],pan:-.15,q:4},
  {id:"pad",ins:"pad",vol:0.034,len:16,gen:"chord",oct:3,voices:[0,1,2,3],rhythm:"x...............",st:[4,9],rev:.4,cut:1500},
  {id:"spark",ins:"bell",vol:0.026,gen:"spark",oct:6,chance:.25,rhythm:"x.x.x.x.x.x.x.x.",st:[5,9],pan:.5,rev:.5,r:.6},
  {id:"spark2",ins:"bell",vol:0.024,gen:"spark",oct:6,chance:.2,rhythm:".x.x.x.x.x.x.x.x",st:[6,9],pan:-.5,rev:.5,r:.6},
  {id:"riseArp",ins:"p12",vol:.035,len:1,gen:"arp",oct:5,shape:[0,1,2,3,4,5,6,7,8,7,6,5,4,3,2,1],rise:true,pan:.2,rev:.2},
  {id:"riseHat",drum:"ohat",vol:.04,pat:". . x . . . x . . . x . . . x .",rise:true,pan:-.3}
 ]};
}
{
/* jackpot tracks (One in a Trillion), F major, loop until Continue */
const T=s=>s.trim().split(/\s+/).map(t=>{const[n,l]=t.split(":");return[n,+(l||1)]});
const ST=m=>{const o=[];for(const[n,d]of T(m)){o.push(n==="."?null:[n,d]);for(let i=1;i<d;i++)o.push(null)}return o};
/* one part per note length so every note sounds for its written value */
const DUR={},LN=d=>d===1?.9:Math.min(d-.25,12);
const voice=(id,m,base,keep=()=>1)=>{const a=ST(m),ds=[...new Set(a.filter(Boolean).map(e=>e[1]))].sort((x,y)=>x-y);DUR[id]=ds;return ds.map(d=>({...base,id:id+d,len:LN(d),pat:a.map((e,s)=>e&&e[1]===d&&keep(s>>4)?e[0]:".").join(" ")}))};
const follow=(id,src,base)=>DUR[src].map(d=>({...base,id:id+d,from:src+d,len:LN(d)}));
const B=(n,f,sep=" ")=>Array.from({length:n},(_,b)=>f(b)).join(sep);
const Z=". . . . . . . . . . . . . . . .",RZ="................";

/* ---- A: Champagne Shower, 150 BPM, 24 bars A A' B ---- */
{
const a1="C5:2 F5:2 A5:2 C6:4 A5:2 C6:2 D6:2",a2="E6:3 D6:1 C6:4 G5:2 A5:2 G5:2 E5:2",a3="F5:2 A5:2 D6:4 C6:2 A5:2 F6:4",a4="D6:3 C6:1 Bb5:2 A5:2 Bb5:2 D6:2 F6:2 D6:2",
 a5="C6:2 C6:2 A5:2 C6:2 F6:6 E6:2",a6="E6:2 D6:2 E6:2 G6:4 E6:2 C6:4",a7="D6:2 F6:2 D6:2 Bb5:2 F5:2 Bb5:2 D6:4",a8="C6:4 E6:2 G6:2 E6:2 C6:2 G5:2 E5:2",
 a13="F6:2 E6:1 F6:1 C6:2 A5:2 F5:2 A5:2 C6:2 F6:2",a14="G6:4 E6:2 C6:2 E6:2 D6:2 C6:2 G5:2",a15="Bb5:2 D6:2 F6:4 D6:2 F6:2 G6:4",a16="E6:2 F6:2 G6:2 A6:2 G6:4 E6:2 C6:2",
 b1="D6:6 C6:2 Bb5:4 F5:4",b2="G5:2 C6:2 E6:4 G6:4 E6:4",b3="E6:6 D6:2 C6:4 A5:4",b4="F5:2 A5:2 D6:4 F6:4 E6:2 D6:2",
 b5="D6:6 Bb5:2 G5:4 Bb5:4",b6="F6:6 D6:2 Bb5:4 D6:4",b7="F6:4 C6:2 F6:2 G6:4 F6:2 G6:2",b8="E6:2 G6:2 E6:2 C6:2 G5:2 C6:2 G5:2 E5:2";
const mel=[a1,a2,a3,a4,a5,a6,a7,a8, a1,a2,a3,a4,a13,a14,a15,a16, b1,b2,b3,b4,b5,b6,b7,b8].join(" ");
const inB=b=>b>=16,inA2=b=>b>=8&&b<16;
const sec=b=>b%8;
SONGS.oiatA={bpm:150,root:5,mode:"major",sting:65,fillEvery:8,
 prog:"F C Dm Bb F C Bb C  F C Dm Bb F C Bb C  Bb C Am Dm Gm Bb Csus4 C",
 parts:[
  ...voice("ld",mel,{ins:"sqd",vol:.115,vib:14,rev:.14,dly:.12}),
  ...follow("lo","ld",{ins:"p25",vol:.042,tr:-12,pan:-.2,rev:.1,cut:2600}),
  ...voice("hs",mel,{ins:"p25",vol:0,st:[99,99]},b=>b>=8),
  ...follow("hm","hs",{ins:"p25",vol:.048,harm:"up",pan:.38,rev:.18,cut:3200}),
  {id:"bass",ins:"tri",vol:.105,len:1,gen:"bass",oct:2,rhythm:B(24,b=>sec(b)===7?"x.o.x.o.xoxofo.o":inB(b)?"x.oxx.o.x.oxx.o.":"x.o.x.o.x.o.x.o.","")},
  {id:"sub",ins:"sine",vol:.04,len:7,gen:"bass",oct:1,rhythm:"x.......x.......",a:.01,r:.15},
  {id:"kick",drum:"kick",vol:.12,pat:B(24,b=>sec(b)===7?"x . . . x . . . x . . . x . x x":"x . . . x . . . x . . . x . . .")},
  {id:"clap",drum:"clap",vol:.13,pat:". . . . x . . . . . . . x . . .",rev:.18},
  {id:"snare",drum:"snare",vol:.11,pat:". . . . x . . . . . . . x . . .",fill:[". . . . x . . . x . x x x x x x",". . . . x . . . x x x x X X X X",". . . . x . x . x x . x x x x x"]},
  {id:"hat",drum:"hat",vol:.12,pat:"X g x g X g x g X g x g X g x g",pan:-.25},
  {id:"ohat",drum:"ohat",vol:.06,pat:B(24,b=>b>=8?". . x . . . x . . . x . . . x .":Z),pan:.28},
  {id:"coin",drum:"coin",vol:.032,pat:B(24,b=>sec(b)===3?". . . . . . . . . . . . . . x .":sec(b)===7?". . . . . . . . x . . . x . x .":Z),pan:.4,rev:.25,dly:.2},
  {id:"crash",drum:"crash",vol:.1,pat:B(24,b=>b%8===0?"x"+" .".repeat(15):Z)},
  {id:"arp",ins:"p25",vol:.04,len:1,gen:"arp",oct:4,shape:[0,1,2,3,2,1,0,1],pan:-.32,rev:.12,cut:3000},
  {id:"stab",ins:"p50",vol:.032,len:1,gen:"chord",oct:4,voices:[0,1,2],rhythm:B(24,b=>inB(b)?RZ:"..x...x...x...x.",""),pan:.3,rev:.15,cut:2400},
  {id:"brass",ins:"saw2",vol:.04,len:7,gen:"chord",oct:3,voices:[1,2,3],rhythm:B(24,b=>inB(b)?"x.......x.......":RZ,""),cut:1800,rev:.25,a:.02},
  {id:"pad",ins:"pad",vol:.03,len:16,gen:"chord",oct:3,voices:[0,1,2,3],rhythm:B(24,b=>inB(b)?"x...............":RZ,""),rev:.45,cut:1500},
  {id:"spark",ins:"bell",vol:.022,gen:"spark",oct:6,chance:.3,rhythm:"x.x.x.x.x.x.x.x.",pan:.5,rev:.5,r:.6},
  {id:"spark2",ins:"bell",vol:.02,gen:"spark",oct:6,chance:.25,rhythm:".x.x.x.x.x.x.x.x",pan:-.5,rev:.5,r:.6}
 ]};
}

/* ---- B: Gold Rain, 96 BPM halftime anthem, 16 bars A B ---- */
{
const g=["C5:4 F5:4 A5:6 G5:2","E5:4 A5:4 C6:8","D6:6 C6:2 Bb5:4 F5:4","A5:8 G5:4 F5:4","F5:4 A5:4 D6:6 E6:2","E6:8 D6:4 C6:4","D6:4 Bb5:4 C6:4 E6:4","F6:6 G6:2 E6:8",
 "A5:4 D6:4 F6:8","F6:6 E6:2 D6:8","C6:4 A5:4 C6:4 F6:4","G6:12 E6:4","F6:4 E6:4 D6:4 A5:4","Bb5:4 D6:4 F6:8","G6:6 F6:2 D6:4 Bb5:4","C6:4 F6:4 E6:8"];
const mel=g.join(" ");
const inB=b=>b>=8;
SONGS.oiatB={bpm:96,root:5,mode:"major",sting:65,fillEvery:8,
 prog:"F Am Bb F Dm C Bb,C Csus4,C  Dm Bb F C Dm Bb Gm Csus4,C",
 parts:[
  ...voice("ld",mel,{ins:"sqd",vol:.125,vib:16,rev:.22,dly:.16,r:.12}),
  ...follow("br","ld",{ins:"saw2",vol:.085,tr:-12,cut:1700,rev:.2,pan:-.15}),
  ...voice("hs",mel,{ins:"p25",vol:0,st:[99,99]},inB),
  ...follow("hm","hs",{ins:"p25",vol:.05,harm:"up",pan:.35,rev:.25,cut:3000,r:.1}),
  ...follow("gl","hs",{ins:"bell",vol:.024,tr:12,pan:-.4,rev:.4,r:.7}),
  {id:"bass",ins:"tri",vol:.075,len:6,gen:"bass",oct:2,rhythm:"x.........x...o.",r:.08},
  {id:"sub",ins:"sine",vol:.05,len:15,gen:"bass",oct:1,rhythm:"x...............",a:.03,r:.3},
  {id:"pad",ins:"pad",vol:.047,len:16,gen:"chord",oct:3,voices:[0,1,2,3],rhythm:"x...............",rev:.5,cut:1800},
  {id:"saws",ins:"saw2",vol:.05,len:7.5,gen:"chord",oct:4,voices:[0,1,2],rhythm:"x.......x.......",cut:2200,rev:.3,a:.03,pan:.15},
  {id:"bells",ins:"bell",vol:.034,gen:"arp",oct:5,rate:2,shape:[0,1,2,3,2,1,0,2],pan:.4,rev:.4,r:.9},
  {id:"kick",drum:"kick",vol:.14,pat:"x . . . . . . . . . x . . . . ."},
  {id:"snare",drum:"snare",vol:.17,pat:". . . . . . . . x . . . . . . .",rev:.35,fill:[". . . . . . . . x . . . x x x x",". . . . . . . . x . x . x x X X"]},
  {id:"clap",drum:"clap",vol:.09,pat:". . . . . . . . x . . . . . . .",rev:.35},
  {id:"hat",drum:"hat",vol:.1,pat:B(16,b=>inB(b)?"x g x g x g x g x g x g x g x g":"x . x . x . x . x . x . x . x g"),pan:-.25},
  {id:"shaker",drum:"shaker",vol:.05,pat:"g g x g g g x g g g x g g g x g",pan:.3},
  {id:"ohat",drum:"ohat",vol:.05,pat:B(16,b=>inB(b)?". . . . . . . . . . . . . . x .":Z),pan:.25},
  {id:"tom",drum:"tom",vol:.12,pat:B(16,b=>b%8===7?". . . . . . . . h . h m m . l l":Z),rev:.2},
  {id:"crash",drum:"crash",vol:.11,pat:B(16,b=>b%8===0?"x"+" .".repeat(15):Z)},
  {id:"spark",ins:"bell",vol:.024,gen:"spark",oct:6,chance:.35,rhythm:"x.x.x.x.x.x.x.x.",pan:.55,rev:.55,r:.8},
  {id:"spark2",ins:"bell",vol:.022,gen:"spark",oct:6,chance:.3,rhythm:".x.x.x.x.x.x.x.x",pan:-.55,rev:.55,r:.8}
 ]};
}

/* ---- C: Victory Lap, 132 BPM disco funk, 24 bars A A' B ---- */
{
const c1=".:2 C6:2 A5:1 C6:3 E6:2 C6:2 A5:2 G5:2",c2="F5:2 G5:2 .:2 Bb5:2 D6:3 C6:1 Bb5:2 G5:2",c3=".:2 E6:2 C6:1 E6:3 G6:2 E6:2 C6:2 A5:2",c4="Bb5:3 A5:1 F5:2 D5:2 F5:4 .:4",
 c6="F5:2 G5:2 .:2 Bb5:2 D6:3 F6:1 D6:2 Bb5:2",c7="C6:2 E6:2 A5:2 C6:2 D6:2 F6:2 A5:2 D6:2",c8="Bb5:2 D6:2 F6:2 D6:2 E6:3 C6:1 G5:4",
 c12="Bb5:2 D6:2 F6:2 A6:2 G6:2 F6:2 D6:2 C6:2",c16="G5:2 Bb5:2 D6:2 F6:2 E6:2 G6:2 C6:4",
 d=["F6:6 E6:2 D6:8","E6:6 D6:2 C6:8","Bb5:4 D6:4 F6:4 D6:4","E6:6 C6:2 A5:8","D6:2 F6:2 A6:4 G6:2 F6:2 D6:4","E6:2 G6:2 A6:4 G6:2 E6:2 C6:4","D6:2 F6:2 G6:4 F6:2 D6:2 Bb5:4","C6:2 E6:2 G6:2 Bb6:2 G6:2 E6:2 C6:2 G5:2"];
const mel=[c1,c2,c3,c4,c1,c6,c7,c8, c1,c2,c3,c12,c1,c6,c7,c16, ...d].join(" ");
const inB=b=>b>=16,sec=b=>b%8;
SONGS.oiatC={bpm:132,root:5,mode:"major",sting:65,fillEvery:8,
 prog:"Fmaj7 Gm7 Am7 Bbmaj7 Fmaj7 Gm7 Am7,Dm7 Gm7,C7  Fmaj7 Gm7 Am7 Bbmaj7 Fmaj7 Gm7 Am7,Dm7 Gm7,C7  Bbmaj7 Am7 Gm7 Fmaj7 Bbmaj7 Am7 Gm7 C7",
 parts:[
  ...voice("ld",mel,{ins:"sqd",vol:.12,vib:12,rev:.12,dly:.14}),
  ...follow("lo","ld",{ins:"p50",vol:.03,tr:-12,pan:.15,cut:2000}),
  ...voice("hs",mel,{ins:"p25",vol:0,st:[99,99]},b=>b>=8&&b<16),
  ...follow("hm","hs",{ins:"p25",vol:.045,harm:"up",pan:.38,rev:.15,cut:3200}),
  {id:"bass",ins:"tri",vol:.13,len:1.6,gen:"bass",oct:2,rhythm:"x..x..x...x..x.."},
  {id:"pop",ins:"p25",vol:.045,len:.8,gen:"bass",oct:2,rhythm:"....o.......o..o",cut:2200,pan:.1},
  {id:"gtr",ins:"p12",vol:.04,len:.6,gen:"chord",oct:4,voices:[1,2,3,4],rhythm:"..x..x.x..x..x.x",pan:-.4,cut:3500,rev:.1},
  {id:"keys",ins:"p50",vol:.026,len:1.2,gen:"chord",oct:4,voices:[0,1,2,3],rhythm:B(24,b=>inB(b)?RZ:"......x.......x.",""),pan:.35,cut:2200,rev:.15},
  {id:"str",ins:"pad",vol:.034,len:16,gen:"chord",oct:4,voices:[0,1,2,3],rhythm:B(24,b=>inB(b)?"x...............":RZ,""),rev:.45,cut:2400,a:.35},
  {id:"hit",ins:"saw2",vol:.05,len:1.5,gen:"chord",oct:4,voices:[0,1,2],rhythm:B(24,b=>sec(b)===7?"x..x..x.........":RZ,""),cut:3000,rev:.25},
  {id:"kick",drum:"kick",vol:.135,pat:"x . . . x . . . x . . . x . . ."},
  {id:"clap",drum:"clap",vol:.3,pat:". . . . x . . . . . . . x . . .",rev:.15,fill:[". . . . x . . . . . . . x . x x",". . . . x . . . . . x . x x x x"]},
  {id:"snr",drum:"snare",vol:.07,pat:". . . . x . . . . . . . x . . .",pan:.05},
  {id:"ohat",drum:"ohat",vol:.075,pat:". . x . . . x . . . x . . . x .",pan:.25},
  {id:"hat",drum:"hat",vol:.09,pat:"x g . g x g . g x g . g x g . g",pan:-.25},
  {id:"coin",drum:"coin",vol:.03,pat:B(24,b=>sec(b)===3||sec(b)===7?". . . . . . . . . . . . . . x .":Z),pan:-.4,rev:.25,dly:.2},
  {id:"crash",drum:"crash",vol:.1,pat:B(24,b=>b%8===0?"x"+" .".repeat(15):Z)},
  {id:"spark",ins:"bell",vol:.022,gen:"spark",oct:6,chance:.25,rhythm:B(24,b=>inB(b)?"x.x.x.x.x.x.x.x.":RZ,""),pan:.5,rev:.5,r:.6}
 ]};
}
}
{
/* results screen victory tracks: short intro (plays once) chains into a long loop */
const T=s=>s.trim().split(/\s+/).map(t=>{const[n,l]=t.split(":");return[n,+(l||1)]});
const ST=m=>{const o=[];for(const[n,d]of T(m)){o.push(n==="."?null:[n,d]);for(let i=1;i<d;i++)o.push(null)}return o};
/* one part per note length so every note sounds for its written value */
const DUR={},LN=d=>d===1?.9:Math.min(d-.25,12);
const voice=(id,m,base,keep=()=>1)=>{const a=ST(m),ds=[...new Set(a.filter(Boolean).map(e=>e[1]))].sort((x,y)=>x-y);DUR[id]=ds;return ds.map(d=>({...base,id:id+d,len:LN(d),pat:a.map((e,s)=>e&&e[1]===d&&keep(s>>4)?e[0]:".").join(" ")}))};
const follow=(id,src,base)=>DUR[src].map(d=>({...base,id:id+d,from:src+d,len:LN(d)}));
const B=(n,f,sep=" ")=>Array.from({length:n},(_,b)=>f(b)).join(sep);
const Z=". . . . . . . . . . . . . . . .",RZ="................",X1="x"+" .".repeat(15);

/* ---- A: Rich Ending, C major, 130 BPM chip pop, B section lifts to D major ---- */
{
const iv="C5:2 C5:1 C5:1 F5:4 A5:4 C6:4  D6:2 D6:1 D6:1 B5:2 D6:2 G6:8";
SONGS.victoryA={bpm:130,root:0,mode:"major",sting:60,loop:false,next:"victoryALoop",prog:"F G",
 parts:[
  ...voice("ld",iv,{ins:"sqd",vol:.12,vib:14,rev:.18,dly:.12}),
  ...follow("br","ld",{ins:"saw2",vol:.07,tr:-12,cut:2200,rev:.2,pan:-.15}),
  {id:"hit",ins:"saw2",vol:.05,len:1.6,gen:"chord",oct:4,voices:[0,1,2],rhythm:"x.xx....x...x...x.xx....x.......",cut:2600,rev:.25,pan:.2},
  {id:"bass",ins:"tri",vol:.12,len:1.8,gen:"bass",oct:2,rhythm:"x.xx....x...x...x.xx....x.......",},
  {id:"kick",drum:"kick",vol:.13,pat:"x . . . . . . . x . . . x . . . x . . . . . . . x . . . . . . ."},
  {id:"snare",drum:"snare",vol:.13,pat:". . . . . . . . . . . . . . . . g g g g x x x x X X X X X X X X"},
  {id:"tom",drum:"tom",vol:.13,pat:". . . . . . . . l . . . m . h . . . . . . . . . . . . . . . . .",rev:.2},
  {id:"crash",drum:"crash",vol:.11,pat:X1+" "+Z}
 ]};
const A=["E5:2 G5:2 C6:3 B5:1 C6:2 D6:2 E6:4","C6:2 A5:2 E5:4 A5:2 B5:2 C6:4","A5:3 G5:1 F5:2 A5:2 C6:4 F6:4","D6:3 C6:1 B5:4 G5:4 .:4",
 "E5:2 G5:2 C6:3 B5:1 C6:2 D6:2 E6:2 G6:2","E6:2 C6:2 A5:4 E6:2 D6:2 C6:4","F6:3 E6:1 C6:2 A5:2 F5:2 A5:2 C6:2 E6:2","D6:4 B5:2 G5:2 B5:2 D6:2 B5:2 G5:2"];
const A2=[A[0],A[1],A[2],"D6:2 E6:2 D6:2 B5:2 G5:4 A5:2 B5:2","B5:2 G5:2 E5:4 G5:2 B5:2 E6:4","C6:2 E6:2 A6:4 G6:2 E6:2 C6:4","A5:2 C6:2 F6:4 G6:4 D6:2 B5:2","C#6:4 E6:4 A6:6 .:2"];
const Bm=["F#6:4 E6:2 D6:2 A5:4 D6:4","D6:3 C#6:1 B5:4 F#5:4 B5:4","B5:2 D6:2 G6:6 F#6:2 E6:4","C#6:4 E6:4 A6:4 G6:2 E6:2",
 "F#6:4 A6:4 F#6:2 E6:2 D6:4","F#6:4 D6:2 B5:2 C#6:2 D6:2 F#6:4","G6:4 E6:4 B5:4 E6:4","D6:4 B5:4 G5:2 A5:2 B5:2 G5:2"];
const A3=[A[4],A[5],A[6],"G6:4 F6:2 D6:2 B5:4 G5:4",A[0],A[1],"D6:2 F6:2 A6:4 A6:2 G6:2 F6:2 C6:2","G6:4 F6:2 D6:2 B5:2 G5:2 A5:2 B5:2"];
const mel=[...A,...A2,...Bm,...A3].join(" ");
const sec=b=>b>>3,inA1=b=>b<8,late=b=>b>=16;
SONGS.victoryALoop={bpm:130,root:0,mode:"major",sting:60,fillEvery:8,
 prog:"C Am F G C Am F G  C Am F G Em Am F,G A  D Bm G A D Bm Em G  C Am F G C Am Dm,F G",
 parts:[
  ...voice("ld",mel,{ins:"sqd",vol:.11,vib:14,rev:.15,dly:.12}),
  ...voice("hs",mel,{ins:"p25",vol:0,st:[99,99]},late),
  ...follow("hm","hs",{ins:"p25",vol:.048,harm:"up",pan:.36,rev:.18,cut:3200}),
  ...voice("es",mel,{ins:"p25",vol:0,st:[99,99]},b=>b>=24),
  ...follow("ec","es",{ins:"p12",vol:.03,lag:3,pan:-.45,rev:.25,cut:4000}),
  {id:"bass",ins:"tri",vol:.11,len:1,gen:"bass",oct:2,rhythm:B(32,b=>sec(b)===2?"x.oxx.o.x.oxx.o.":b%8===7?"x.o.x.o.x.oxo.oo":"x.o.x.o.x.o.x.o.","")},
  {id:"sub",ins:"sine",vol:.035,len:7,gen:"bass",oct:1,rhythm:"x.......x.......",a:.01,r:.15},
  {id:"kick",drum:"kick",vol:.12,pat:B(32,b=>b%8===7?"x . . . x . . . x . . . x . x .":"x . . . x . . . x . . . x . . .")},
  {id:"snare",drum:"snare",vol:.16,pat:". . . . x . . . . . . . x . . .",fill:[". . . . x . . . . . x . x x x x",". . . . x . . . x x . x x . x x",". . . . x . . . x . x . x x X X"]},
  {id:"hat",drum:"hat",vol:.13,pat:B(32,b=>inA1(b)?"x . x . x . x . x . x . x . x .":"X . g . x . g . X . g . x . g g"),pan:-.22},
  {id:"ohat",drum:"ohat",vol:.06,pat:B(32,b=>sec(b)>=2?". . x . . . x . . . x . . . x .":Z),pan:.25},
  {id:"crash",drum:"crash",vol:.1,pat:B(32,b=>b%8===0?X1:Z)},
  {id:"stab",ins:"p12",vol:.042,len:1,gen:"chord",oct:4,voices:[0,1,2],rhythm:B(32,b=>sec(b)===0||sec(b)===3?"..x...x...x...x.":RZ,""),pan:.25,rev:.15},
  {id:"arp",ins:"p25",vol:.04,len:1,gen:"arp",oct:4,shape:[0,1,2,3,2,1,0,1],rhythm:B(32,b=>inA1(b)?RZ:"xxxxxxxxxxxxxxxx",""),pan:-.3,rev:.12,cut:3000},
  {id:"pad",ins:"pad",vol:.032,len:16,gen:"chord",oct:3,voices:[0,1,2,3],rhythm:B(32,b=>late(b)?"x...............":RZ,""),rev:.45,cut:1500},
  {id:"spark",ins:"bell",vol:.022,gen:"spark",oct:6,chance:.25,rhythm:B(32,b=>sec(b)===2?"x.x.x.x.x.x.x.x.":RZ,""),pan:.5,rev:.5,r:.6}
 ]};
}

/* ---- B: Credits Roll, G major, 104 BPM, lush arps and a gentle lead ---- */
{
const ib="D5:2 G5:2 B5:2 D6:2 G6:8  A5:2 D6:2 G6:4 F#6:6 .:2";
SONGS.victoryB={bpm:104,root:7,mode:"major",sting:67,loop:false,next:"victoryBLoop",prog:"G Dsus4,D",
 parts:[
  ...voice("ld",ib,{ins:"p50",vol:.055,vib:12,rev:.3,dly:.2,a:.015,cut:2800}),
  ...follow("gl","ld",{ins:"bell",vol:.05,tr:12,pan:.3,rev:.4,r:1}),
  {id:"arp",ins:"p12",vol:.04,len:1,gen:"arp",oct:4,shape:[0,1,2,3,4,5,6,7,6,5,4,3,2,1,0,1],pan:-.35,rev:.3,dly:.2,cut:4000},
  {id:"pad",ins:"pad",vol:.045,len:16,gen:"chord",oct:3,voices:[0,1,2,3],rhythm:"x...............",rev:.5,cut:1700,a:.1},
  {id:"bass",ins:"tri",vol:.11,len:7,gen:"bass",oct:2,rhythm:"x.......x.......",r:.1},
  {id:"kick",drum:"kick",vol:.12,pat:"x . . . . . . . . . . . . . . . x . . . . . . . x . . . . . . ."},
  {id:"snare",drum:"snare",vol:.11,pat:". . . . . . . . . . . . . . . . . . . . . . . . g g x x X X X X",rev:.3},
  {id:"crash",drum:"crash",vol:.1,pat:X1+" "+Z}
 ]};
const P=[".:4 G5:2 A5:2 B5:4 E6:4","D6:6 C6:2 B5:2 A5:2 F#5:4","F#5:4 A5:2 B5:2 D6:6 E6:2","E6:6 D6:2 B5:8",".:4 A5:2 B5:2 C6:4 E6:4","D6:6 E6:2 F#6:4 D6:4","E6:6 D6:2 C6:2 B5:2 G5:4","A5:8 F#5:4 A5:4"];
const Q=[P[0],P[1],P[2],"G6:4 F#6:2 E6:2 B5:8",".:2 E6:2 C6:2 E6:2 A6:4 G6:4","F#6:6 E6:2 D6:4 C6:4","B5:8 D6:4 G6:4","G6:12 .:4"];
const R=["B5:2 E6:2 G6:4 F#6:2 E6:2 B5:4","C6:2 E6:2 G6:4 E6:4 D6:2 C6:2","B5:6 A5:2 G5:4 B5:4","A5:4 D6:4 F#6:6 E6:2","G6:6 F#6:2 E6:4 B5:4","E6:2 G6:2 C7:4 B6:2 G6:2 E6:4","A6:4 G6:2 E6:2 C6:4 E6:4","G6:4 G6:2 A6:2 F#6:4 D6:4"];
const S=[...P.slice(0,6),"C6:2 E6:2 A6:4 F#6:4 D6:2 E6:2","G6:8 D6:4 B5:4"];
const mel=[...P,...Q,...R,...S].join(" ");
const sec=b=>b>>3,first=b=>b<8;
SONGS.victoryBLoop={bpm:104,root:7,mode:"major",sting:67,fillEvery:8,
 prog:"Cmaj7 D Bm7 Em7 Am7 Bm7 Cmaj7 D  Cmaj7 D Bm7 Em7 Am7 D G G  Em Cmaj7 G D Em Cmaj7 Am7 Dsus4,D  Cmaj7 D Bm7 Em7 Am7 D Am7,D G",
 parts:[
  ...voice("ld",mel,{ins:"p50",vol:.05,vib:12,rev:.25,dly:.18,a:.015,cut:2800}),
  ...follow("wm","ld",{ins:"tri",vol:.075,tr:-12,pan:-.1}),
  ...voice("hs",mel,{ins:"p25",vol:0,st:[99,99]},b=>b>=16),
  ...follow("hm","hs",{ins:"p25",vol:.04,harm:"down",pan:.35,rev:.25,cut:2600}),
  {id:"arp",ins:"p12",vol:.05,len:1,gen:"arp",oct:4,shape:[0,1,2,3,4,3,2,1],pan:-.35,rev:.3,dly:.2,cut:4000},
  {id:"arp2",ins:"p25",vol:.028,len:1.5,gen:"arp",oct:5,rate:2,shape:[0,2,1,3,2,4,3,1],rhythm:B(32,b=>first(b)?RZ:"x.x.x.x.x.x.x.x.",""),pan:.38,rev:.3,dly:.25,cut:3500},
  {id:"pad",ins:"pad",vol:.04,len:16,gen:"chord",oct:3,voices:[0,1,2,3],rhythm:"x...............",rev:.5,cut:1600,a:.3},
  {id:"bass",ins:"tri",vol:.11,len:3,gen:"bass",oct:2,rhythm:B(32,b=>first(b)?"x.......x.......":"x.......x.....o.",""),r:.08},
  {id:"sub",ins:"sine",vol:.035,len:15,gen:"bass",oct:1,rhythm:"x...............",a:.03,r:.3},
  {id:"kick",drum:"kick",vol:.115,pat:B(32,b=>first(b)?"x . . . . . . . x . . . . . . .":"x . . . . . . x x . . . . . . .")},
  {id:"snare",drum:"snare",vol:.12,pat:B(32,b=>first(b)?Z:". . . . x . . . . . . . x . . ."),rev:.3,fill:[". . . . x . . . . . . . x . g g",". . . . x . . . . . g . x g x x"]},
  {id:"shaker",drum:"shaker",vol:.12,pat:"g g x g g g x g g g x g g g x g",pan:.3},
  {id:"ohat",drum:"ohat",vol:.045,pat:B(32,b=>sec(b)===2?". . x . . . x . . . x . . . x .":Z),pan:-.25},
  {id:"crash",drum:"crash",vol:.085,pat:B(32,b=>b%8===0?X1:Z)},
  {id:"spark",ins:"bell",vol:.022,gen:"spark",oct:6,chance:.2,rhythm:"x...x...x...x...",pan:.5,rev:.55,r:.9}
 ]};
}

/* ---- C: Money Parade, Bb major, 120 BPM march, trio in Eb ---- */
{
const ic="Bb4:2 Bb4:1 Bb4:1 Eb5:4 G5:4 Bb5:4  C6:2 C6:1 C6:1 A5:2 C6:2 Eb6:4 F6:4";
SONGS.victoryC={bpm:120,root:10,mode:"major",sting:70,loop:false,next:"victoryCLoop",prog:"Eb F7",
 parts:[
  ...voice("ld",ic,{ins:"saw2",vol:.17,cut:2800,rev:.2,a:.012}),
  ...follow("tp","ld",{ins:"sqd",vol:.06,pan:.15}),
  {id:"hit",ins:"saw2",vol:.05,len:1.6,gen:"chord",oct:4,voices:[0,1,2],rhythm:"x.xx....x...x...x.xx....x...x...",cut:2400,rev:.25,pan:-.2},
  {id:"bass",ins:"tri",vol:.12,len:1.8,gen:"bass",oct:2,rhythm:"x.xx....x...x...x.xx....x...x...",},
  {id:"kick",drum:"kick",vol:.13,pat:"x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . ."},
  {id:"snare",drum:"snare",vol:.12,pat:"g g g g g g g g x x x x x x x x x x x x X X X X X X X X X X X X"},
  {id:"crash",drum:"crash",vol:.11,pat:X1+" "+Z}
 ]};
const M=["F5:3 F5:1 Bb5:4 D6:3 C6:1 Bb5:4","C6:3 Bb5:1 A5:4 F5:4 .:4","D6:3 D6:1 F6:4 D6:3 C6:1 Bb5:4","G5:3 Bb5:1 Eb6:4 C6:4 A5:4","F5:3 F5:1 Bb5:4 D6:3 F6:1 D6:4","Bb5:3 A5:1 G5:4 D6:8","E6:3 D6:1 C6:4 G5:4 Bb5:4","A5:4 C6:4 Eb6:4 .:4"];
const N=[M[0],M[1],M[2],"Eb6:3 D6:1 C6:4 Bb5:4 C6:4","F6:3 D6:1 Bb5:4 Bb5:3 D6:1 G6:4","Eb6:4 C6:4 C6:3 D6:1 Eb6:4","D6:8 F5:3 F5:1 Bb5:4","Bb5:4 F5:2 D5:2 Bb4:4 .:4"];
const Tr=["G5:8 Bb5:4 Eb6:4","D6:6 C6:2 Bb5:4 Ab5:4","G5:4 Bb5:4 Eb6:4 G6:4","Eb6:6 C6:2 Ab5:8","Bb5:4 Eb6:4 G6:6 F6:2","F6:6 Eb6:2 D6:4 Bb5:4","G5:4 Bb5:2 Eb6:2 C6:4 G6:4","F6:4 Eb6:4 C6:4 A5:4"];
const U=[...M.slice(0,6),"Eb6:3 D6:1 C6:4 A5:3 C6:1 Eb6:4","D6:4 Bb5:4 C6:4 A5:4"];
const mel=[...M,...N,...Tr,...U].join(" ");
const sec=b=>b>>3,trio=b=>sec(b)===2;
SONGS.victoryCLoop={bpm:120,root:10,mode:"major",sting:70,fillEvery:8,
 prog:"Bb F Bb Eb,F Bb Gm C7 F7  Bb F Bb Eb Bb,Gm Cm,F Bb Bb  Eb Bb7 Eb Ab Eb Bb7 Eb,Cm F7  Bb F Bb Eb,F Bb Gm Cm7,F7 Bb,F7",
 parts:[
  ...voice("ld",mel,{ins:"saw2",vol:.19,cut:2800,rev:.18,a:.012,vib:10}),
  ...follow("tp","ld",{ins:"sqd",vol:.07,pan:.12}),
  ...voice("hs",mel,{ins:"p25",vol:0,st:[99,99]},b=>b>=16),
  ...follow("hm","hs",{ins:"saw2",vol:.05,harm:"down",cut:2000,pan:-.35,rev:.2}),
  ...voice("gs",mel,{ins:"p25",vol:0,st:[99,99]},trio),
  ...follow("gl","gs",{ins:"bell",vol:.026,tr:12,pan:.4,rev:.35,r:.6}),
  {id:"tuba",ins:"tri",vol:.1,len:3,gen:"bass",oct:2,rhythm:B(32,b=>b%8===7?"x.......f...x.f.":"x.......f.......",""),r:.06},
  {id:"tubz",ins:"saw2",vol:.022,len:3,gen:"bass",oct:2,rhythm:B(32,b=>b%8===7?"x.......f...x.f.":"x.......f.......",""),cut:500},
  {id:"pah",ins:"p50",vol:.042,len:1.4,gen:"chord",oct:4,voices:[0,1,2],rhythm:"....x.......x...",pan:.28,cut:2600,rev:.1},
  {id:"stab",ins:"saw2",vol:.05,len:1.4,gen:"chord",oct:4,voices:[0,1,2],rhythm:B(32,b=>b%8===7?"x..x..x.........":b%4===1?"..........x..x..":RZ,""),cut:2800,rev:.25,pan:-.2},
  {id:"kick",drum:"kick",vol:.125,pat:B(32,b=>sec(b)===3?"x . . . x . . . x . . . x . . .":"x . . . . . . . x . . . . . . .")},
  {id:"snare",drum:"snare",vol:.17,pat:B(32,b=>trio(b)?". . . . X . . . . . . . X . g .":". . g . X . g g . . g . X . g ."),fill:["g g g g x x x x X X X X X X X X",". . g . X . g g x x x x X X X X","X . X . X . X X X X X X X X X X"]},
  {id:"cym",drum:"ohat",vol:.09,pat:". . . . x . . . . . . . x . . .",pan:.3},
  {id:"hat",drum:"hat",vol:.06,pat:"x . x . x . x . x . x . x . x .",pan:-.3},
  {id:"tom",drum:"tom",vol:.12,pat:B(32,b=>b%8===7?". . . . . . . . . . . . h m l l":Z),rev:.15},
  {id:"coin",drum:"coin",vol:.03,pat:B(32,b=>trio(b)?Z:b%8===3?". . . . . . . . . . . . . . x .":b%8===7?". . . . . . . . . . x . . . x .":Z),pan:.4,rev:.25,dly:.2},
  {id:"crash",drum:"crash",vol:.1,pat:B(32,b=>b%8===0?X1:Z)}
 ]};
}
}
{
/* title screen tracks: three picks. no height stages, sections built from full-length patterns */
const T=(s,L)=>{const o=[];for(const t of s.trim().split(/\s+/)){const [n,d0]=t.split(":"),d=+(d0||1);o.push(n!=="r"&&(L===undefined||d===L)?n:".");for(let i=1;i<d;i++)o.push(".")}return o.join(" ")};
const LENS=s=>[...new Set(s.trim().split(/\s+/).filter(t=>t[0]!=="r").map(t=>+(t.split(":")[1]||1)))];
const V=(id,s,base,maxL)=>LENS(s).map(L=>({...base,id:id+"_"+L,len:Math.min(L,maxL||99),pat:T(s,L)}));
const H=(id,src,s,base)=>LENS(s).map(L=>({...base,id:id+"_"+L,len:L,from:src+"_"+L}));
const R=(s,n)=>Array(n).fill(s.trim()).join(" ");
const Q=s=>s.trim().split(/\s+/).map(n=>n+" . . .").join(" ");
const J=(...a)=>a.join(" ");
const RJ=(...a)=>a.join("");
const RR=(s,n)=>s.repeat(n);
const ZZ=". . . . . . . . . . . . . . . .";

/* ================= titleA: Lazy Sunday (F major, 82) ================= */
{
const G=.82;
const A1=J(
 "r:2 C5:2 A4:2 C5:2 E5:6 r:2","D5:3 C5:1 A4:4 r:4 G4:2 A4:2","Bb4:6 A4:2 G4:2 F4:2 G4:4","r:4 E4:2 G4:2 Bb4:4 A4:2 G4:2",
 "r:2 C5:2 A4:2 C5:2 G5:4 E5:4","E5:3 D5:1 C5:4 r:2 A4:2 C5:2 D5:2","D5:6 C5:2 Bb4:2 A4:2 F4:4","G4:4 Bb4:2 r:2 E4:2 G4:2 Bb4:2 C5:2");
const A2=J(
 "r:2 C5:2 A4:2 C5:2 E5:4 G5:2 E5:2","F5:3 E5:1 D5:4 r:2 C5:2 A4:4","Bb4:4 D5:4 F5:6 r:2","E5:2 D5:2 C5:2 Bb4:2 G4:6 r:2",
 "A4:4 C5:2 D5:2 E5:4 C5:4","r:2 E5:2 G5:4 E5:2 D5:2 C5:4","D5:4 F5:4 A5:6 G5:2","F5:4 D5:2 Bb4:2 C5:4 r:4");
const AB=J(
 "F5:6 D5:2 A4:8","r:4 G4:2 A4:2 C5:2 E5:6","D5:6 Bb4:2 F5:8","E5:4 C5:4 A4:8",
 "r:2 F4:2 A4:2 D5:2 F5:6 G5:2","F5:4 Db5:4 Bb4:6 C5:2","E5:6 D5:2 C5:4 A4:4","Bb4:4 A4:2 G4:2 E4:4 G4:2 Bb4:2");
const A3=J(
 "r:2 C5:2 A4:2 C5:2 E5:4 F5:2 G5:2","A5:4 G5:2 F5:2 E5:2 D5:2 C5:4","D5:6 Bb4:2 G4:4 A4:2 Bb4:2","C5:2 r:2 E5:2 G5:2 Bb5:6 r:2",
 "A5:6 G5:2 E5:4 C5:4","E5:2 G5:2 E5:2 C5:2 A4:6 r:2","D5:4 F5:2 D5:2 C5:4 A4:4","G4:6 r:2 r:4 E4:2 G4:2");
const lead=J(A1,A2,AB,A3);
/* answer line on a soft bell: only in A' and A'', fills the lead's gaps */
const bellA2=J("r:16","r:12 A5:2 G5:2","r:16","r:8 r:6 C6:2","r:16","r:16","r:16","r:8 E5:2 G5:2 Bb5:2 r:2");
const bellA3=J("r:16","r:16","r:16","r:16","r:16","r:8 r:6 C6:2","r:16","r:8 E5:2 G5:2 C6:4");
const bell=J("r:128",bellA2,"r:128",bellA3);
const one="x...............",split="x.......x.......";
const sec8=(a,b)=>RR(a,7)+b;
const keys1=RR(sec8(one,split),4);
const k2a="..........x.....",k2b="......x.....x...",k2c="..........x..x..",k2d="...x......x.....";
const keys2=RR(k2a+k2b+k2c+k2d,8);
const bassS=RR("..........x...f.",32);
const bassL=keys1;
const KA="x . . . . . . . . . x . . . . .",KB="x . . . . . . x . . x . . . . .",K1="x . . . . . . . . . . . . . . .";
const kickA=J(R(J(KA,KA,KA,KB),2));
const kick=J(kickA,kickA,R(K1,4),KA,KA,KA,KB,kickA);
const z16=".".repeat(16),padR=RR(z16,16)+RR(RR(one,7)+z16,2),padS=RR(z16,16)+RR(RR(z16,7)+split,2);
SONGS.titleA={bpm:82,root:5,mode:"major",sting:65,fillEvery:8,
 prog:J(R("Fmaj7 Dm9 Gm7 C7 Fmaj7 Am7 Bbmaj7 Gm7,C7",2),"Bbmaj7 Am7 Gm7 Fmaj7 Bbmaj7 Bbm7 Am7 Gm7,C7","Fmaj7 Dm9 Gm7 C7 Fmaj7 Am7 Bbmaj7 Gm7,C7"),
 parts:[
  {id:"bassL",ins:"tri",vol:.088*G,len:7,gen:"bass",oct:2,rhythm:bassL,a:.01,r:.2},
  {id:"bassS",ins:"tri",vol:.075*G,len:2,gen:"bass",oct:2,rhythm:bassS,r:.08},
  {id:"kick",drum:"kick",vol:.1*G,pat:kick},
  {id:"snare",drum:"snare",vol:.12*G,pat:". . . . x . . . . . . . x . . g",fill:[". . . . x . . . . . . . x . g x",". . . . x . . g . . . . x . x g"],rev:.25,pan:.05},
  {id:"shaker",drum:"shaker",vol:.16*G,pat:"X . . g x . . g X . . g x . g g",pan:.3},
  {id:"ohat",drum:"ohat",vol:.03*G,pat:J(R(ZZ,3),". . . . . . . . . . . . . . x ."),pan:-.3},
  {id:"keys1",ins:"p50",vol:.045*G,len:8,gen:"chord",oct:3,voices:[1,2,3],rhythm:keys1,a:.008,d:.6,s:.4,r:.35,cut:1700,rev:.3,pan:-.15},
  {id:"keys2",ins:"p50",vol:.036*G,len:2,gen:"chord",oct:3,voices:[1,2,3],rhythm:keys2,a:.006,r:.2,cut:1700,rev:.35,pan:.2},
  {id:"pad",ins:"pad",vol:.018*G,len:16,gen:"chord",oct:3,voices:[0,1,2],rhythm:padR,cut:1000,rev:.4},
  {id:"padS",ins:"pad",vol:.018*G,len:8,gen:"chord",oct:3,voices:[0,1,2],rhythm:padS,cut:1000,rev:.4},
  ...V("lead",lead,{ins:"p25",vol:.095*G,cut:2600,vib:18,a:.02,r:.12,rev:.28,dly:.18}),
  ...V("bell",bell,{ins:"bell",vol:.045*G,r:1,rev:.4,dly:.2,pan:.35}),
  {id:"spark",ins:"bell",vol:.016*G,gen:"spark",oct:6,chance:.12,rhythm:"......x.......x.",pan:-.45,rev:.5,r:.8}
 ]};
}

/* ================= titleB: Sneaky Rich (E minor, 100) ================= */
{
const G=.9;
const MA=J(
 "r:2 E4:1 r:1 G4:1 r:1 B4:2 r:2 A4:1 B4:1 D5:3 r:1","B4:1 r:1 A4:1 r:1 G4:1 r:1 E4:2 r:4 D4:1 E4:1 r:2",
 "r:2 A4:1 r:1 C5:1 r:1 E5:2 r:2 D5:1 E5:1 G5:3 r:1","E5:1 r:1 D5:1 r:1 C5:1 r:1 A4:2 r:4 G4:1 A4:1 r:2",
 "r:2 E4:1 r:1 G4:1 r:1 Bb4:2 r:2 A4:1 Bb4:1 C5:3 r:1","B4:1 r:1 D#5:1 r:1 F#5:2 r:2 A5:2 F#5:1 D#5:1 B4:2 r:2");
const MA_end=J("E5:2 r:2 B4:1 r:1 G4:1 r:1 E4:3 r:1 F#4:1 G4:1 r:2","E4:1 r:1 G4:1 r:1 Bb4:2 r:2 B4:1 r:1 D#5:1 r:1 F#5:2 r:2");
const MA2_end=J("r:2 C5:1 r:1 E5:1 r:1 G5:2 r:2 A5:1 G5:1 E5:3 r:1","F#5:1 r:1 D#5:1 r:1 B4:2 r:2 A4:2 B4:1 D#5:1 F#5:2 r:2",
 "G5:2 r:2 E5:1 r:1 D5:1 r:1 B4:3 r:1 A4:1 B4:1 r:2","G4:1 r:1 Bb4:1 r:1 E5:2 r:2 D#5:1 r:1 F#5:1 r:1 B5:2 r:2");
const A1=J(MA,MA_end);
const bars=s=>{const out=[];let cur=[],n=0;for(const t of s.trim().split(/\s+/)){cur.push(t);n+=+(t.split(":")[1]||1);if(n>=16){out.push(cur.join(" "));cur=[];n=0}}return out};
const A1b=bars(A1);
const A2=J(...A1b.slice(0,4),MA2_end);
const MB=J(
 "E5:3 D#5:1 E5:2 r:2 C5:2 r:2 A4:4","F#5:3 F5:1 E5:2 r:2 D5:2 r:2 C5:4",
 "B4:2 D5:2 F#5:4 r:2 E5:1 D5:1 B4:4","r:2 G4:1 r:1 B4:1 r:1 E5:2 r:2 D5:1 E5:1 G5:3 r:1",
 "A5:2 r:2 F#5:2 r:2 C5:2 r:2 A4:2 r:2","B4:1 C5:1 C#5:1 D5:1 D#5:2 r:2 F#5:2 r:2 A5:4",
 "G5:2 F#5:1 E5:1 B4:2 r:2 Bb4:2 r:2 G4:2 r:2","F#4:1 r:1 A4:1 r:1 B4:1 r:1 D#5:2 r:2 F#5:1 r:1 A5:2 r:2");
const A3=J(...bars(A2).slice(0,7),A1b[7]);
const lead=J(A1,A2,MB,A3);
const dbl=J("r:128",A2,"r:128","r:128");
const ghost=J("r:384",A3);
const bA=J(Q("E2 G2 B2 D3"),Q("E3 D3 C3 B2"),Q("A2 C3 E3 C3"),Q("A2 E2 G2 B2"),Q("C3 G2 Bb2 C3"),Q("B2 A2 F#2 D#2"),Q("E2 G2 A2 B2"),Q("C3 E3 B2 F#2"));
const bA2=J(Q("E2 G2 B2 D3"),Q("E3 D3 C3 B2"),Q("A2 C3 E3 C3"),Q("A2 E2 G2 B2"),Q("C3 E3 G3 C3"),Q("B2 D#3 F#2 D#2"),Q("E2 G2 A2 B2"),Q("C3 E3 B2 F#2"));
const bB=J(Q("A2 E3 C3 C#3"),Q("D3 C3 A2 F#2"),Q("G2 B2 D3 B2"),Q("C3 E3 G3 G2"),Q("F#2 A2 C3 A2"),Q("B2 D#3 F#3 D#3"),Q("E3 D3 C3 Bb2"),Q("B2 A2 F#2 D#2"));
const wbass=J(bA,bA2,bB,bA);
const c1="x.....x.........",c2="...x......x.....",c3="x.....x...x.....",cS="x.....x.x.....x.";
const compA=c1+c2+c1+c3+c1+c2+c1+cS;
const compB=c1+c2+c1+c3+c2+c1+cS+c3;
const comp=compA+compA+compB+compA;
const z16=".".repeat(16),x16="x...............",padR=RR(z16,16)+RR(x16,6)+z16+x16+RR(z16,8),padS=RR(z16,22)+"x.......x......."+RR(z16,9);
const coin=J(R(". . . . . . . . . . . . . . . .",7),". . . . . . . . . . . . . . x .");
SONGS.titleB={bpm:100,root:4,mode:"minor",sting:67,fillEvery:8,
 prog:J(R("Em7 Em7 Am7 Am7 C7 B7 Em7 C7,B7",2),"Am7 D7 Gmaj7 Cmaj7 F#dim B7 Em7,C7 B7","Em7 Em7 Am7 Am7 C7 B7 Em7 C7,B7"),
 parts:[
  {id:"wbass",ins:"tri",vol:.095*G,len:3,pat:wbass,a:.004,r:.07},
  {id:"kick",drum:"kick",vol:.075*G,pat:"x . . . . . . . x . . . . . . ."},
  {id:"snap",drum:"clap",vol:.22*G,pat:". . . . x . . . . . . . x . . .",fill:[". . . . x . . . . . . . x . . x"],rev:.22,pan:.15},
  {id:"ride",drum:"hat",vol:.11*G,pat:"X . . . x . . g X . . . x . . g",pan:-.25},
  {id:"comp",ins:"p50",vol:.032*G,len:2,gen:"chord",oct:3,voices:[1,2,3],rhythm:comp,a:.005,r:.12,cut:2000,rev:.22,pan:.25},
  {id:"pad",ins:"pad",vol:.016*G,len:16,gen:"chord",oct:3,voices:[0,1,2],rhythm:padR,cut:900,rev:.4},
  {id:"padS",ins:"pad",vol:.016*G,len:8,gen:"chord",oct:3,voices:[0,1,2],rhythm:padS,cut:900,rev:.4},
  ...V("lead",lead,{ins:"p25",vol:.105*G,a:.003,r:.05,cut:3200,rev:.14,dly:.1,vib:10},2),
  ...V("dbl",dbl,{ins:"tri",vol:.06*G,tr:-12,a:.003,r:.05,pan:-.1},2),
  ...V("gh",ghost,{ins:"p12",vol:0,st:[99,99]}),
  ...H("harm","gh",ghost,{ins:"p12",vol:.065*G,harm:"down",a:.003,r:.05,pan:.3,rev:.15}),
  {id:"coin",drum:"coin",vol:.022*G,pat:coin,pan:.3}
 ]};
}

/* ================= titleC: Daily Show Theme (D major, 116) ================= */
{
const G=.88;
const H1="D5:2 F#5:1 r:1 A5:3 B5:1 A5:2 F#5:2 D5:2 E5:2",H2="D5:2 B4:1 r:1 G5:3 F#5:1 E5:2 D5:2 B4:4";
const A1=J(H1,H2,"B4:2 D5:1 r:1 F#5:3 G5:1 F#5:2 E5:2 D5:2 C#5:2","E5:4 C#5:2 A4:2 B4:2 C#5:2 E5:4",
 H1,H2,"G5:2 F#5:2 E5:2 G5:2 F#5:2 E5:2 C#5:2 E5:2","D5:6 r:4 A4:2 B4:2 C#5:2");
const A2=J(H1,H2,"B4:2 D5:1 r:1 F#5:3 G5:1 F#5:2 E5:2 D5:2 C#5:2","E5:4 C#5:2 A4:2 B4:2 C#5:2 E5:4",
 H1,H2,"G5:2 A5:2 B5:2 G5:2 A5:4 G5:2 E5:2","D5:4 F#5:2 A5:2 D6:4 r:4");
const MB=J("G4:2 B4:1 r:1 D5:3 E5:1 D5:2 B4:2 G4:2 A4:2","A4:2 C#5:1 r:1 E5:3 F#5:1 E5:2 C#5:2 A4:4",
 "A4:4 C#5:4 F#5:6 E5:2","D5:4 F#5:4 B5:6 A5:2","B5:2 A5:2 G5:2 D5:2 B4:4 D5:4","C#5:2 E5:2 A5:4 G5:2 F#5:2 E5:4",
 "E5:2 G5:2 B5:2 D6:2 B5:4 G5:4","A5:4 r:2 E5:1 F#5:1 G5:2 F#5:2 E5:2 C#5:2");
const A3=J(H1,H2,"B4:2 D5:1 r:1 F#5:3 G5:1 F#5:2 E5:2 D5:2 C#5:2","E5:4 C#5:2 A4:2 B4:2 C#5:2 E5:4",
 H1,H2,"D5:2 G5:2 B5:2 G5:2 C#5:2 E5:2 A5:2 E5:2","Bb4:2 D5:2 F5:2 D5:2 C5:2 E5:2 G5:2 A5:2");
const lead=J(A1,A2,MB,A3);
const bellL=J("r:128",A2,"r:128",A3);
const ghost=J("r:384",A3);
const z=".".repeat(16),zz=". . . . . . . . . . . . . . . .";
const bassR=RR("x.o.x.o.x.o.x.of",16)+RR("x.......x.....o.",4)+RR("x.o.x.o.x.o.x.of",12);
const K4="x . . . x . . . x . . . x . . .",K2="x . . . . . . . x . . . . . . .";
const kick=J(R(K4,16),R(K2,4),R(K4,12));
const HT="X g x g X g x g X g x g X g x g",H8="x . x . x . x . x . x . x . x .";
const hat=J(R(HT,16),R(H8,4),R(HT,12));
const ohat=J(R(zz,8),R(". . x . . . x . . . x . . . x .",8),R(zz,4),R(". . x . . . x . . . x . . . x .",12));
const stA="x.....x.....x...",stB="..x...x...x...x.";
const stabs=RR(stA+stB,16);
const arpR=RR(z,16)+RR("x".repeat(16),8)+RR(z,8);
const sparkR=RR(z,8)+RR("x.x.x.x.x.x.x.x.",8)+RR(z,4)+RR("x.x.x.x.x.x.x.x.",12);
const padR=RR(z,16)+RR("x...............",8)+RR(z,8);
const crash=J("x . . . . . . . . . . . . . . .",R(zz,15),"x . . . . . . . . . . . . . . .",R(zz,7),"x . . . . . . . . . . . . . . .",R(zz,7));
const coin=J(R(zz,7),". . . . . . . . . . . . x . . .");
SONGS.titleC={bpm:116,root:2,mode:"major",sting:62,fillEvery:8,
 prog:J(R("D G Bm A D G Em7,A7 D",2),"G A F#m Bm G A Em7 A7","D G Bm A D G G,A Bb,C"),
 parts:[
  {id:"bass",ins:"tri",vol:.1*G,len:1,gen:"bass",oct:2,rhythm:bassR},
  {id:"kick",drum:"kick",vol:.09*G,pat:kick},
  {id:"snare",drum:"snare",vol:.13*G,pat:". . . . x . . . . . . . x . . .",fill:[". . . . x . . . . . . . x . x x",". . . . x . . . . . x . x x x x",". . . . x . . . x x . x x . x x"],rev:.12},
  {id:"hat",drum:"hat",vol:.1*G,pat:hat,pan:-.2},
  {id:"ohat",drum:"ohat",vol:.035*G,pat:ohat,pan:.25},
  {id:"crash",drum:"crash",vol:.06*G,pat:crash},
  {id:"stabs",ins:"saw2",vol:.055*G,len:2,gen:"chord",oct:3,voices:[1,2,3],rhythm:stabs,cut:2400,rev:.15,pan:-.1},
  {id:"arp",ins:"bell",vol:.024*G,len:1,gen:"arp",oct:6,r:.5,shape:[0,1,2,1],rate:2,rhythm:arpR,pan:.35,rev:.2,dly:.15},
  {id:"pad",ins:"pad",vol:.02*G,len:16,gen:"chord",oct:3,voices:[0,1,2,3],rhythm:padR,cut:1400,rev:.35},
  ...V("lead",lead,{ins:"sqd",vol:.1*G,vib:10,rev:.15,dly:.12}),
  ...V("bel",bellL,{ins:"bell",vol:.03*G,tr:12,r:.7,rev:.35,pan:.3}),
  ...V("gh",ghost,{ins:"p12",vol:0,st:[99,99]}),
  ...H("harm","gh",ghost,{ins:"p25",vol:.05*G,harm:"down",rev:.15,pan:-.3}),
  {id:"spark",ins:"bell",vol:.02*G,gen:"spark",oct:6,chance:.3,rhythm:sparkR,pan:.5,rev:.5,r:.6},
  {id:"coin",drum:"coin",vol:.025*G,pat:coin,pan:.3}
 ]};
}
}
/* boss fight tracks: stage 0 = phase 1, 1 = phase 2, 2 = phase 3, 3 = overclock (one step up) */
{
const J=a=>a.join(" "),rep=(s,n)=>Array(n).fill(s).join(" ");
/* ---- take A "Chrome Grudge": 150 bpm D minor, driving four on the floor ---- */
const A1=["D5 . . D5 . . F5 . E5 . D5 . C5 . A4 .","D5 . . D5 . . F5 . G5 . A5 . . . . .","F5 . . F5 . . D5 . F5 . G5 . F5 . D5 .","E5 . . . G5 . . . E5 . C5 . E5 . G5 .",
 "A5 . . . . . F5 . D5 . . . F5 . A5 .","D6 . . . C6 . A5 . F5 . . . . . . .","G5 . . . A#5 . . . D6 . . . A#5 . G5 .","A5 . . . E5 . . . C#5 . . . E5 . . ."];
const A2=["D5 . . D5 . . F5 . E5 . D5 . C5 . A4 .","C5 . . . F5 . . . A5 . . . G5 . F5 .","F5 . . F5 . . D5 . F5 . G5 . F5 . D5 .","E5 . . . G5 . . . C6 . . . A#5 . G5 .",
 "D5 . . . G5 . . . A#5 . . . A5 . G5 .","F5 . . . D5 . . . F5 . . . A#5 . . .","A5 . . . . . . . G5 . F5 . E5 . C#5 .","E5 . . . . . . . A4 . C#5 . E5 . G5 ."];
const AB=["D6 . . . . . . . C6 . . . A#5 . . .","C6 . . . . . . . G5 . . . E5 . . .","F5 . . . A5 . . . D6 . . . F6 . . .","E6 . . . D6 . . . . . . . A5 . . .",
 "A#5 . . . . . . . D6 . . . G5 . . .","A5 . A#5 . D6 . . . . . . . . . . .","D#6 . . . . . . . G5 . . . A#5 . . .","A5 . . . C#6 . . . E6 . . . C#6 . . ."];
const leadA=J([...A1,...A2,...AB]);
const K="x . . . x . . . x . . . x . . .",KD="x . . x x . . . x . . x x . x .";
SONGS.bossA={bpm:150,root:2,mode:"minor",sting:65,fillEvery:8,crashOn:[1,2,3],shift:[0,0,0,1],
 prog:"Dm Dm Bb C Dm Dm Gm A Dm F Bb C Gm Bb A A Bb C Dm Dm Gm Gm Eb A",
 parts:[
  {id:"bass",ins:"tri",vol:.11,len:1,gen:"bass",oct:2,rhythm:"x.ox.ox.x.ox.oxo",st:[0,2]},
  {id:"bassOC",ins:"tri",vol:.1,len:1,gen:"bass",oct:2,rhythm:"xxoxxxoxxxoxxoxo",st:[3,3]},
  {id:"bassGrit",ins:"p25",vol:.028,len:1,gen:"bass",oct:2,rhythm:"x.ox.ox.x.ox.oxo",st:[1,3],cut:900},
  {id:"kick",drum:"kick",vol:.12,pat:K,st:[0,2]},
  {id:"kickOC",drum:"kick",vol:.12,pat:KD,st:[3,3]},
  {id:"snare",drum:"snare",vol:.17,pat:". . . . x . . . . . . . x . . .",fill:[". . . . x . . . . . . . x . x x",". . . . x . . . x x . x x x x x"],st:[0,3]},
  {id:"hat8",drum:"hat",vol:.13,pat:". . x . . . x . . . x . . . x .",st:[0,0],pan:-.2},
  {id:"hat16",drum:"hat",vol:.14,pat:"X . g . x . g . X . g . x . g g",st:[1,2],pan:-.2},
  {id:"hatOC",drum:"hat",vol:.13,pat:"X g x g X g x g X g x g X g x g",st:[3,3],pan:-.2},
  {id:"ohat",drum:"ohat",vol:.06,pat:". . x . . . x . . . x . . . x .",st:[2,3],pan:.25},
  {id:"tom",drum:"tom",vol:.12,pat:rep(". . . . . . . . . . . . . . . .",7)+" . . . . . . . . h . m . l . l .",st:[2,3],pan:.1},
  {id:"arp",ins:"p25",vol:.05,len:1,gen:"arp",oct:4,shape:[0,1,2,3,2,1,0,1],st:[0,3],pan:-.3,rev:.12,cut:2800},
  {id:"lead",ins:"sqd",vol:.12,len:2,pat:leadA,st:[0,2],vib:14,rev:.14,dly:.12},
  {id:"leadOC",ins:"sqd",vol:.12,len:2,pat:leadA,st:[3,3],vib:16,rev:.18,dly:.16},
  {id:"harm",ins:"p25",vol:.065,len:2,from:"lead",harm:"up",st:[1,2],pan:.35,rev:.15},
  {id:"harmOC",ins:"p25",vol:.06,len:2,from:"leadOC",harm:"up",st:[3,3],pan:.35,rev:.15},
  {id:"oct",ins:"p12",vol:.04,len:2,from:"lead",tr:12,st:[2,2],pan:-.15},
  {id:"octOC",ins:"p12",vol:.045,len:2,from:"leadOC",tr:12,st:[3,3],pan:-.15},
  {id:"stab",ins:"saw2",vol:.045,len:2,gen:"chord",oct:3,voices:[0,1,2],rhythm:"x..x..x.....x...",st:[2,3],cut:2200,pan:.2,rev:.15},
  {id:"pad",ins:"pad",vol:.03,len:16,gen:"chord",oct:3,voices:[0,1,2,3],rhythm:"x...............",st:[1,3],rev:.4,cut:1400}
 ]};

}
/* ---------- Succ boss fight sound effects (takes A/B/C; pick per sound) ---------- */
const BPICK={tele:"B",laser:"B",hit:"A",fire:"A",hurt:"A",brk:"A",ko:"C",death:"A",dash:"A",bomb:"A",graze:"A",voice:"A"};
const BLV={"bombA": -10.0, "bombB": -7.2, "brkA": -13.4, "brkB": -5.8, "brkC": -12.2, "coinA": -3.2, "dashA": 11.4, "dashB": 2.3, "deathA": -1.4, "deathB": -11.4, "doorA": -13.8, "droneDieA": -3.7, "droneA": 0.2, "fireA": -2.6, "fireB": 4.1, "fireC": -9.5, "grazeA": 3.0, "grazeB": 5.9, "gridA": -10.4, "hitA": 0.5, "hitB": -6.1, "hitC": -9.6, "hurtA": -11.7, "hurtB": -9.3, "hurtC": 2.4, "introA": -7.4, "knightA": -13.4, "koA": -11.0, "koB": -12.2, "koC": -12.0, "laserA": -6.8, "laserB": -10.0, "laserC": 5.2, "teleA": -1.5, "teleB": -1.6, "teleC": 7.3, "tokenA": -14.5, "voiceA": 2.8, "voiceB": -6.5};
function bD(n,o=0){ return 62+[0,2,3,5,7,8,10][((n-1)%7+7)%7]+12*(Math.floor((n-1)/7)+o); } // D minor degrees
const BT={
 tele:{
  A(){ v({ins:"p25",f:bD(5,1),f2:bD(5,2),dur:.45,vol:.05,a:.02,r:.06,vib:30,vibD:.1,vibR:16,rev:.15}); v({ins:"p12",f:bD(1,2),dur:.45,vol:.025,a:.3,r:.05,pan:.3}); },
  B(){ for(let i=0;i<2;i++){ v({ins:"p25",f:bD(5,2),t:i*.2,dur:.08,vol:.055,r:.04,rev:.1}); v({ins:"p25",f:bD(1,2),t:i*.2+.09,dur:.08,vol:.055,r:.04,rev:.1}); } },
  C(){ nz({dur:.5,vol:.07,type:"bandpass",f:500,f2:6000,q:3,a:.4,r:.08}); v({ins:"saw",f:bD(1,-1),f2:bD(1,1),dur:.5,vol:.035,a:.45,r:.04,filt:{type:"lowpass",f:600,f2:4000}}); }
 },
 laser:{
  A(dur=1.6){ for(const dt of [-9,9]) v({ins:"saw",f:bD(1,0),dur,vol:.03,a:.02,r:.12,detune:dt,pan:dt>0?.2:-.2,filt:{type:"lowpass",f:3200,f2:900,q:4},vib:25,vibR:18}); nz({dur,vol:.05,type:"bandpass",f:2500,q:2,a:.01,r:.2}); v({ins:"sine",f:bD(1,-2),dur,vol:.12,a:.02,r:.1}); v({ins:"p12",f:bD(1,3),f2:bD(1,2),dur:.12,vol:.05}); },
  B(dur=1.6){ for(let i=0;i<6;i++) v({ins:"p12",f:bD([1,5,8,5,3,1][i],2),t:i*.025,dur:.03,vol:.05,r:.02}); v({ins:"sine",f:bD(1,-1),dur,vol:.16,a:.02,r:.15,vib:40,vibR:7}); v({ins:"p25",f:bD(5,0),dur,vol:.02,a:.05,r:.15,vib:60,vibR:12,filt:{type:"lowpass",f:1500}}); },
  C(dur=1.6){ v({ins:"sq",f:bD(1,1),f2:bD(1,-1),dur:.18,vol:.05}); for(const dt of [-5,5]) v({ins:"saw",f:bD(5,-1),t:.05,dur,vol:.03,a:.05,r:.2,detune:dt,filt:{type:"bandpass",f:900,f2:2400,q:6},vib:15,vibR:9}); nz({t:.05,dur,vol:.03,type:"highpass",f:6000,a:.05,r:.2}); }
 },
 hit:{
  A(){ const p=1+Math.random()*.15; v({ins:"p12",hz:2400*p,hz2:1600*p,dur:.018,vol:.022,r:.02}); nz({dur:.012,vol:.018,f:6000}); },
  B(){ const n=[1,3,5][Math.random()*3|0]; v({ins:"tri",f:bD(n,3),dur:.01,vol:.03,r:.08}); },
  C(){ nz({dur:.02,vol:.03,type:"bandpass",f:1800+Math.random()*600,q:4}); v({ins:"sine",hz:180,hz2:90,dur:.03,vol:.06}); }
 },
 fire:{
  A(){ v({ins:"p25",f:bD(5,2),f2:bD(5,1),dur:.07,vol:.04,r:.03,pan:(Math.random()-.5)*.4}); },
  B(){ nz({dur:.06,vol:.05,type:"bandpass",f:1200,f2:400,q:2}); v({ins:"p12",f:bD(1,1),dur:.04,vol:.03}); },
  C(){ v({ins:"tri",f:bD(8,1),f2:bD(1,1),dur:.09,vol:.07,r:.04}); nz({dur:.03,vol:.03,f:5000}); }
 },
 hurt:{
  A(){ v({ins:"sq",f:bD(5,0),f2:bD(1,-1),dur:.28,vol:.07,r:.05}); nz({dur:.3,vol:.14,type:"lowpass",f:2500,f2:300}); v({ins:"sine",hz:140,hz2:45,dur:.25,vol:.35}); duck(6,.01,.2,.5); },
  B(){ for(const [m,k] of [[bD(7,2),.0],[bD(4,2),.03],[bD(2,3),.05]]) bellTone(k,m,.06,.5,(Math.random()-.5)*.6,.2); nz({dur:.25,vol:.16,type:"highpass",f:3000}); v({ins:"sine",hz:120,hz2:50,dur:.2,vol:.3}); duck(6,.01,.2,.5); },
  C(){ v({ins:"p25",f:bD(5,1),dur:.09,vol:.08}); v({ins:"p25",f:bD(2,1),t:.1,dur:.18,vol:.08,f2:bD(7,0)}); nz({dur:.12,vol:.1,type:"lowpass",f:1500}); duck(6,.01,.2,.5); }
 },
 brk:{
  A(){ for(const h of [1,2.76,5.4,8.9]) v({ins:"sine",hz:220*h,dur:.02,vol:.12/h,r:1.2/h,rev:.3}); v({ins:"sine",hz:90,hz2:35,dur:.6,vol:.5}); nz({dur:.6,vol:.22,type:"lowpass",f:4000,f2:400,rev:.25}); for(let i=0;i<8;i++) nz({t:.2+Math.random()*.6,dur:.03,vol:.06,type:"bandpass",f:2000+Math.random()*3000,q:5,pan:Math.random()*1.4-.7}); duck(8,.01,.6,.8); },
  B(){ v({ins:"saw",f:bD(5,1),f2:bD(1,-2),dur:.7,vol:.06,filt:{type:"lowpass",f:3000,f2:200}}); for(let i=0;i<10;i++) v({ins:"p12",hz:300+Math.random()*2000,t:i*.04,dur:.03,vol:.04}); kick(.7,.6); nz({t:.7,dur:.5,vol:.2,type:"lowpass",f:1800,rev:.3}); duck(8,.01,.9,.8); },
  C(){ nz({dur:.6,vol:.08,type:"highpass",f:2000,f2:9000,a:.55,r:.02}); kick(.6,.6); nz({t:.6,dur:1.2,vol:.16,type:"highpass",f:5000,rev:.3}); v({ins:"sine",hz:70,hz2:30,t:.6,dur:.9,vol:.45}); brass(.6,bD(1,0),.5,.06); brass(.6,bD(5,0),.5,.05); duck(8,.01,1,.8); }
 },
 ko:{
  A(){ v({ins:"sine",hz:110,hz2:28,dur:1.6,vol:.6}); nz({dur:1.8,vol:.3,type:"lowpass",f:5000,f2:200,rev:.35}); for(let i=0;i<14;i++) nz({t:.1+Math.random()*1.2,dur:.05,vol:.08,type:"bandpass",f:800+Math.random()*3000,q:3,pan:Math.random()*1.6-.8});
     for(let i=0;i<18;i++) coin(.5+i*.07,deg(PENT[Math.random()*5|0],2),.05,Math.random()*1.2-.6,.15);
     [1,3,5,8].forEach((n,i)=>brass(1.6+i*.12,deg(n,0),i===3?1.2:.25,.07)); duck(12,.01,3,1.2); },
  B(){ v({ins:"sine",hz:100,hz2:30,dur:1.2,vol:.6}); nz({dur:1.4,vol:.32,type:"lowpass",f:4500,f2:250,rev:.3}); coin(.9,deg(5,2),.1); coin(1.0,deg(1,3),.12); nz({t:1.0,dur:.25,vol:.1,type:"bandpass",f:3000,q:1}); bellTone(1.05,deg(1,3),.1,1.4); bellTone(1.12,deg(3,3),.08,1.4); bellTone(1.19,deg(5,3),.08,1.6); sparkle(1.2,20,1.4,2,.05); duck(12,.01,2.6,1.2); },
  C(){ for(let i=0;i<5;i++) v({ins:"sq",f:bD(5-i,1),t:i*.09,dur:.08,vol:.06}); v({ins:"sq",f:bD(1,0),f2:bD(1,-3),t:.45,dur:.5,vol:.06}); v({ins:"sine",hz:90,hz2:25,t:.9,dur:1.8,vol:.65}); nz({t:.9,dur:2,vol:.34,type:"lowpass",f:6000,f2:150,rev:.4}); for(let i=0;i<24;i++) coin(1.3+i*.055,deg(PENT[Math.random()*5|0],2),.045,Math.random()*1.4-.7,.2); duck(12,.01,3,1.2); }
 },
 death:{
  A(){ nz({dur:.2,vol:.2,type:"highpass",f:2500}); [bD(5,1),bD(3,1),bD(1,1),bD(5,0)].forEach((m,i)=>v({ins:"p25",f:m,t:.25+i*.18,dur:.16,vol:.07,r:.06})); v({ins:"tri",f:bD(1,-1),f2:bD(5,-2),t:.97,dur:.7,vol:.18}); duck(10,.01,1.4,1); },
  B(){ for(let i=0;i<6;i++) bellTone(i*.025,bD([7,5,4,2,7,3][i],3),.05,.6,Math.random()*1.4-.7,.3); nz({dur:.35,vol:.2,type:"highpass",f:4000}); v({ins:"saw",f:bD(1,-1),dur:1.4,vol:.05,a:.1,r:.6,filt:{type:"lowpass",f:600,f2:200}}); v({ins:"sine",hz:60,hz2:30,dur:1.2,vol:.4}); duck(10,.01,1.4,1); }
 },
 dash:{
  A(){ nz({dur:.2,vol:.1,type:"bandpass",f:600,f2:4000,q:1.5,a:.03,r:.15}); },
  B(){ nz({dur:.15,vol:.07,type:"highpass",f:2000,f2:7000,a:.02,r:.1}); v({ins:"p12",f:bD(1,1),f2:bD(1,2),dur:.1,vol:.03}); }
 },
 bomb:{
  A(){ nz({dur:.6,vol:.18,type:"bandpass",f:300,f2:6000,q:1,a:.05,r:.4}); v({ins:"sine",hz:90,hz2:40,dur:.5,vol:.45}); for(let i=0;i<20;i++) coin(.05+Math.random()*1.1,deg(PENT[Math.random()*5|0],2),.04,Math.random()*1.4-.7,.15); duck(8,.01,.8,.8); },
  B(){ coin(0,deg(5,2),.1); coin(.08,deg(1,3),.12); kick(0,.55); nz({dur:.8,vol:.16,type:"lowpass",f:6000,f2:500,rev:.3}); [1,3,5].forEach(n=>v({ins:"saw",f:deg(n,0),t:.05,dur:.6,vol:.04,a:.05,r:.4,filt:{type:"lowpass",f:2500}})); sparkle(.1,16,1,2,.05); duck(8,.01,.8,.8); }
 },
 graze:{
  A(){ v({ins:"p12",f:bD(5,3)+(Math.random()*2|0)*2,dur:.02,vol:.02,r:.02}); },
  B(){ nz({dur:.03,vol:.03,type:"highpass",f:7000}); }
 },
 voice:{
  A(n=6){ for(let i=0;i<n;i++){ const f=[bD(5,1),bD(1,2),bD(3,1),bD(5,1),bD(7,1)][Math.random()*5|0]; v({ins:"sq",f,t:i*.075,dur:.055,vol:.035,r:.02,filt:{type:"bandpass",f:1400,q:2}}); } },
  B(n=6){ for(let i=0;i<n;i++){ const hz=500+Math.random()*500; v({ins:"sine",hz,t:i*.08,dur:.06,vol:.07,r:.02,vib:400,vibR:60,vibD:0}); } }
 },
 /* single takes: attack-specific sounds */
 door:{A(){ for(let i=0;i<6;i++) nz({t:i*.06,dur:.05,vol:.07,type:"bandpass",f:700+i*60,q:3}); v({ins:"sine",hz:80,hz2:40,t:.4,dur:.25,vol:.5}); nz({t:.4,dur:.25,vol:.2,type:"lowpass",f:1200}); }},
 grid:{A(){ v({ins:"saw",f:bD(1,0),dur:.25,vol:.05,filt:{type:"lowpass",f:4000,f2:600}}); nz({dur:.2,vol:.14,type:"bandpass",f:1800,q:1.2}); v({ins:"sine",hz:120,hz2:60,dur:.15,vol:.3}); }},
 knight:{A(){ v({ins:"sine",hz:150,hz2:60,dur:.1,vol:.35}); nz({dur:.05,vol:.08,type:"bandpass",f:900,q:2}); v({ins:"p25",f:bD(5,1),dur:.04,vol:.04}); }},
 token:{A(){ nz({dur:.3,vol:.14,type:"lowpass",f:3500,f2:600}); v({ins:"sine",hz:130,hz2:50,dur:.2,vol:.4}); coin(0,bD(5,2),.06); }},
 drone:{A(){ v({ins:"p12",f:bD(1,2),f2:bD(1,1),dur:.05,vol:.03}); }},
 droneDie:{A(){ nz({dur:.25,vol:.1,type:"lowpass",f:3000,f2:400}); v({ins:"sq",f:bD(5,2),f2:bD(1,0),dur:.2,vol:.04}); }},
 coin:{A(){ coin(0,deg(5,2),.06); }},
 intro:{A(){ for(let i=0;i<3;i++){ v({ins:"sq",f:bD(1,1),t:i*.5,dur:.22,vol:.05,filt:{type:"lowpass",f:2000}}); v({ins:"sq",f:bD(2,1),t:i*.5+.24,dur:.22,vol:.05,filt:{type:"lowpass",f:2000}}); } v({ins:"sine",hz:60,hz2:30,t:1.5,dur:.8,vol:.5}); nz({t:1.5,dur:.6,vol:.2,type:"lowpass",f:900}); }}
};
const BTAKES={tele:"ABC",laser:"ABC",hit:"ABC",fire:"ABC",hurt:"ABC",brk:"ABC",ko:"ABC",death:"AB",dash:"AB",bomb:"AB",graze:"AB",voice:"AB"};
export function bossSfx(k,take,arg){ init(); const t=take||BPICK[k]||"A",f=BT[k]&&(BT[k][t]||BT[k].A); if(!f) return; lvl=Math.pow(10,(BLV[k+t]??0)/20); try{ f(arg); }finally{ lvl=1; } }
export function setBossPicks(p){ Object.assign(BPICK,p); }
export function setBossLevels(p){ Object.assign(BLV,p); }
export function bossStage(s){ landStage(ZONES[Math.max(0,Math.min(3,s))]); }
export {BT,BTAKES,BPICK};
