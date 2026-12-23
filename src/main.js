import "@fontsource/pixelify-sans/latin-400.css";
import "@fontsource/pixelify-sans/latin-600.css";
import "@fontsource/pixelify-sans/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "./style.css";
import {loadBank} from "./bankload.js";
import {Run,money,worthOf,percentile,ledger,ROUND_SECONDS,MAX_POINTS} from "./engine.js";
import {makeSprites,TIERS,World} from "./art.js";
import * as A from "./audio.js";
import {zoneTick,resetZones,planZones,skipZones} from "./zones.js";
import {startBoss,stopBoss} from "./boss.js";
import {inject} from "@vercel/analytics";

// Initialize Vercel Web Analytics
inject();

const $=id=>document.getElementById(id);
const body=document.body;
const MFR_URL="https://store.steampowered.com/app/3367820/My_Femboy_Roommate_Special_Weekend/";
const ALT=7000/MAX_POINTS;
const DIST=[35,70,430,1420,3550,8500];
const altOf=rs=>rs.reduce((s,r)=>s+(r.tier>=0?DIST[r.tier]*(r.vault?2:1):0),0);
const curAlt=()=>run?altOf(run.all()):0;
const store={get(k,d){try{const v=localStorage.getItem("oiat_"+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("oiat_"+k,JSON.stringify(v))}catch(e){}}};

let S,world,bank,run,state="boot",gen=0,audioOn=false;
let camF=0,camTo=0,camT0=0,camD=1,riseTy=0,riseOff=0;
let t0=0,pausedAt=0,lastTick=99,timerLive=false;
let riseT0=0,riseDur=2600,riseBase=0,riseTarget=0;
let revealAt=0,shownScore=0,scrEnd=0,freezeUntil=0,maybeIdx=null,maybeText="",alfredDone=false;
let rm=store.get("rm",matchMedia("(prefers-reduced-motion: reduce)").matches);
let vol={m:store.get("vm",70),s:store.get("vs",85)};

const later=(ms,fn)=>{const my=gen;setTimeout(()=>{if(my===gen)fn()},ms)};
const ease=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
function moveCam(to,d){camF=world.cam;camTo=to;camT0=performance.now();camD=rm?1:d}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function img(k,s){const c=S[k];return`<img src="${S.url[k]}" width="${c.width*s}" height="${c.height*s}" alt="">`}
function setState(s){gen++;state=s;body.dataset.s=s;world.titleProps=s==="title";if(s!=="title"){world.camXTo=0;world.camX=0;body.classList.remove("road")}}
// scroll down the road to the mansion on the start screen
const roadMax=()=>world.M.len-14;
function roadTo(v){world.camXTo=Math.max(0,Math.min(roadMax(),v));body.classList.toggle("road",world.camXTo>20)}
addEventListener("wheel",e=>{if(state!=="title"||body.classList.contains("menu"))return;roadTo(world.camXTo+(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*.35)},{passive:true});
addEventListener("keydown",e=>{if(state!=="title"||body.classList.contains("menu"))return;if(e.key==="ArrowRight"||e.key==="d")roadTo(world.camXTo+48);if(e.key==="ArrowLeft"||e.key==="a")roadTo(world.camXTo-48)});
let drag=null,dragged=0;
addEventListener("pointerdown",e=>{if(state!=="title"||e.target.closest("button,a,#cChat"))return;drag={x:e.clientX,c:world.camXTo,moved:false}});
addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>8)drag.moved=true;if(drag.moved)roadTo(drag.c-dx/world.PX)});
addEventListener("pointerup",()=>{if(drag&&drag.moved)dragged=performance.now();drag=null});
function shake(big){if(rm)return;body.classList.remove("shake","big-shake");void body.offsetWidth;body.classList.add(big?"big-shake":"shake")}
function flash(){if(rm)return;const f=$("flash");f.style.transition="none";f.style.opacity=".85";requestAnimationFrame(()=>{f.style.transition="opacity .6s";f.style.opacity="0"})}

function startAudio(){
  if(audioOn){ A.resume(); return; } audioOn=true; A.init(); A.resume(); A.setVolumes(vol.m/100,vol.s/100);
  $("sndHint").textContent="🔊 SOUND ON";
  if(state==="title") A.playSong("title");
}
addEventListener("pointerdown",startAudio,{capture:true});
addEventListener("keydown",startAudio,{capture:true});
addEventListener("click",startAudio,{capture:true});
addEventListener("touchend",startAudio,{capture:true});

/* ---------- boot ---------- */
async function boot(){
  S=makeSprites();
  world=new World($("sky"),$("fx"),S);world.rmotion=rm;body.classList.toggle("rm",rm);
  addEventListener("resize",()=>world.size());
  $("vMusic").value=vol.m;$("vSfx").value=vol.s;$("rm").checked=rm;
  const [b]=await Promise.all([loadBank(),A.preloadScream("./scream.mp3"),document.fonts?document.fonts.load('700 40px "Pixelify Sans"'):0]);
  bank=b;
  $("rimg").src=S.url.ot;
  if(world.december) $("saint").textContent="❄ SAINT LICKY EDITION · TODAY ONLY ❄";
  requestAnimationFrame(frame);
  enter();
}

/* ---------- click to enter (browsers only allow sound after a click) ---------- */
function enter(){ setState("enter");world.setZoom(5,.2);world.cam=.04*innerHeight/world.SC;camTo=world.cam;camD=0; }
$("enterBtn").addEventListener("click",()=>{startAudio();A.SFX.blip();title()});

/* ---------- title ---------- */
let titleAlt=false;
function title(){stopBoss();
  resetZones();setState("title");titleAlt=false;world.setZoom(5,.2);moveCam(.04*innerHeight/world.SC,1200);world.rate=0;world.parts=[];world.tierLines=null;world.riseSprite=null;
  $("climbNo").textContent="CLIMB #"+(store.get("climbs",0)+1);
  if(audioOn&&(!A.currentSong()||A.isGame())) A.playSong("title");
}
$("start").addEventListener("click",()=>{startAudio();A.SFX.submit();newRun()});
$("bait").addEventListener("click",()=>{startAudio();A.SFX.bait();window.open(MFR_URL,"_blank","noopener");const b=$("bait");b.innerHTML="YOU FELL<br><b>FOR IT</b>";setTimeout(()=>b.innerHTML="CLICK ME FOR<br><b>10 SUBS</b>",2500)});

const NEWS=["SPRINKLER MAN SPOTTED AT THE GARAGE AGAIN, STILL NOT LET IN","LOCAL TRILLIONAIRE CLAIMS TO BE BROKE WHILE OWNING 45 HOMES","ALFRED THE BUTLER ASKS FOR A RAISE, IS TOLD TO HYDRATE","THE TOKEN IS STILL NOT FOR SALE, SOURCES CONFIRM","ROACH UNDER THE CUP DECLINES TO COMMENT","DRAIN PASTA CASE REOPENED BY PLUMBERS","SUCC3000 PASSES TURING TEST, STILL LOSES AT CHESS","EXPERTS AGREE ZOINK CHANGED HIM","BUY RAYMAN NOW ONLY 999,999 CHANNEL POINTS","LICKYT LATE TO HIS OWN STREAM, MARKETS UNSURPRISED","GREEDY_T GIFTS STOCKS TO THE NEEDY, MEANING HE LOST A STOCK","YOUTUBE CHANNEL STILL WAITING ON AN UPLOAD","THE WIKI IS REAL","10 SUBS BUTTON UNDER INVESTIGATION FOR FRAUD"];
{const row=[...NEWS].sort(()=>Math.random()-.5).join("<i>◆</i>")+"<i>◆</i>";$("xNtrack").innerHTML=row+row}

const SAY={wren:["i love u licky","come play mfr","licky come play mfr with me","i'll wait by the garage for u","u never visit me licky","special weekend? just us?","i saved u a spot on the couch"],succ:["BEEP. GREED LEVELS CRITICAL.","I AM NOT AN ANDROID. I AM SUCC.","CHESS MODULE NOT FOUND.","BEEP BOOP. TOKEN NOT FOR SALE.","PROCESSING... STILL LARPING POOR.","SCANNING GARAGE... 100% PROPS."]};
/* start screen extras */
const CHATTERS=[["detroitdweller","#ff7f50"],["lgi8lgi6","#9acd32"],["mrsupersuccc","#1e90ff"],["juliesiina","#ff69b4"],["cyrustine","#daa520"],["k1ng_cad","#00ff7f"],["ripe_cloud","#b28dff"],["slowie00","#ff4500"],["jarrodbailey","#5f9ea0"],["rockindino15","#2e8b57"]];
const CHAT=["greedy","WW","LL","buy rayman","where's the youtube video","is the wiki real","he's late again","alfred bring snacks","prop garage confirmed","click the 10 subs button","succ is an android","token when","45 homes and still larping","start climbing already","greedy_t","one in a trillion or bust","let the sprinkler man in","lift the cup","its a prop","W climb incoming"];
let chatT=0;function chatLine(){const box=$("cMsgs");if(!box)return;const [n,c]=CHATTERS[Math.random()*CHATTERS.length|0];const d=document.createElement("div");d.innerHTML=`<b style="color:${c}">${n}</b>: ${CHAT[Math.random()*CHAT.length|0]}`;box.appendChild(d);while(box.children.length>12)box.firstChild.remove()}
for(let i=0;i<7;i++)chatLine();(function loop(){if(body.dataset.s==="title")chatLine();chatT=setTimeout(loop,900+Math.random()*1800)})();
$("rainBtn").addEventListener("click",()=>{startAudio();A.SFX.rain();const W=innerWidth;for(let i=0;i<6;i++)setTimeout(()=>world.burst(Math.random()*W,innerHeight*(.1+Math.random()*.35),50,Math.random()<.6),i*140);world.rate=2;setTimeout(()=>world.rate=.07,2500);const b=$("rainBtn");b.disabled=true;setTimeout(()=>b.disabled=false,2600)});

function newRun(){
  world.setZoom(3,.27);world.resetPOI();flash();
  resetZones();run=new Run(bank);alfredDone=false;shownScore=0;$("sc").textContent="0";$("nw").textContent=money(0);
  store.set("climbs",store.get("climbs",0)+1);
  body.classList.remove("vault");
  A.resetClimb();A.playSong("game");
  countdown();
}

/* ---------- rounds ---------- */
function pips(){
  const N=run.rounds.length,rs=run.all();const n=run.vault?N+1:N;let h="";
  for(let i=0;i<n;i++){const r=rs[i];const done=r&&r.status!=="open";const c=done?(r.tier<0?"#2a3a33":TIERS[r.tier].c):"";h+=`<i class="${i===run.i?"cur":""} ${i===N?"vault":""}" style="${done?"background:"+c:""}"></i>`}
  $("pips").innerHTML=h;
  $("pl").textContent=run.isVault()?"THE VAULT · DOUBLE POINTS":`PROMPT ${run.i+1} OF ${run.rounds.length}`;
}
function fillPrompt(){const r=run.cur;
  $("pn").textContent=run.isVault()?"THE VAULT · BONUS PROMPT · DOUBLE POINTS":`PROMPT ${run.i+1} OF ${run.rounds.length}`;
  $("pq").textContent=r.q.prompt;$("pfoot").textContent=run.isVault()?"▲ land a One in a Trillion and the vault is yours ▲":"▲ rarer answers climb higher ▲";}
function countdown(){
  fillPrompt();setState("count");pips();moveCam(curAlt(),900);
  let n=3;const cpop=()=>{const c=$("cn");c.textContent=n;c.classList.remove("pop");void c.offsetWidth;c.classList.add("pop")};cpop();A.SFX.countdown();
  const tick=()=>{n--;if(n>0){cpop();later(800,tick)}else prompt()};later(800,tick);
}
function prompt(){
  setState("prompt");fillPrompt();
  const a=$("ans");a.value="";a.classList.remove("bad");hideToast();$("go").classList.remove("on");
  t0=performance.now();pausedAt=0;lastTick=99;timerLive=true;A.setQuestion(true);
  setTimeout(()=>a.focus(),30);
}
function timeLeft(now){const t=(pausedAt||now)-t0;return Math.max(0,ROUND_SECONDS-t/1000)}
function hideToast(){const t=$("toast");t.className="notch";t.innerHTML="";maybeIdx=null}
function toast(html,err){const t=$("toast");t.className="notch on"+(err?" err":"");t.innerHTML=html}
function badInput(){const a=$("ans");a.classList.remove("bad");void a.offsetWidth;a.classList.add("bad")}

$("ans").addEventListener("input",()=>{$("go").classList.toggle("on",!!$("ans").value.trim());if(maybeIdx!==null&&$("ans").value!==maybeText)hideToast();else if($("toast").classList.contains("err"))hideToast()});
$("ans").addEventListener("keydown",e=>{if(state!=="prompt")return;if(e.key.length===1||e.key==="Backspace"||e.key==="Delete")A.SFX.click()});
$("f").addEventListener("submit",e=>{e.preventDefault();if(state!=="prompt"||body.classList.contains("menu"))return;
  const txt=$("ans").value.trim();if(!txt)return;
  if(maybeIdx!==null&&txt===maybeText){acceptMaybe();return}
  const res=run.submit(txt);
  if(res.kind==="hit"){A.SFX.submit();hit(txt)}
  else if(res.kind==="maybe"){const name=run.cur.q.answers[res.index][0];maybeIdx=res.index;maybeText=txt;A.SFX.submit();setTimeout(()=>A.SFX.chime(),180);
    toast(`<span>did you mean <b>“${esc(name)}”</b>?</span><div class="yn"><button type="button" id="yes">YES (ENTER)</button><button type="button" class="no" id="no">NO, KEEP TYPING</button></div>`);
    $("yes").onclick=()=>acceptMaybe();$("no").onclick=()=>{hideToast();$("ans").focus();$("ans").select()}}
  else if(res.kind==="reject"){A.SFX.buzz();badInput();toast(esc(res.line),true);$("ans").select()}
  else {A.SFX.buzz();badInput();toast(`<b>“${esc(txt)}”</b> isn't on the list. Keep guessing!`,true);$("ans").select()}
});
function acceptMaybe(){const i=maybeIdx,txt=maybeText;hideToast();A.SFX.blip();run.confirm(i,txt);hit(txt)}

const RISE_MS=[5500,6000,7500,8500,9500,11000];
let rs=null;
function hit(typed){
  timerLive=false;const r=run.cur;const t=TIERS[r.tier];
  riseTarget=curAlt();riseBase=riseTarget-DIST[r.tier]*(r.vault?2:1);world.biasPOI(riseTarget,riseBase);
  riseDur=rm?10:RISE_MS[r.tier];
  const mult=r.vault?2:1,H=innerHeight;
  riseTy=H*.15+80;riseOff=(H*world.AN-riseTy)/world.SC;
  world.tierLines=TIERS.map((x,i)=>({...x,i,a:riseBase+DIST[i]*mult+riseOff,passed:false,flash:0})).filter(x=>x.k!=="tc");
  const cap=$("cap");cap.innerHTML=`<span>“${esc(r.answer[0]).toUpperCase()}”</span>`;cap.style.top=(riseTy+110)+"px";
  world.riseSprite={img:S.pc,y:riseTy,x:0,ang:0,alpha:0,col:t.c};
  rs={final:r.tier,v:0,turns:Math.round(riseDur/1000*(1+r.tier*.25))+2,popped:false,skip:null,lastSign:1,landed:false};world.flybys=[];
  setState("rise");riseT0=performance.now();world.cam=riseBase;camD=0;planZones(world,riseBase,riseTarget,rm?0:riseDur,fr=>{let lo=0,hi=1;for(let k=0;k<30;k++){const md=(lo+hi)/2;if(riseEase(md)<fr)lo=md;else hi=md}return lo*riseDur},riseT0);A.setQuestion(false);A.SFX.whoosh();A.SFX.riseStart(r.tier);A.setRising(true,riseDur+380);
}
const PEAK=.68;
const RISE_TAB=(()=>{const n=400,v=[],t=[0];for(let i=0;i<=n;i++){const p=i/n;v.push(p<PEAK?Math.pow(p/PEAK,2.2):.5+.5*Math.cos(Math.PI*(p-PEAK)/(1-PEAK)))}let s=0;for(let i=1;i<=n;i++){s+=(v[i]+v[i-1])/2;t.push(s)}return t.map(x=>x/s)})();
const riseEase=p=>{const x=Math.max(0,Math.min(1,p))*(RISE_TAB.length-1),i=Math.floor(x),f=x-i;return i>=RISE_TAB.length-1?1:RISE_TAB[i]+(RISE_TAB[i+1]-RISE_TAB[i])*f};
const riseSpeed=p=>p<PEAK?Math.pow(p/PEAK,2.2):.5+.5*Math.cos(Math.PI*(p-PEAK)/(1-PEAK));
const REEL=["pc","al","bm","pg","ot"];
function riseProgress(now){const el=now-riseT0,p=rm?1:Math.min(1,el/riseDur);if(!rs.skip)return [p,riseEase(p)];const q=Math.min(1,(now-rs.skip.t)/550),e=1-Math.pow(1-q,3);return [q>=1?1:rs.skip.p+(1-rs.skip.p)*e,rs.skip.f+(1-rs.skip.f)*e]}
function skipRise(){if(state!=="rise"||!rs||rs.skip||rs.popped||performance.now()-riseT0<500)return;const [p,f]=riseProgress(performance.now());rs.skip={t:performance.now(),p,f};skipZones();A.SFX.whoosh();A.setRiseLeft(930)}
function riseTick(now){
  const el=now-riseT0,[p,f]=riseProgress(now);
  const newCam=riseBase+(riseTarget-riseBase)*f,vel=(newCam-world.cam)*world.SC;world.cam=newCam;
  const env=Math.sin(Math.PI*Math.min(1,p));
  if(!rs.popped)A.SFX.riseDrive(rs.skip?Math.min(1.2,1.5*Math.pow(1-Math.min(1,(now-rs.skip.t)/550),2)):riseSpeed(p),f);
  rs.v=(rs.v||0)*.85+Math.max(0,vel)*.15;world.climbV=rs.popped?0:rs.v;
  world.climb=rs.popped?0:Math.min(1.4,.12+rs.v/18)*Math.min(1,env*4);
  const rsp=world.riseSprite,t=el/1000;
  if(rsp){
    rsp.alpha=Math.min(1,el/220);
    rsp.ang=rs.turns*2*Math.PI*f;
    rsp.x=env*(Math.sin(t*1.1)*innerWidth*.11+Math.sin(t*2.7)*28);
    rsp.y=riseTy+env*Math.sin(t*1.9)*18;
    rsp.tilt=env*Math.cos(t*1.1)*.18;
    const remain=rs.turns*2*Math.PI*(1-f),sg=Math.sign(Math.cos(rsp.ang))||1;
    if(remain<Math.PI*.5){if(!rs.landed){rs.landed=true;rsp.img=S[TIERS[rs.final].k]}}
    else if(sg!==rs.lastSign){let k;do{k=REEL[Math.random()*REEL.length|0]}while(S[k]===rsp.img);rsp.img=S[k];A.SFX.click()}
    rs.lastSign=sg;
    const cap=$("cap");cap.style.left=(innerWidth/2+rsp.x)+"px";cap.style.top=(rsp.y+110+Math.sin(t*2.3+1)*6)+"px";cap.style.transform=`translate(-50%,-50%) rotate(${(-rsp.tilt*.5).toFixed(3)}rad)`;
  }
  {let hi=-1;for(const l of world.tierLines||[]){if(!l.passed&&world.cam+riseOff>=l.a-0.5){l.passed=true;l.flash=now;if(rm)hi=Math.max(hi,l.i);else A.SFX.pass(l.i)}}if(hi>=0)A.SFX.pass(hi)}
  if(p>=1&&!rs.popped){rs.popped=true;world.climb=0;world.climbV=0;if(rsp){rsp.img=S[TIERS[rs.final].k];rsp.ang=0;rsp.x=0;rsp.y=riseTy;rsp.tilt=0;rsp.pop=now}A.SFX.pop();
    later(rm?0:380,reveal)}
}
function timeout(){
  timerLive=false;run.timeUp();A.setQuestion(false);A.SFX.timesup();
  later(400,()=>{
    setState("reveal");const rv=$("reveal");rv.classList.remove("go","sad");void rv.offsetWidth;rv.classList.add("go","sad");$("next").classList.remove("go");void $("next").offsetWidth;$("next").classList.add("go");$("rimg").src=S.url.miss;const rt=$("rt");rt.textContent="TIME'S UP";rt.style.color="#9fb3a8";stamp();
    $("ra").textContent="the clock beat him to it";$("rp").innerHTML="<b>+0 PTS</b> · $0 this round";$("rf").innerHTML="Even Alfred finished faster.";
    A.SFX.sad();world.rate=.05;afterRound();
  });
}
function stamp(){const rt=$("rt");rt.classList.remove("stamp");void rt.offsetWidth;rt.classList.add("stamp")}
function reveal(){
  const r=run.cur,t=TIERS[r.tier],now=performance.now();
  world.tierLines=null;world.riseSprite=null;
  A.SFX.riseStop();A.land();A.landStage(riseTarget);
  setState("reveal");world.cam=riseTarget;camD=0;const rv=$("reveal");rv.classList.remove("go","sad");void rv.offsetWidth;rv.classList.add("go");$("next").classList.remove("go");void $("next").offsetWidth;$("next").classList.add("go");roll(run.score-r.pts,run.score);
  $("rimg").src=S.url[t.k];const rt=$("rt");rt.textContent=t.n;rt.style.color=t.c;stamp();
  const typedNorm=String(r.typed).toLowerCase().trim(),canon=r.answer[0];
  $("ra").innerHTML=typedNorm!==canon.toLowerCase()?`“${esc(r.typed)}” → <b>“${esc(canon)}”</b>`:`“${esc(canon)}”`;
  const gain=worthOf(r.pts);
  $("rp").innerHTML=`<b>+${r.pts} PTS${r.vault?" (DOUBLE)":""}</b> · rise $${gain.toFixed(gain>=10?1:2)}T`;
  const flavor=t.f[Math.floor(Math.random()*t.f.length)];
  $("rf").innerHTML=esc(flavor)+(r.answer[4]?`<em>${esc(r.answer[4])}</em>`:"");
  if(r.tier===5){
    freezeUntil=rm?0:now+420;flash();shake(true);A.SFX.oiatmoment();world.rate=.6;
    later(450,()=>world.burst(innerWidth/2,innerHeight*.32,90,true));
  } else {
    A.SFX[["t_pocket","t_tech","t_allow","t_butler","t_prop"][r.tier]]();
    later(r.tier===4?1200:600,()=>A.SFX.count(r.tier));
    if(r.tier>=3) shake(r.tier===4);
    if(r.tier>=2) later(200,()=>world.burst(innerWidth/2,innerHeight*.3,r.tier*10,false));
    world.rate=[.05,.05,.1,.16,.24][r.tier];
  }
  gags(r);
  if(r.vault&&r.tier!==5){later(2200,()=>{if(state!=="reveal")return;$("rimg").src=S.url.vault;$("rf").innerHTML="Alfred closes the vault door on him. Try again tomorrow.";A.SFX.vaultClose();shake(false)})}
  if(!alfredDone&&worthOf(run.score)>=1){alfredDone=true;later(1500,()=>{world.alfred={t0:performance.now()}})}
  afterRound();
}
function afterRound(){revealAt=performance.now();pips();if(!rollS)$("nw").textContent=money(run.score);$("next").textContent=(run.i>=run.rounds.length-1&&(run.isVault()||run.hadTop()||run.i>=run.rounds.length))?"SEE RESULTS ▶":"CONTINUE ▶";later(250,()=>$("next").focus({preventScroll:true}))}
function gags(r){
  const n=r.answer[0].toLowerCase();
  if(n==="zoinkgd"||n==="the zoink raid"){later(700,()=>{const z=$("zoink");z.classList.remove("on");void z.offsetWidth;z.classList.add("on");A.stopMusic(true);A.SFX.zoink();later(3000,()=>{if(state==="reveal")A.continueBack()})})}
}
$("next").addEventListener("click",()=>{if(state!=="reveal"||performance.now()-revealAt<350)return;A.SFX.cont();
  const wasTop=run.cur&&run.cur.tier===5;
  const nxt=run.next();
  world.rate=.04;
  if(nxt==="end"){bossRound();return}
  if(wasTop||!A.isGame()) A.continueBack();
  if(nxt==="vault"){vaultIntro();return}
  countdown();
});
function vaultIntro(){
  setState("vaultIntro");body.classList.add("vault");pips();A.SFX.vaultOpen();shake(false);flash();
  later(rm?400:3200,countdown);
}

/* ---------- results ---------- */
function bossRound(){setState("boss");world.rate=.04;A.stopMusic();startBoss({alt:curAlt(),onEnd:info=>{if(state!=="boss")return;run.bonus=info.pts;run.boss=info;results()}})}
function results(){
  setState("results");body.classList.remove("vault");A.playSong("victory");world.rate=.18;
  const sc=run.score,rs=run.all();
  moveCam(curAlt(),1500);
  $("rhNo").textContent=`CLIMB #${store.get("climbs",1)} COMPLETE`;
  $("big").innerHTML=`${money(sc)}<small>${sc} of ${MAX_POINTS} pts</small>`;
  $("ptsfill").style.width="0";requestAnimationFrame(()=>requestAnimationFrame(()=>$("ptsfill").style.width=Math.min(100,sc/MAX_POINTS*100)+"%"));
  const p=percentile(sc);$("pct").textContent=`RICHER THAN ${p}% OF CHAT`;
  // curve
  const M=MAX_POINTS,k=M/800,pts=[];for(let x=0;x<=M;x+=10){const y=Math.exp(-((x-260*k)**2)/(2*(120*k)**2));pts.push([x/M*470+5,112-y*96])}
  const d="M"+pts.map(q=>q.map(v=>v.toFixed(1)).join(" ")).join(" L");const cx=Math.min(sc,M),yx=cx/M*470+5,yy=112-Math.exp(-((cx-260*k)**2)/(2*(120*k)**2))*96;
  $("curve").innerHTML=`<path d="${d} L475 112 L5 112 Z" fill="rgba(61,220,132,.12)"/><path d="${d}" fill="none" stroke="#3ddc84" stroke-width="2"/><line x1="5" y1="112" x2="475" y2="112" stroke="#2a4538"/><line x1="${yx}" y1="${yy}" x2="${yx}" y2="112" stroke="#ffcf4a" stroke-width="2"/><circle cx="${yx}" cy="${yy}" r="4" fill="#ffcf4a"/>`+[0,M/4,M/2,M*3/4,M].map(v=>`<text x="${v/M*470+5}" y="126" font-size="10" fill="#56756a" text-anchor="${v===M?"end":v===0?"start":"middle"}" font-family="JetBrains Mono, monospace">${v}</text>`).join("")+`<text x="${yx}" y="${Math.max(10,yy-8)}" font-size="10" fill="#ffcf4a" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700">YOU</text>`;
  // climb log
  const maxP=Math.max(100,...rs.map(r=>r.pts));const sclH=180/maxP;
  $("log").innerHTML=[0,.25,.5,.75,1].map(v=>`<div class="gl" style="bottom:${v*180}px"><span>${Math.round(v*maxP)}</span></div>`).join("")+rs.map((r,i)=>{const lbl=r.vault?"V":i+1;if(r.tier<0)return`<div class="c"><div class="miss"></div><div class="n">${lbl}</div></div>`;const t=TIERS[r.tier],h=r.pts*sclH;return`<div class="c"><div class="st" style="height:${h}px;background:linear-gradient(${t.c},transparent)"></div><div class="ic" style="bottom:${h}px">${img(t.k,1.6)}</div><div class="n">${lbl}</div></div>`}).join("");
  const LK=["pc","al","bm","pg","ot"];
  $("led").innerHTML=ledger().map((l,i)=>`<li class="${sc>=l[0]&&sc<=l[1]?"on":""}">${img(LK[i],1.3)}<b style="color:${TIERS.find(t=>t.k===LK[i]).c}">${l[0]}${l[1]>2000?"+":"–"+l[1]}</b><span>${l[2]}</span></li>`).join("");
  $("rec").innerHTML=rs.map((r,i)=>{const t=r.tier<0?null:TIERS[r.tier];const vis=r.q.answers.filter(a=>!a[3]).length;
    return`<div class="rr" data-i="${i}"><button aria-expanded="false"><span class="pl">${r.vault?"V":i+1}</span><span>${t?img(t.k,1.4):img("miss",1.4)}</span><span><span class="q">${esc(r.q.prompt)}</span><span class="a">${r.answer?esc(r.answer[0]):"—"}</span><span class="o">${t?t.n.toLowerCase()+` · one of ${r.q.answers.length.toLocaleString()} answers on the list`:"the clock beat him to it"}</span></span><span class="pts" style="color:${t?t.c:"#56756a"}">${r.pts}</span><span class="pl">+</span></button><div class="det"></div></div>`}).join("");
  const bb=run.boss;if(bb)$("rec").insertAdjacentHTML("beforeend",`<div class="rr"><div style="display:grid;grid-template-columns:24px 36px 1fr auto 16px;gap:10px;align-items:center;padding:14px 0"><span class="pl">B</span><span>🤖</span><span><span class="q">BONUS ROUND: SUPERSUCC3000</span><span class="a">${bb.skip?"Skipped":bb.ko?"Knocked out":"Succ won"}</span><span class="o">${bb.skip?"no bonus":bb.ko?"KO time "+Math.floor(bb.time/60)+":"+String(Math.floor(bb.time%60)).padStart(2,"0"):"Succ was "+bb.dmg+"% scrap"}</span></span><span class="pts" style="color:#ffcf4a">${bb.pts}</span><span></span></div></div>`);
  $("results").scrollTop=0;
}
function answerList(r,f){
  return r.q.answers.map((a,i)=>({a,i})).filter(({a,i})=>(!a[3]||i===r.index)&&(f<0||a[1]===f)).sort((x,y)=>y.a[1]-x.a[1]||(x.a[1]===1?0:0)).map(({a,i})=>{const t=TIERS[a[1]];return`<li class="${i===r.index?"me":""}">${img(t.k,1)}<span>${esc(a[0])}${a[4]?`<em>${esc(a[4])}</em>`:""}</span><b style="color:${t.c}">+${t.p*(r.vault?2:1)}</b></li>`}).join("")||`<li><span></span><span>nothing here</span></li>`;
}
function fillDet(rr,f=-1){
  const r=run.all()[+rr.dataset.i];const counts=[5,4,3,2,0].map(k=>[k,r.q.answers.filter(a=>a[1]===k&&!a[3]).length]).filter(x=>x[1]>0);
  const all=r.q.answers.filter(a=>!a[3]).length;
  rr.querySelector(".det").innerHTML=`<div class="chips"><button data-f="-1" class="${f<0?"on":""}">All ${all}</button>${counts.map(([k,n])=>`<button data-f="${k}" class="${f===k?"on":""}" style="color:${TIERS[k].c}">${TIERS[k].n.toLowerCase()} ${n}</button>`).join("")}</div><ul class="al">${answerList(r,f)}</ul>`;
}
$("rec").addEventListener("click",e=>{const c=e.target.closest(".chips button");if(c){A.SFX.blip();fillDet(c.closest(".rr"),+c.dataset.f);return}
  const b=e.target.closest(".rr>button");if(b){const rr=b.parentElement;const open=!rr.classList.contains("open");if(open&&!rr.querySelector(".det").innerHTML)fillDet(rr);rr.classList.toggle("open",open);b.setAttribute("aria-expanded",open);A.SFX.blip()}});
$("copy").addEventListener("click",()=>{const rs=run.all();const txt=`One in a Trillion · climb #${store.get("climbs",1)}\n${money(run.score)} · ${run.score} of ${MAX_POINTS}\n${rs.map(r=>r.tier<0?"⬛":TIERS[r.tier].e).join("")}${run.boss&&!run.boss.skip?" 🤖"+(run.boss.ko?"KO":run.boss.dmg+"%"):""}`;
  const done=ok=>{$("copy").textContent=ok?"COPIED":"COPY FAILED";A.SFX.blip();setTimeout(()=>{$("copy").textContent="COPY RESULT"},1600)};
  (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>done(true),()=>{const t=document.createElement("textarea");t.value=txt;document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}t.remove();done(ok)})});
$("again").addEventListener("click",()=>{A.SFX.submit();A.stopMusic();newRun()});

/* ---------- replay ---------- */
let rpTok=0;
let rollS=null;
function roll(a,b){rollS={a,b,t0:performance.now()+350,d:rm?1:1100};}
function bump(){for(const id of ["sc","nw"]){const e=$(id);e.classList.remove("bump");void e.offsetWidth;e.classList.add("bump")}}
$("replay").addEventListener("click",async()=>{
  A.SFX.blip();setState("replay");const tok=++rpTok;const rs=run.all();let acc=0;
  $("sc").textContent="0";$("nw").textContent=money(0);moveCam(0,800);
  const wait=ms=>new Promise(r=>setTimeout(r,rm?Math.min(ms,300):ms));
  for(let i=0;i<rs.length;i++){
    if(tok!==rpTok||state!=="replay")return;const r=rs[i];
    $("rpN").textContent=r.vault?"REPLAY · THE VAULT":`REPLAY · ROUND ${i+1}`;$("rpQ").textContent=r.q.prompt;$("rpA").textContent="";$("rpT").textContent="";
    await wait(700);const txt=r.answer?r.answer[0]:"…";for(const ch of txt){if(tok!==rpTok)return;$("rpA").textContent+=ch;A.SFX.click();await wait(55)}
    await wait(300);if(tok!==rpTok)return;
    if(r.tier<0){$("rpT").textContent="TIME'S UP";$("rpT").style.color="#9fb3a8";A.SFX.sad()}else{const t=TIERS[r.tier];$("rpT").textContent=`${t.n} +${r.pts}`;$("rpT").style.color=t.c;A.SFX[["t_pocket","t_tech","t_allow","t_butler","t_prop","t_oiat"][r.tier]]();acc+=r.pts;moveCam(acc*ALT,900);$("sc").textContent=acc;$("nw").textContent=money(acc);if(r.tier===5)world.burst(innerWidth/2,innerHeight*.3,50,true)}
    await wait(1700);
  }
  if(tok===rpTok&&state==="replay"){setState("results")}
});
$("rpSkip").addEventListener("click",()=>{rpTok++;setState("results");moveCam(curAlt(),600)});

/* ---------- easter egg clicks on the world ---------- */
$("fx").addEventListener("click",e=>{if(performance.now()-dragged<250)return;
  for(const h of world.hits){if(e.clientX>=h.x&&e.clientX<=h.x+h.w&&e.clientY>=h.y&&e.clientY<=h.y+h.h){
    if(h.id==="door"&&!world.doorBusy){world.doorBusy=true;A.SFX.door();const d0=world.doorDefault||0,hold=world.opt.garage==="new"?6500:4200;world.doorTarget=1-d0;setTimeout(()=>{A.SFX.door();world.doorTarget=d0},hold);setTimeout(()=>world.doorBusy=false,hold+1000)}
    if(h.id==="wren"||h.id==="succ"){const L=SAY[h.id];let s;do{s=L[Math.random()*L.length|0]}while(L.length>1&&world.speech&&world.speech.text===s);world.speech={who:h.id,text:s,until:performance.now()+3200};h.id==="succ"?A.SFX.beep():A.SFX.blip()}
    if(h.id==="rain"&&!$("rainBtn").disabled){$("rainBtn").click();world.rainHot=performance.now()+3000}
    if(h.id==="subs"){$("bait").click();world.baitFell=performance.now()+2500}
    if(h.id==="cup"&&world.roachX===null){A.SFX.lift();world.roachX=Math.round(world.lw*world.gxf-(world.camX||0))+(world.opt.garage==="new"?99:77);if(rm)world.cupLift=12}
    if(h.id==="sprinkler"&&!world.sprinklerGone){A.SFX.blip();modal("Let him in?",["NO","NO"],()=>{A.SFX.nope();world.sprinklerGone=true;setTimeout(()=>world.sprinklerGone=false,20000)})}
    return;}}
});
$("fx").addEventListener("mousemove",e=>{world.mouse={x:e.clientX/world.PX,y:e.clientY/world.PX,t:performance.now()};let on=false;world.bbHover=false;for(const h of world.hits){if(h.id==="subs"&&e.clientX>=h.x&&e.clientX<=h.x+h.w&&e.clientY>=h.y&&e.clientY<=h.y+h.h)world.bbHover=true}for(const h of world.hits){if(e.clientX>=h.x&&e.clientX<=h.x+h.w&&e.clientY>=h.y&&e.clientY<=h.y+h.h&&!(h.id==="cup"&&world.roachX!==null))on=true}$("fx").style.cursor=on?"pointer":"default"});
function modal(text,btns,cb){$("mtext").textContent=text;$("mbtns").innerHTML=btns.map((b,i)=>`<button class="notch" data-i="${i}">${esc(b)}</button>`).join("");body.classList.add("modal");
  $("mbtns").onclick=e=>{const b=e.target.closest("button");if(!b)return;body.classList.remove("modal");cb&&cb(+b.dataset.i)}}

/* ---------- menu ---------- */
function toggleMenu(open){
  open=open??!body.classList.contains("menu");
  if(state==="boot"||state==="enter")return;
  body.classList.toggle("menu",open);
  if(state==="prompt"){if(open)pausedAt=performance.now();else{t0+=performance.now()-pausedAt;pausedAt=0;$("ans").focus()}}
}
addEventListener("pointerdown",e=>{if(state==="rise"&&!body.classList.contains("menu"))skipRise()});
addEventListener("keydown",e=>{
  if(state==="boss")return;
  if(e.key==="Escape"){if(body.classList.contains("modal")){body.classList.remove("modal");return}e.preventDefault();toggleMenu();return}
  if(body.classList.contains("menu"))return;
  if((e.key===" "||e.key==="Enter")&&state==="rise"){e.preventDefault();skipRise();return}
  if(e.key==="Enter"&&state==="reveal"){e.preventDefault();if(performance.now()-revealAt>700)$("next").click()}
  if(e.key==="Enter"&&state==="title"&&document.activeElement===document.body){$("start").click()}
});
$("resume").addEventListener("click",()=>toggleMenu(false));
$("restart").addEventListener("click",()=>{toggleMenu(false);rpTok++;A.stopMusic();timerLive=false;title()});
$("vMusic").addEventListener("input",()=>{vol.m=+$("vMusic").value;store.set("vm",vol.m);A.setVolumes(vol.m/100,vol.s/100)});
$("vSfx").addEventListener("input",()=>{vol.s=+$("vSfx").value;store.set("vs",vol.s);A.setVolumes(vol.m/100,vol.s/100)});
$("vSfx").addEventListener("change",()=>A.SFX.blip());
$("rm").addEventListener("change",()=>{rm=$("rm").checked;store.set("rm",rm);world.rmotion=rm;body.classList.toggle("rm",rm)});

/* ---------- frame ---------- */
function frame(now){
  requestAnimationFrame(frame);
  if(now<freezeUntil) return;
  if(camD){const p=Math.min(1,(now-camT0)/camD);world.cam=camF+(camTo-camF)*ease(p)}
  if(state==="prompt"&&timerLive){
    const left=timeLeft(now);const sec=Math.ceil(left);
    $("rn").textContent=sec;$("rc").setAttribute("stroke-dashoffset",176*(1-left/ROUND_SECONDS));$("pg").style.width=(left/ROUND_SECONDS*100)+"%";
    const hot=left<=5;$("ring").classList.toggle("hot",hot);$("pg").classList.toggle("hot",hot);$("rc").setAttribute("stroke",hot?"#ff5a6e":"#3ddc84");
    if(hot&&sec<lastTick&&sec>0&&!pausedAt){A.SFX.tick(sec===1)}lastTick=sec;
    if(left<=0&&!pausedAt){timeout()}
  }
  if(state==="title"){const m=roadMax();if(!titleAlt&&world.camX>m*.7)titleAlt=true;else if(titleAlt&&world.camX<m*.45)titleAlt=false;A.titleMix(titleAlt)}else if(run&&state!=="results"&&state!=="replay"&&state!=="rise"&&state!=="boss")A.setAltitude(Math.min(world.cam,curAlt()));
  if(state==="rise"&&rs) riseTick(now);
  if((state==="rise"||state==="reveal")&&run) zoneTick(now);
  else {world.climb=0;world.climbV=0}
  if(rollS&&(state==="reveal"||state==="rise")){const q=Math.min(1,(now-rollS.t0)/rollS.d),e=1-Math.pow(1-q,3),v=rollS.a+(rollS.b-rollS.a)*e;$("sc").textContent=Math.round(v);$("nw").textContent=money(v);if(q>=1){rollS=null;bump()}}
  else if(state==="rise"&&run&&run.cur)$("sc").textContent=run.score-run.cur.pts;
  world.draw(now,{state});world.partsTick(now,state);world.drawFx(now,{state});
}

if(import.meta.env.VITE_DEBUG&&new URLSearchParams(location.search).has("debug")){const log=[];for(const k of Object.keys(A.SFX)){const f=A.SFX[k];A.SFX[k]=(...a)=>{log.push(k);return f(...a)}}window.__oiat={A,log,setCam:(a,px,gx)=>{camD=0;if(px)world.setZoom(px,gx);world.cam=a},get run(){return run},get state(){return state},world:()=>world};}
boot();
