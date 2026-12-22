/* original chiptune music and sound effects, generated live with the Web Audio API */

let ac=null,master,musicBus,sfxBus,noiseBuf;
function init(){
  if(ac) return;
  ac=new (window.AudioContext||window.webkitAudioContext)();
  master=ac.createGain();master.gain.value=0.9;
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;
  master.connect(comp);comp.connect(ac.destination);
  musicBus=ac.createGain();sfxBus=ac.createGain();
  musicBus.connect(master);sfxBus.connect(master);
  setVol();
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  loadScream();
}
let volM=.7,volS=.85;
export function setVolumes(m,s){ volM=m; volS=s; setVol(); }
function setVol(){ if(!ac)return; musicBus.gain.value=volM*0.55; sfxBus.gain.value=volS*0.9; }
const NOTES={C:0,"C#":1,D:2,"D#":3,E:4,F:5,"F#":6,G:7,"G#":8,A:9,"A#":10,B:11};
function hz(n){ if(typeof n==="number") return n; const m=n.match(/^([A-G]#?)(-?\d)$/); return 440*Math.pow(2,(NOTES[m[1]]+(+m[2]+1)*12-69)/12); }

/* ---------- voices ---------- */
function tone({type="square",f=440,f2=null,t=0,dur=.1,vol=.2,a=.004,r=null,dest=sfxBus,detune=0,curve="exp",filt=null}){
  const t0=ac.currentTime+t, o=ac.createOscillator(), g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(hz(f),t0);o.detune.value=detune;
  if(f2!==null){ curve==="lin"?o.frequency.linearRampToValueAtTime(hz(f2),t0+dur):o.frequency.exponentialRampToValueAtTime(Math.max(20,hz(f2)),t0+dur); }
  g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+a);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+(r??dur));
  let node=o;
  if(filt){const bq=ac.createBiquadFilter();bq.type=filt.type;bq.frequency.value=filt.f;bq.Q.value=filt.q||1;o.connect(bq);node=bq;}
  node.connect(g);g.connect(dest);o.start(t0);o.stop(t0+(r??dur)+.05);
  return o;
}
function noise({t=0,dur=.1,vol=.2,type="highpass",f=3000,f2=null,q=1,a=.002,dest=sfxBus}){
  const t0=ac.currentTime+t,s=ac.createBufferSource(),bq=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=noiseBuf;bq.type=type;bq.frequency.setValueAtTime(f,t0);bq.Q.value=q;
  if(f2) bq.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+a);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  s.connect(bq);bq.connect(g);g.connect(dest);s.start(t0,Math.random());s.stop(t0+dur+.05);
}
function bell(f,t,vol=.18,dur=1.2){ tone({type:"sine",f,t,dur,vol}); tone({type:"sine",f:hz(f)*2.76,t,dur:dur*.5,vol:vol*.35}); tone({type:"sine",f:hz(f)*5.4,t,dur:dur*.25,vol:vol*.15}); }
function coin(t=0,base=1318,vol=.14){ tone({type:"square",f:base,t,dur:.06,vol}); tone({type:"square",f:base*1.335,t:t+.06,dur:.22,vol}); }

/* ---------- sound effects ---------- */
const SFX={
  whoosh(){ noise({dur:.7,vol:.22,type:"bandpass",f:300,f2:5000,q:1.5}); tone({type:"sawtooth",f:120,f2:700,dur:.6,vol:.06,filt:{type:"lowpass",f:2500}}); },
  pass(k){ const n=["C5","E5","G5","C6","E6","G6"][Math.min(5,k)]; tone({type:"square",f:n,dur:.08,vol:.09}); tone({type:"square",f:n,t:.08,dur:.14,vol:.07,detune:1200}); noise({dur:.08,vol:.08,f:6000}); },
  stall(){ for(let i=0;i<3;i++){ tone({type:"sine",f:60,f2:45,t:i*.45,dur:.25,vol:.5}); tone({type:"triangle",f:"A2",t:i*.45,dur:.2,vol:.1}); } },
  pop(){ tone({type:"square",f:"C6",f2:"C7",dur:.12,vol:.1}); noise({dur:.15,vol:.15,f:3000}); },
  sad(){ tone({type:"square",f:"E5",dur:.12,vol:.08}); tone({type:"square",f:"C5",t:.14,dur:.12,vol:.08}); tone({type:"square",f:"A4",t:.28,dur:.3,vol:.08}); tone({type:"triangle",f:"A2",f2:"E2",t:.28,dur:.5,vol:.18}); coin(.05,700,.05); },
  vaultOpen(){ noise({dur:1.4,vol:.22,type:"lowpass",f:200,f2:2000,q:1}); tone({type:"sawtooth",f:55,f2:220,dur:1.3,vol:.08,filt:{type:"lowpass",f:900}}); for(let i=0;i<6;i++) tone({type:"square",f:["C5","E5","G5","C6","E6","G6"][i],t:1.2+i*.07,dur:.12,vol:.07}); noise({t:1.2,dur:.6,vol:.12,f:5000}); },
  vaultClose(){ tone({type:"sine",f:120,f2:40,dur:.5,vol:.5}); noise({dur:.35,vol:.3,type:"lowpass",f:700}); tone({type:"square",f:"C3",t:.45,dur:.15,vol:.08}); tone({type:"square",f:"B2",t:.62,dur:.4,vol:.08}); },
  zoink(){ tone({type:"sine",f:70,f2:30,dur:1.2,vol:.55}); noise({dur:.5,vol:.25,type:"lowpass",f:400}); tone({type:"sawtooth",f:"C2",t:.1,dur:1.6,vol:.07,filt:{type:"lowpass",f:500}}); },
  glitch(){ for(let i=0;i<14;i++) tone({type:"square",f:200+Math.random()*1800,t:i*.05,dur:.04,vol:.06}); noise({dur:.6,vol:.12,type:"bandpass",f:2500,q:6}); tone({type:"sawtooth",f:80,f2:600,t:.7,dur:.3,vol:.06}); },
  door(){ for(let i=0;i<10;i++) noise({t:i*.05,dur:.04,vol:.09,type:"bandpass",f:900+Math.random()*500,q:3}); tone({type:"square",f:"C3",t:.52,dur:.08,vol:.07}); },
  beep(){ tone({type:"square",f:"E6",dur:.06,vol:.06}); tone({type:"square",f:"B5",t:.08,dur:.06,vol:.06}); tone({type:"square",f:"E6",t:.16,dur:.1,vol:.06}); },
  lift(){ tone({type:"square",f:"C5",f2:"C6",dur:.15,vol:.07}); noise({t:.15,dur:.4,vol:.08,type:"bandpass",f:4000,q:2}); },
  nope(){ tone({type:"square",f:"G3",dur:.1,vol:.1}); tone({type:"square",f:"D3",t:.12,dur:.2,vol:.1}); },
  bait(){ coin(0,1568,.1); coin(.1,2093,.1); },

  click(){ const p=1+Math.random()*.25; tone({type:"square",f:1900*p,f2:1200*p,dur:.025,vol:.06}); noise({dur:.02,vol:.05,f:5000}); },
  blip(){ tone({type:"square",f:"A5",dur:.05,vol:.08}); tone({type:"square",f:"E6",t:.05,dur:.07,vol:.08}); },
  submit(){ noise({dur:.28,vol:.16,type:"bandpass",f:600,f2:5000,q:2}); tone({type:"square",f:"C5",f2:"C6",dur:.18,vol:.08}); tone({type:"triangle",f:"G5",t:.12,dur:.15,vol:.12}); },
  buzz(){ tone({type:"square",f:"D3",dur:.13,vol:.13,detune:-15}); tone({type:"square",f:"D3",dur:.13,vol:.1,detune:25}); tone({type:"square",f:"A#2",t:.15,dur:.22,vol:.13,detune:-15}); tone({type:"square",f:"A#2",t:.15,dur:.22,vol:.1,detune:25}); },
  chime(){ bell("E6",0,.14,.7); bell("G#6",.11,.14,.9); },
  tick(hi){ tone({type:"square",f:hi?2400:1600,dur:.03,vol:.1}); noise({dur:.015,vol:.06,f:6000}); },
  ticks(){ for(let i=0;i<5;i++){ setTimeout(()=>SFX.tick(i===4),i*1000); } setTimeout(SFX.timesup,5000); },
  timesup(){ tone({type:"sine",f:160,f2:38,dur:.5,vol:.5}); noise({dur:.25,vol:.15,type:"lowpass",f:900}); tone({type:"square",f:"E3",t:.08,dur:.18,vol:.07}); tone({type:"square",f:"C3",t:.26,dur:.35,vol:.07}); },
  countdown(){ [0,1,2].forEach(i=>{ tone({type:"square",f:"A4",t:i*.8,dur:.12,vol:.12}); }); tone({type:"square",f:"A5",t:2.4,dur:.35,vol:.14}); tone({type:"triangle",f:"A4",t:2.4,dur:.35,vol:.14}); },
  t_tech(){ tone({type:"triangle",f:"G4",f2:"D4",dur:.25,vol:.18,curve:"lin"}); tone({type:"triangle",f:"F4",f2:"C4",t:.28,dur:.4,vol:.16,curve:"lin"}); tone({type:"square",f:"C3",t:.28,dur:.4,vol:.04}); },
  t_pocket(){ coin(0,1318,.14); },
  t_allow(){ noise({dur:.05,vol:.25,type:"bandpass",f:2500,q:3}); noise({t:.07,dur:.05,vol:.22,type:"bandpass",f:3200,q:3}); bell("E6",.14,.16,.6); bell("B6",.22,.16,1.0); coin(.3,1568,.09); coin(.42,1760,.08); },
  t_butler(){ bell("A5",0,.2,1.6); bell("A5",.38,.2,1.8); tone({type:"triangle",f:"A3",t:.38,dur:.9,vol:.12}); tone({type:"triangle",f:"E4",t:.38,dur:.9,vol:.08}); coin(.8,1760,.07); },
  t_prop(){ const t0=0; noise({t:t0,dur:1.1,vol:.18,type:"lowpass",f:300,f2:900,q:1}); 
    for(let i=0;i<10;i++) noise({t:i*.1,dur:.07,vol:.12,type:"bandpass",f:180+i*30,q:5});
    tone({type:"sawtooth",f:55,f2:110,dur:1.0,vol:.08,filt:{type:"lowpass",f:600}});
    ["C4","E4","G4","C5"].forEach(n=>tone({type:"square",f:n,t:1.05,dur:.6,vol:.07}));
    tone({type:"triangle",f:"C3",t:1.05,dur:.8,vol:.2}); noise({t:1.05,dur:.5,vol:.1,f:4000}); },
  t_oiat(){ const seq=["C5","E5","G5","C6"]; seq.forEach((n,i)=>{ tone({type:"sawtooth",f:n,t:i*.11,dur:.16,vol:.08,filt:{type:"lowpass",f:3000}}); tone({type:"square",f:n,t:i*.11,dur:.16,vol:.06}); });
    const t1=.5; ["C5","E5","G5","C6","E6"].forEach(n=>{ tone({type:"sawtooth",f:n,t:t1,dur:1.6,r:1.8,vol:.06,filt:{type:"lowpass",f:2600}}); tone({type:"square",f:n,t:t1,dur:1.6,r:1.8,vol:.04,detune:8}); });
    tone({type:"triangle",f:"C3",t:t1,dur:1.6,vol:.3}); tone({type:"sine",f:110,f2:40,t:t1,dur:.4,vol:.5});
    noise({t:t1,dur:1.8,vol:.16,f:5000}); for(let i=0;i<14;i++) coin(t1+.15+i*.1,[1318,1568,1760,2093][i%4],.05); },
  rain(){ for(let i=0;i<22;i++) coin(Math.random()*1.6,[1046,1174,1318,1568,1760,2093][Math.floor(Math.random()*6)],.05+Math.random()*.04); },
  count(){ const n=24; for(let i=0;i<n;i++) tone({type:"square",f:600*Math.pow(2,i/18),t:i*.042,dur:.03,vol:.07}); coin(n*.042+.02,1568,.12); },
  oiatmoment(){ stopMusic(true); clearTimeout(oiatT); tone({type:"sine",f:80,dur:.3,vol:.4}); noise({dur:.12,vol:.3,type:"lowpass",f:1500});
    if(!playScream(.25)){ setTimeout(()=>{ tone({type:"sawtooth",f:"A4",f2:"E5",dur:.35,vol:.07,curve:"lin",filt:{type:"lowpass",f:2500}}); tone({type:"sawtooth",f:"E5",f2:"C5",t:.35,dur:.9,vol:.07,curve:"lin",filt:{type:"lowpass",f:2500}}); },550); }
    setTimeout(()=>SFX.t_oiat(),900); oiatT=setTimeout(()=>{ if(!timer) playSong("oiat"); },4600); },
  cont(){ tone({type:"square",f:"E5",dur:.05,vol:.09}); tone({type:"square",f:"B5",t:.05,dur:.09,vol:.09}); noise({dur:.06,vol:.06,f:5000}); }
};

/* ---------- music sequencer ---------- */
let oiatT=null,screamBuf=null;
let screamBytes=null;
export async function preloadScream(url){ try{ const r=await fetch(url); screamBytes=await r.arrayBuffer(); loadScream(); }catch(e){} }
function loadScream(){ if(screamBuf||!ac||!screamBytes) return; ac.decodeAudioData(screamBytes.slice(0)).then(b=>screamBuf=b).catch(()=>{}); }
function playScream(t=0){ if(!screamBuf) return false; const src=ac.createBufferSource(),g=ac.createGain(); src.buffer=screamBuf; g.gain.value=.32; src.connect(g); g.connect(sfxBus); src.start(ac.currentTime+t); return true; }
let timer=null,song=null,step=0,nextT=0,level=0,layerGain=[];
const SONGS={};
// helper: pattern strings, "." = rest, notes separated by spaces, 16 steps per bar
function P(s){ return s.trim().split(/\s+/).map(x=>x==="."?null:x); }
SONGS.title={bpm:84,steps:64,loop:true,parts:[
  {ins:"tri",vol:.22,pat:P("A2 . . . A2 . . . F2 . . . F2 . . . C3 . . . C3 . . . G2 . . . G2 . . . A2 . . . A2 . . . F2 . . . F2 . . . C3 . . . G2 . . . G2 . . . E2 . . .")},
  {ins:"pulse",vol:.06,len:1,pat:P("A4 C5 E5 C5 A4 C5 E5 C5 F4 A4 C5 A4 F4 A4 C5 A4 C4 E4 G4 E4 C4 E4 G4 E4 G4 B4 D5 B4 G4 B4 D5 B4 A4 C5 E5 C5 A4 C5 E5 C5 F4 A4 C5 A4 F4 A4 C5 A4 C4 E4 G4 E4 C4 E4 G4 E4 G4 B4 D5 B4 G4 B4 D5 B4")},
  {ins:"sq",vol:.07,len:6,pat:P("E5 . . . . . D5 . C5 . . . . . . . E5 . . . G5 . . . F5 . . . E5 . D5 . C5 . . . . . A4 . C5 . . . D5 . . . E5 . . . . . G5 . D5 . . . . . . .")}
]};
SONGS.game={bpm:126,steps:32,loop:true,layered:true,parts:[
  // layer 0: bass + kick
  {layer:0,ins:"tri",vol:.26,len:1,pat:P("D2 . D3 . D2 . D3 . F2 . F3 . F2 . F3 . A#1 . A#2 . A#1 . A#2 . C2 . C3 . C2 . A2 .")},
  {layer:0,ins:"kick",vol:.5,pat:P("x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . x .")},
  // layer 1: hats + arpeggio
  {layer:1,ins:"hat",vol:.07,pat:P(". . x . . . x . . . x . . . x x . . x . . . x . . . x . . . x x")},
  {layer:1,ins:"snare",vol:.16,pat:P(". . . . x . . . . . . . x . . . . . . . x . . . . . . . x . x .")},
  {layer:1,ins:"pulse",vol:.045,len:1,pat:P("D4 F4 A4 D5 A4 F4 D4 F4 F4 A4 C5 F5 C5 A4 F4 A4 A#3 D4 F4 A#4 F4 D4 A#3 D4 C4 E4 G4 C5 G4 E4 C4 E4")},
  // layer 2: lead
  {layer:2,ins:"sq",vol:.075,len:2,pat:P("A4 . . D5 . . E5 . F5 . E5 . D5 . . . C5 . . A4 . . C5 . D5 . . . . . . . A#4 . . D5 . . F5 . G5 . F5 . D5 . . . E5 . . G5 . . A5 . A5 . G5 . E5 . . .")},
  // layer 3: SPACE - the lead gets a harmony a third above, an octave-up echo, bouncing bass, 16th hats, snare fill
  {layer:3,ins:"sq",vol:.055,len:2,pat:P("C5 . . F5 . . G5 . A5 . G5 . F5 . . . E5 . . C5 . . E5 . F5 . A5 . C6 . D6 . D5 . . F5 . . A5 . A#5 . A5 . F5 . . . G5 . . A#5 . . C6 . C6 . A5 . C6 . E6 .")},
  {layer:3,ins:"pulse",vol:.03,len:1,pat:P(". . . A5 . . D6 . . E6 . F6 . E6 . D6 . . . C6 . . A5 . . C6 . D6 . . . . . . . A#5 . . D6 . . F6 . G6 . F6 . D6 . . . E6 . . G6 . . A6 . A6 . G6 . E6")},
  {layer:3,ins:"tri",vol:.16,len:1,pat:P(". D3 . D3 . D3 . D3 . F3 . F3 . F3 . F3 . A#2 . A#2 . A#2 . A#2 . C3 . C3 . C3 . C3")},
  {layer:3,ins:"hat",vol:.05,pat:P("x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x")},
  {layer:3,ins:"snare",vol:.13,pat:P(". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . x . x x x x")}
]};
SONGS.victory={bpm:132,steps:32,loop:false,next:"victoryLoop",parts:[
  {ins:"sq",vol:.09,len:2,pat:P("C5 . E5 . G5 . C6 . . . G5 . C6 . . . A#5 . . . A5 . . . G5 . . . C6 . . .")},
  {ins:"pulse",vol:.06,len:2,pat:P("E4 . G4 . C5 . E5 . . . C5 . E5 . . . F5 . . . E5 . . . D5 . . . E5 . . .")},
  {ins:"tri",vol:.25,len:4,pat:P("C3 . . . . . . . . . . . . . . . A#2 . . . . . . . G2 . . . C3 . . .")},
  {ins:"kick",vol:.45,pat:P("x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . .")},
  {ins:"hat",vol:.06,pat:P(". . x . . . x . . . x . . . x . . . x . . . x . . . x . x x x x")}
]};
SONGS.victoryLoop={bpm:132,steps:128,loop:true,parts:[
  {ins:"sq",vol:.08,len:2,pat:P("G5 . E5 . G5 . C6 . . . B5 . C6 . . . A5 . E5 . A5 . C6 . . . B5 . A5 . . . F5 . A5 . C6 . F6 . . . E6 . C6 . . . D6 . . . B5 . . . G5 . A5 . B5 . D6 . E6 . . . D6 . C6 . . . G5 . C6 . E6 . E6 . . . D6 . C6 . . . A5 . C6 . E6 . F6 . E6 . C6 . A5 . . . C6 . F6 . A6 . G6 . F6 . E6 . D6 . B5 . D6 . G6 . . .")},
  {ins:"pulse",vol:.04,len:1,pat:P("C5 E5 G5 C6 G5 E5 C5 E5 G5 C6 G5 E5 C5 E5 G5 C6 A4 C5 E5 A5 E5 C5 A4 C5 E5 A5 E5 C5 A4 C5 E5 A5 F4 A4 C5 F5 C5 A4 F4 A4 C5 F5 C5 A4 F4 A4 C5 F5 G4 B4 D5 G5 D5 B4 G4 B4 D5 G5 D5 B4 G4 B4 D5 G5 C5 E5 G5 C6 G5 E5 C5 E5 G5 C6 G5 E5 C5 E5 G5 C6 A4 C5 E5 A5 E5 C5 A4 C5 E5 A5 E5 C5 A4 C5 E5 A5 F4 A4 C5 F5 C5 A4 F4 A4 C5 F5 C5 A4 F4 A4 C5 F5 G4 B4 D5 G5 D5 B4 G4 B4 D5 G5 D5 B4 G4 B4 D5 G5")},
  {ins:"tri",vol:.26,len:1,pat:P("C2 . C3 . C2 . C3 . C2 . C3 . C2 . C3 . A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 . F2 . F3 . F2 . F3 . F2 . F3 . F2 . F3 . G2 . G3 . G2 . G3 . G2 . G3 . G2 . G3 . C2 . C3 . C2 . C3 . C2 . C3 . C2 . C3 . A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 . F2 . F3 . F2 . F3 . F2 . F3 . F2 . F3 . G2 . G3 . G2 . G3 . G2 . G3 . G2 . G3 .")},
  {ins:"kick",vol:.48,pat:P("x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . .")},
  {ins:"snare",vol:.15,pat:P(". . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . x . x x x x")},
  {ins:"hat",vol:.055,pat:P(". . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x")},
  {ins:"crash",vol:.13,pat:P("x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .")},
  {ins:"coin",vol:.035,pat:P(". . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . . x")}
]};
SONGS.oiat={bpm:140,steps:32,loop:true,parts:[
  {ins:"sq",vol:.08,len:1,pat:P("C6 . G5 . C6 . E6 . G6 . E6 . C6 . G5 . A5 . C6 . F6 . A6 . G6 . F6 . E6 . D6 .")},
  {ins:"pulse",vol:.05,len:1,pat:P("C5 E5 G5 E5 C5 E5 G5 E5 C5 E5 G5 E5 C5 E5 G5 E5 F5 A5 C6 A5 F5 A5 C6 A5 G5 B5 D6 B5 G5 B5 D6 B5")},
  {ins:"tri",vol:.25,len:1,pat:P("C3 . C3 C4 C3 . C3 C4 C3 . C3 C4 C3 . C3 C4 F2 . F2 F3 F2 . F2 F3 G2 . G2 G3 G2 . G2 G3")},
  {ins:"kick",vol:.45,pat:P("x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . x .")},
  {ins:"snare",vol:.15,pat:P(". . . . x . . . . . . . x . . . . . . . x . . . . . . . x x x x")},
  {ins:"coin",vol:.04,pat:P("x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . .")}
]};
function playIns(part,n,t,stepDur,dest){
  const v=part.vol, len=(part.len||1)*stepDur*.95;
  const at=t-ac.currentTime;
  switch(part.ins){
    case "tri": tone({type:"triangle",f:n,t:at,dur:len,vol:v,dest});break;
    case "sq": tone({type:"square",f:n,t:at,dur:len,vol:v,dest,a:.01});tone({type:"square",f:n,t:at,dur:len,vol:v*.4,dest,detune:12,a:.01});break;
    case "sq2": tone({type:"square",f:n,t:at,dur:len,vol:v,dest,a:.005});break;
    case "pulse": tone({type:"square",f:n,t:at,dur:len,vol:v,dest,filt:{type:"lowpass",f:2200}});break;
    case "kick": tone({type:"sine",f:140,f2:45,t:at,dur:.16,vol:v,dest});break;
    case "snare": noise({t:at,dur:.12,vol:v,f:1800,dest});tone({type:"triangle",f:220,f2:150,t:at,dur:.07,vol:v*.6,dest});break;
    case "hat": noise({t:at,dur:.035,vol:v,f:7000,dest});break;
    case "coin": coinTo(at,dest,v);break;
    case "saw": tone({type:"sawtooth",f:n,t:at,dur:len,vol:v,dest,a:.01,filt:{type:"lowpass",f:4200}}); tone({type:"sawtooth",f:n,t:at,dur:len,vol:v,dest,a:.01,detune:14,filt:{type:"lowpass",f:4200}}); tone({type:"sawtooth",f:n,t:at,dur:len,vol:v,dest,a:.01,detune:-14,filt:{type:"lowpass",f:4200}}); tone({type:"square",f:hz(n)/2,t:at,dur:len,vol:v*.6,dest,a:.01});break;
    case "arp": tone({type:"square",f:n,t:at,dur:len,vol:v,dest,filt:{type:"lowpass",f:5000}});break;
    case "pad": { const r=hz(n); [r,r*1.189,r*1.498].forEach((f,k)=>{ if(n.startsWith("F")||n.startsWith("C")) f=[r,r*1.26,r*1.498][k]; tone({type:"sawtooth",f,t:at,dur:len,r:len*1.05,vol:v,dest,a:.15,filt:{type:"lowpass",f:1800}}); }); break; }
    case "crash": noise({t:at,dur:1.6,vol:v,f:3500,dest}); break;
  }
}
function coinTo(t,dest,v){ tone({type:"square",f:2093,t,dur:.05,vol:v,dest}); tone({type:"square",f:2793,t:t+.05,dur:.2,vol:v,dest}); }
function playSong(name){
  init(); stopMusic(true);
  song=SONGS[name]; step=0; nextT=ac.currentTime+.08;
  layerGain=[0,1,2,3].map(i=>{ const g=ac.createGain(); g.gain.value=(!song.layered||i<=level)?1:0; g.connect(musicBus); return g; });
  timer=setInterval(sched,25);
}
function sched(){
  const sd=60/song.bpm/4;
  while(nextT<ac.currentTime+.12){
    for(const p of song.parts){
      const n=p.pat[step%p.pat.length];
      if(n) playIns(p,n,nextT,sd,layerGain[p.layer||0]);
    }
    step++; nextT+=sd;
    if(!song.loop && step>=song.steps && song.next){ song=SONGS[song.next]; step=0; continue; }
    if(!song.loop && step>=song.steps){ const end=nextT; clearInterval(timer);timer=null; return; }
  }
}
function stopMusic(quiet){
  if(timer){clearInterval(timer);timer=null;}
  layerGain.forEach(g=>{ try{ g.gain.setTargetAtTime(0,ac.currentTime,.05); setTimeout(()=>g.disconnect(),400);}catch(e){} });
  layerGain=[];
}
function setLevel(l){
  if(l===3&&level<3&&ac&&song===SONGS.game&&timer){ noise({dur:1.2,vol:.14,type:"bandpass",f:400,f2:8000,q:1.5,dest:musicBus}); tone({type:"sawtooth",f:110,f2:880,dur:1.2,vol:.05,dest:musicBus,filt:{type:"lowpass",f:3000}}); }
  level=l;
  if(song&&song.layered&&layerGain.length) layerGain.forEach((g,i)=>g.gain.setTargetAtTime(i<=l?1:0,ac.currentTime,.3));
}
export function continueBack(){ init(); clearTimeout(oiatT); if(!timer||song!==SONGS.game) playSong("game"); }
export function currentSong(){ return timer?song:null; }
export function isGame(){ return !!timer&&song===SONGS.game; }
export function debugState(){ const name=song?Object.keys(SONGS).find(k=>SONGS[k]===song):null; return {ctx:ac?ac.state:null,scream:!!screamBuf,song:timer?name:null,level,gains:layerGain.map(g=>+g.gain.value.toFixed(2))}; }
export {init,SFX,playSong,stopMusic,setLevel};
