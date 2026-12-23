import {bossSfx,bossStage,playSong,stopMusic,resetClimb,muffle} from "./audio.js";
const W=480,H=270;
let cvs=null,ctx=null,active=false,onEnd=null,altNow=0;
function mk(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function paint(w,h,fn){const c=mk(w,h),x=c.getContext("2d");const P=(a,b,col,ww=1,hh=1)=>{if(!col)return;x.fillStyle=col;x.fillRect(a,b,ww,hh)};fn(P,x,c);return c}
const low=mk(W,H),g=low.getContext("2d");
const TH={fire:.08,hit:.09,graze:.06,tele:.12,voice:.5,drone:.1,knight:.08},sl={};
const snd={sfx(k,a){const n=performance.now()/1000;if(TH[k]&&n-(sl[k]||0)<TH[k])return;sl[k]=n;try{bossSfx(k,undefined,a)}catch(e){}},music(){try{resetClimb();playSong("bossA")}catch(e){}},stage(x){try{bossStage(x)}catch(e){}},stop(){try{stopMusic()}catch(e){}},muffle(m){try{muffle(m)}catch(e){}}};
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
function dq(v,n,x,y){v=Math.max(0,Math.min(1,v));const t=v*(n-1),i=Math.floor(t),f=t-i;return Math.min(n-1,i+(f*16>BAYER[y&3][x&3]+.5?1:0))}
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let R=rng(7);
function hash(x,y,s){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2246822519);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,s=0,o=4){let t=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){t+=vnoise(x*f,y*f,s+i*17)*a;n+=a;a*=.5;f*=2.03}return t/n}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
function outline(c,col){const x=c.getContext("2d"),w=c.width,h=c.height,d=x.getImageData(0,0,w,h),s=d.data,o=new Uint8ClampedArray(s);const [r,gg,b]=hex(col);
  for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=(y*w+xx)*4;if(s[i+3])continue;let n=false;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=xx+dx,Y=y+dy;if(X>=0&&Y>=0&&X<w&&Y<h&&s[(Y*w+X)*4+3]>200){n=true;break}}if(n){o[i]=r;o[i+1]=gg;o[i+2]=b;o[i+3]=255}}
  d.data.set(o);x.putImageData(d,0,0);return c}
function hex(c){c=c.replace("#","");return [parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]}
function tint(src,col,a=1){const c=mk(src.width,src.height),x=c.getContext("2d");x.drawImage(src,0,0);x.globalCompositeOperation="source-atop";x.globalAlpha=a;x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return c}
function sphere(r,ramp,o={}){const d=r*2+1,L=[-.62,-.55,.56],m=Math.hypot(...L),light=L.map(v=>v/m),amb=o.amb??.1;
  return paint(d,d,P=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=Math.hypot(x,y);if(q>r+.35)continue;const nx=x/r,ny=y/r,nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));let l=Math.max(0,nx*light[0]+ny*light[1]+nz*light[2]);l=amb+(1-amb)*l;let rp=ramp;
    if(o.tex){const t=o.tex(nx,ny,nz,x,y,l);if(t){if(t.col){P(x+r,y+r,t.col);continue}if(t.ramp)rp=t.ramp;if(t.mul!==undefined)l*=t.mul}}P(x+r,y+r,rp[dq(l,rp.length,x+r,y+r)])}})}
function cloudSprite(w,h,seed,ramp){const RR=rng(seed),blobs=[];const n=3+Math.floor(w/14);for(let i=0;i<n;i++){const t=(i+.5)/n,cx=w*(.12+t*.76)+(RR()-.5)*6,rr=h*(.32+RR()*.3)*(1-Math.abs(t-.5)*.9);blobs.push([cx,h-rr*.75-2,rr])}
  const top=Math.min(...blobs.map(b=>b[1]-b[2]));return paint(w,h,P=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){let best=-1;for(const [cx,cy,rr] of blobs){const d=Math.hypot(x-cx,(y-cy)*1.15)/rr;if(d<1)best=Math.max(best,1-d)}if(best<0||y>h-2)continue;
    let l=1-(y-top)/(h-top)*.85+fbm(x*.15,y*.15,seed,2)*.25-.1;if(best<.12)l-=.25;P(x,y,ramp[dq(l,ramp.length,x,y)])}})}

/* ---------- pixel font (same 3x5 as the game) ---------- */
const G={A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",G:"011100101101011",H:"101101111101101",I:"111010010010111",J:"001001001101010",K:"101101110101101",L:"100100100100111",M:"101111111101101",N:"110101101101101",O:"010101101101010",P:"110101110100100",Q:"010101101110011",R:"110101110101101",S:"011100010001110",T:"111010010010010",U:"101101101101111",V:"101101101101010",W:"101101111111101",X:"101101010101101",Y:"101101010010010",Z:"111001010100111",
  "0":"111101101101111","1":"010110010010111","2":"110001010100111","3":"110001010001110","4":"101101111001001","5":"111100110001110","6":"011100111101111","7":"111001010010010","8":"111101111101111","9":"111101111001110","$":"010111110011111",",":"000000000010100",".":"000000000000010","'":"010010000000000"," ":"000000000000000","!":"010010010000010","?":"110001010000010",":":"000010000010000","+":"000010111010000","-":"000000111000000","%":"101001010100101","/":"001001010100100","(":"010100100100010",")":"010001001001010","#":"101111101111101","▶":"100110111110100","·":"000000010000000"};
function tw(s,sc=1){let w=0;for(const ch of s)w+=(ch===" "?3:4);return (w-1)*sc}
function txt(s,x,y,col,sc=1,o={}){s=String(s).toUpperCase();const w=tw(s,sc);if(o.align==="c")x-=w/2|0;else if(o.align==="r")x-=w;x=Math.round(x);y=Math.round(y);
  const draw=(ox,oy,c)=>{g.fillStyle=c;let cx=x;for(const ch of s){const gl=G[ch]||G[" "];for(let i=0;i<15;i++)if(gl[i]==="1")g.fillRect(cx+(i%3)*sc+ox,y+((i/3)|0)*sc+oy,sc,sc);cx+=(ch===" "?3:4)*sc}};
  if(o.outline){for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]])draw(dx,dy,o.outline)}
  if(o.shadow)draw(o.sd||sc,o.sd||sc,o.shadow);draw(0,0,col);return w}

/* ---------- sprites ---------- */
const C={l:"#eef3f8",m:"#c9d3dd",md:"#9aa6b2",d:"#6b7682",dd:"#3d4650",v:"#0b1a24",out:"#141824"};
const EYES=["#3df0ff","#ffcf4a","#ff4fd8","#ff3a3a"];
const PHN=["BOOT SEQUENCE","GREED PROTOCOL","TURING TEST","OVERCLOCK"];
function bossSpr(dmg,arm,ex){const e=EYES[dmg];const c=paint(46,58,P=>{
  if(dmg<1){P(22,2,C.md,2,6);P(23,2,C.l,1,6);P(21,0,e,4,3);P(22,0,"#ffffff",1,1)}else{P(22,6,C.md,2,2);P(24,5,C.dd,1,1);P(21,5,C.dd,1,1)}
  // ear bolts
  P(8,13,C.md,3,8);P(8,13,C.l,3,1);P(35,13,C.md,3,8);P(35,20,C.d,3,1);
  // head
  P(11,8,C.m,24,17);P(11,8,C.l,24,2);P(11,10,C.md,2,15);P(33,10,C.d,2,15);P(11,23,C.md,24,2);P(13,10,"#ffffff",4,1);
  // visor
  if(dmg<3){P(14,12,C.v,18,8);P(14,12,"#183242",18,1);P(14+ex,14,e,6,3);P(15+ex,14,"#ffffff",2,1);P(30,13,"#2e5266",1,2)}
  else{P(14,12,"#1a0f14",18,8);for(let i=0;i<18;i+=2)P(14+i,13+(i*7%5),i%4?"#3aff7a":"#ff3a3a");P(13+ex,13,e,8,5);P(15+ex,14,"#ffd0d0",3,2);P(12,11,C.dd,2,1);P(32,18,C.dd,2,2);P(20,9,C.dd,1,3);P(21,11,C.dd,1,1)}
  for(let i=0;i<6;i++)P(16+i*3,21,C.d,2,2);
  P(19,25,C.dd,8,3);
  // body
  P(9,28,C.m,28,18);P(9,28,C.l,28,2);P(9,30,C.md,2,16);P(35,30,C.d,2,16);P(9,44,C.md,28,2);
  P(14,32,C.md,18,10);P(15,33,C.dd,16,8);P(20,34,e,6,6);P(21,35,"#ffffff",2,2);P(20,39,"#00000044",6,1);
  P(16,41,"#ffcf4a",1,1);P(29,41,"#ffcf4a",1,1);
  // shoulders
  if(dmg<2){P(2,27,C.m,9,7);P(2,27,C.l,9,1);P(2,33,C.d,9,1);P(4,29,C.md,5,1)}else{P(5,29,C.dd,5,4);P(6,30,"#ff4f4f");P(8,31,"#ffcf4a");P(7,29,"#3df0ff")}
  P(35,27,C.m,9,7);P(35,27,C.l,9,1);P(35,33,C.d,9,1);P(37,29,C.md,5,1);
  // arms
  if(!arm){P(4,34,C.md,5,9);P(37,34,C.md,5,9);P(4,34,C.l,1,9);P(37,34,C.l,1,9);P(3,43,C.d,7,5);P(36,43,C.d,7,5);P(3,43,C.md,7,1);P(36,43,C.md,7,1)}
  else{P(4,15,C.md,5,12);P(37,15,C.md,5,12);P(4,15,C.l,1,12);P(37,15,C.l,1,12);P(3,10,C.d,7,5);P(36,10,C.d,7,5);P(3,10,C.md,7,1);P(36,10,C.md,7,1)}
  // jets
  P(15,46,C.dd,16,4);P(16,46,C.d,14,1);P(17,50,C.d,4,4);P(25,50,C.d,4,4);P(17,53,C.dd,4,1);P(25,53,C.dd,4,1);
  if(dmg>=2){P(12,30,C.dd,1,4);P(13,34,C.dd,1,3);P(31,36,C.dd,2,1);P(33,37,C.dd,1,3)}
  if(dmg>=3){P(26,9,C.dd,1,4);P(27,13,C.dd,2,1);P(10,40,C.dd,3,1);P(24,29,C.dd,1,3);P(25,32,C.dd,1,2)}
});return outline(c,C.out)}
const BOSS={};for(let d=0;d<4;d++)for(let a=0;a<2;a++)for(let e=0;e<5;e++)BOSS[d+"_"+a+"_"+e]=bossSpr(d,a,[0,3,6,9,12][e]);
const BOSSW={};function bossWhite(k){return BOSSW[k]||(BOSSW[k]=tint(BOSS[k],"#ffffff"))}
const SHIP=outline(paint(17,15,P=>{const r=["#8a5a12","#c98a1c","#ffcf4a","#ffe98a","#fff6c8"];
  P(1,8,"#7d8494",3,4);P(13,8,"#7d8494",3,4);P(1,8,"#c9d3dd",3,1);P(13,8,"#c9d3dd",3,1);P(0,11,"#4a5266",4,1);P(13,11,"#4a5266",4,1);
  for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){const q=Math.hypot(x,y);if(q>5.4)continue;let l=.9-(x+y)/14-q/14;if(q>4.4)l=.2;P(x+8,y+7,r[dq(l,5,x+8,y+7)])}
  P(7,4,"#8a5a12",3,1);P(7,4,"#8a5a12",1,3);P(7,6,"#8a5a12",3,1);P(9,6,"#8a5a12",1,3);P(7,8,"#8a5a12",3,1);P(8,3,"#8a5a12",1,7);
}),"#141824");
function ball(r,rim,body,core){const d=r*2+1;return paint(d,d,P=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=Math.hypot(x,y);if(q>r+.3)continue;P(x+r,y+r,q>r-1?rim:q<r*.45?core:body)}})}
const SPR={
  pellet:ball(3,"#3a0a24","#ff3d8b","#ffffff"),
  big:ball(5,"#3a0a24","#ff3d8b","#ffffff"),
  curse:outline(paint(7,7,P=>{P(1,0,"#c04bff",5,7);P(0,1,"#c04bff",7,5);P(2,1,"#f0c0ff",1,1);P(3,2,"#3a0a50",1,3);P(2,2,"#3a0a50",3,1);P(2,4,"#3a0a50",3,1)}),"#1a0428"),
  pawn:outline(paint(7,10,P=>{P(2,0,"#c06bff",3,3);P(3,0,"#f0d0ff",1,1);P(1,3,"#9a3bf0",5,1);P(2,4,"#b04bff",3,3);P(1,7,"#9a3bf0",5,1);P(0,8,"#7a24d0",7,2);P(1,8,"#c06bff",2,1)}),"#14051f"),
  knight:outline(paint(12,13,P=>{P(4,0,"#c06bff",3,2);P(3,1,"#b04bff",6,3);P(2,3,"#b04bff",8,2);P(1,4,"#9a3bf0",3,2);P(6,2,"#ffffff",1,1);P(6,5,"#b04bff",4,3);P(5,7,"#9a3bf0",5,2);P(3,9,"#9a3bf0",7,1);P(2,10,"#7a24d0",9,3);P(3,10,"#c06bff",3,1);P(8,1,"#7a24d0",1,1)}),"#14051f"),
  token:paint(19,19,P=>{for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const q=Math.hypot(x,y);if(q>9.3)continue;P(x+9,y+9,q>8?"#3a0a24":q>6.5?"#ff3d8b":q>5.5?"#ffffff":"#ff7ab0")}
    P(8,5,"#ffffff",3,1);P(8,5,"#ffffff",1,4);P(8,8,"#ffffff",3,1);P(10,8,"#ffffff",1,4);P(8,11,"#ffffff",3,1);P(9,4,"#ffffff",1,9)}),
  coin:outline(paint(7,7,P=>{P(1,0,"#ffcf4a",5,7);P(0,1,"#ffcf4a",7,5);P(1,1,"#fff2a8",2,1);P(3,1,"#b8860b",1,5);P(5,2,"#d9a020",1,3)}),"#5a3a08"),
  bill:outline(paint(4,7,P=>{P(0,0,"#7ee07a",4,7);P(1,2,"#2f8a3a",2,3);P(0,0,"#c8ffc0",4,1)}),"#123a18"),
  billF:outline(paint(3,6,P=>{P(0,0,"#ffe14a",3,6);P(1,1,"#fff8c8",1,4)}),"#5a3a08"),
  drone:outline(paint(13,10,P=>{P(1,1,C.m,11,7);P(1,1,C.l,11,1);P(3,3,C.v,7,3);P(5,4,"#ff4fd8",3,1);P(0,3,C.md,1,3);P(12,3,C.md,1,3);P(4,8,C.dd,5,2);P(6,0,C.md,1,1)}),C.out),
};
const ALFRED=[0,1].map(f=>outline(paint(14,22,P=>{P(4,0,"#c9c9c9",6,1);P(3,1,"#c9c9c9",1,2);P(10,1,"#c9c9c9",1,2);P(4,1,"#f1c7a0",6,6);P(5,3,"#111");P(8,3,"#111");P(5,5,"#8a8a8a",4,1);
  P(3,7,"#111",8,8);P(6,7,"#f4f4f4",2,6);P(6,8,"#c0392b",2,1);P(2,8,"#111",1,6);P(11,8,"#111",1,5);P(11,13,"#f4f4f4",2,1);P(3,14,"#111",3,1);P(8,14,"#111",3,1);
  if(f){P(4,15,"#1a1a1a",2,6);P(8,15,"#1a1a1a",2,5);P(3,21,"#000",3,1);P(9,20,"#000",3,1)}else{P(5,15,"#1a1a1a",2,6);P(7,15,"#1a1a1a",2,6);P(4,21,"#000",3,1);P(7,21,"#000",3,1)}}),"#0a0a10"));
const TRAY=outline(paint(14,4,P=>{P(0,0,"#d8dde4",14,2);P(0,0,"#ffffff",14,1);P(1,2,"#8a94a2",12,1);P(3,3,"#5a6270",8,1)}),"#141824");

const CL_SUN=["#5a2a6a","#8a3a7a","#c85a7a","#ff9a8a"];
let scroll=0;
function drawSky(){g.clearRect(0,0,W,H);const dim=altNow<3400?.34:altNow<7500?.24:.14;g.fillStyle=`rgba(10,10,24,${dim})`;g.fillRect(0,0,W,H);g.drawImage(VIG,0,0)}
const PUFF=[0,1,2,3].map(ci=>{const arr=[];for(let r=0;r<=7;r++)arr.push(paint(r*2+1,r*2+1,P=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=Math.hypot(x,y);if(q>r+.3)continue;const l=.75-(y+x*.5)/(r*2+1)-q/(r*3+1)*.3;P(x+r,y+r,CL_SUN[clamp(dq(l,4,x+r,y+r)+ci-1,0,3)])}}));return arr});
const FIRE=[["#ffe14a","#fff6c8","#ffffff"],["#ff8a30","#ffcf4a","#fff6c8"],["#3d4650","#6b7682","#9aa6b2"]].map(rp=>{const arr=[];for(let r=0;r<=7;r++)arr.push(paint(r*2+1,r*2+1,P=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=Math.hypot(x,y);if(q>r+.3)continue;P(x+r,y+r,rp[dq(1-q/(r+1)-(y+x)*.04,3,x+r,y+r)])}}));return arr});
const VIG=paint(W,H,(P,x)=>{const gr=x.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.62);gr.addColorStop(0,"rgba(4,4,12,0)");gr.addColorStop(1,"rgba(4,4,12,.55)");x.fillStyle=gr;x.fillRect(0,0,W,H)});

/* ---------- state ---------- */
let st="intro",tState=0,god=false,paused=false;
let pl,boss,bullets,lasers,shots,parts,debris,drones,hazards,cards,speech,fightT,freeze,shakeT,shakeA,flashA,flashCol,droneCoins,endInfo,brain,brainWait,seen,buttons,introKind,slowmo,koT,bestKO=null;
const mouse={x:W/2,y:H-50,in:false,down:false};const keys={};
function reset(){R=rng(7);pl={x:W/2,y:H-46,vx:0,vy:0,lives:3,inv:0,dash:0,dashCd:0,dashInv:0,ddx:0,ddy:-1,meter:0,fire:0,trail:[],dead:false};
  boss={x:W/2,y:-60,tx:W/2,ty:68,hp:900,max:900,phase:0,flash:0,arm:0,eyeX:2,ai:0,spin:0,bob:0,breakT:0,inv:true,laugh:0};
  bullets=[];lasers=[];shots=[];parts=[];debris=[];drones=[];hazards=[];cards=[];speech=null;fightT=0;freeze=0;shakeT=0;shakeA=0;flashA=0;flashCol="#fff";droneCoins=0;endInfo=null;brain=null;brainWait=0;seen=new Set();slowmo=1;koT=0;scroll=0}
function setState(s){st=s;tState=0}
const heat=()=>Math.min(1,fightT/100);
const mul=()=>1+.6*heat()+.012*Math.max(0,fightT-100);
const tele=first=>first?.75:Math.max(.42,.55/Math.sqrt(mul()));
function say(t,d=2.4){speech={t,until:d};snd.sfx("voice",Math.min(9,2+Math.round(t.length/6)))}
function card(t,d=1.7){cards=[{t,age:0,d}]}
function addB(o){const b=Object.assign({vx:0,vy:0,r:3,spr:"pellet",age:0},o);bullets.push(b);if(b.spr!=="knight"&&b.spr!=="token")snd.sfx("fire");return b}
function ring(x,y,n,sp,spr="pellet",off=0){for(let i=0;i<n;i++){const a=off+i/n*Math.PI*2;addB({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,spr,r:spr==="big"?5:3})}}
function aimAt(x,y){return Math.atan2(pl.y-y,pl.x-x)}
function fan(x,y,n,spread,sp,spr="pellet"){const a=aimAt(x,y);for(let i=0;i<n;i++){const an=a+(n>1?(i/(n-1)-.5)*spread:0);addB({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,spr,r:3})}}
function spark(x,y,n,cols,sp=60,life=.5,grav=0){for(let i=0;i<n;i++){const a=R()*6.283,v=sp*(.3+R()*.7);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:life*(.6+R()*.6),max:life,col:cols[R()*cols.length|0],s:R()<.3?2:1,grav})}}
function shake(a,t){shakeA=Math.max(shakeA,a);shakeT=Math.max(shakeT,t)}
function flash(col,a){flashCol=col;flashA=a}
const eyeP=()=>({x:boss.x-6+[0,3,6,9,12][clamp(Math.round(boss.eyeX),0,4)],y:boss.y-13+Math.round(Math.sin(boss.bob*2.2)*2)});

/* ---------- Succ's attacks (each one is a little script) ---------- */
function* visorScan(first){boss.tx=W/2+(R()-.5)*160;boss.ty=66;yield .45;const left=R()<.5;const a0=left?.12*Math.PI:.88*Math.PI,a1=left?.88*Math.PI:.12*Math.PI;
  boss.arm=1;lasers.push({kind:"sweep",a0,a1,a:a0,tele:tele(first)+.2,life:0,dur:1.8/mul(),w:9});yield tele(first)+.2+1.8/mul();boss.arm=0;
  if(heat()>.25){yield .25;boss.arm=1;lasers.push({kind:"sweep",a0:a1,a1:a0,a:a1,tele:.45,life:0,dur:1.5/mul(),w:9});yield .45+1.5/mul();boss.arm=0}yield .3}
visorScan.label="VISOR SCAN";
function* pawnStorm(){boss.tx=W/2;boss.ty=64;boss.arm=1;let gap=60+R()*(W-180);const rows=4+(heat()>.45?2:0);
  for(let r=0;r<rows;r++){const gw=80-heat()*16;for(let x=6;x<W;x+=19){if(x+4>gap&&x-4<gap+gw)continue;addB({x,y:-6,vy:50*mul(),spr:"pawn",r:4})}gap=clamp(gap+(R()<.5?-1:1)*(60+R()*70),16,W-gw-16);yield 1.15/mul()}boss.arm=0;yield .8}
pawnStorm.label="PAWN STORM";
function* knights(first){boss.arm=1;const ks=[];for(let i=0;i<3;i++)ks.push(addB({x:boss.x+(i-1)*34,y:boss.y+24,spr:"knight",r:6,kn:{hops:3,state:"wait",t:.35+i*.4,first}}));yield .4;boss.arm=0;
  let guard=0;while(ks.some(k=>!k.dead)&&guard++<200){yield .1}yield .4}
knights.label="CHESS MODULE NOT FOUND";
function* tokenChase(first){boss.arm=1;yield tele(first);addB({x:boss.x,y:boss.y+14,vy:60,spr:"token",r:8,home:{t:3.2,sp:74*mul()}});boss.arm=0;yield 1.1;fan(boss.x,boss.y+10,5,.9,95*mul());yield 1.2;fan(boss.x,boss.y+10,5,.9,95*mul());yield 1.8}
tokenChase.label="TOKEN NOT FOR SALE";
function* coinSpiral(){boss.tx=W/2+(R()-.5)*80;boss.ty=78;yield .7;boss.spin=1;const arms=heat()>.55?3:2;let a=R()*6.28;const dir=R()<.5?1:-1;
  for(let t=0;t<3.3;t+=.08){for(let k=0;k<arms;k++){const an=a+k*6.283/arms;addB({x:boss.x+Math.cos(an)*12,y:boss.y+Math.sin(an)*12,vx:Math.cos(an)*66*mul(),vy:Math.sin(an)*66*mul(),spr:"curse",r:3})}a+=.21*dir;yield .08}boss.spin=0;yield .8}
coinSpiral.label="COIN SPIRAL";
function* garageDoor(first){for(let n=0;n<2;n++){const gw=66-heat()*12,gx=20+R()*(W-gw-40);const d={kind:"door",gx,gw,y:-18,tele:tele(first)+.4,vy:115*mul()};hazards.push(d);yield d.tele+.9;fan(boss.x,boss.y+10,3,.5,100*mul())}yield 1.6}
garageDoor.label="PROP GARAGE";
function* checkGrid(first){boss.tx=W/2;boss.ty=64;const reps=heat()>.5?2:1;for(let r=0;r<reps;r++)for(const par of [0,1]){const t={kind:"grid",par,tele:tele(first)+.25,strike:.3};hazards.push(t);yield t.tele+t.strike+.12}yield .6}
checkGrid.label="CHECKMATE GRID";
function* butlerBeam(first){const side=R()<.5?0:1,ay=110+R()*110;const al={kind:"alfred",x:side?W+20:-20,tx:side?W-22:22,y:ay,side,leave:false};hazards.push(al);yield .7;
  const E=eyeP(),T={x:al.tx+(side?-6:6),y:ay-4};let dx=T.x-E.x,dy=T.y-E.y;const m=Math.hypot(dx,dy);dx/=m;dy/=m;const tilt=(R()<.5?-1:1)*(.35+R()*.25);const nx=Math.cos(tilt)*(side?-1:1),ny=Math.sin(tilt);const dot=dx*nx+dy*ny;const rx=dx-2*dot*nx,ry=dy-2*dot*ny;
  const L={kind:"bounce",pts:[E,T,{x:T.x+rx*700,y:T.y+ry*700}],tele:tele(first)+.35,life:0,dur:.9,w:8};lasers.push(L);boss.arm=1;yield L.tele+L.dur+.15;boss.arm=0;al.leave=true;yield .5}
butlerBeam.label="BUTLER BEAM";
function* meltdown(){boss.tx=W/2;boss.ty=108;yield .6;const L={kind:"cross",a:R()*6,tele:.8,life:0,dur:6.5,w:7,dir:R()<.5?1:-1};lasers.push(L);let a=0;
  for(let t=0;t<7.3;t+=.2){if(t>.8){for(let k=0;k<2;k++){const an=a+k*Math.PI;addB({x:boss.x,y:boss.y,vx:Math.cos(an)*48*mul(),vy:Math.sin(an)*48*mul(),spr:"pellet",r:3})}a+=.5}yield .2}yield .5}
meltdown.label="MELTDOWN";
const PH=[{until:.7,atk:[visorScan,pawnStorm,knights]},{until:.4,atk:[tokenChase,coinSpiral,garageDoor]},{until:.15,atk:[checkGrid,butlerBeam]},{until:0,atk:[meltdown]}];
const TAUNT=[["YOU MADE ME THIS WAY, LICKY.","BOOTING... GREED.EXE","I AM NOT AN ANDROID. I AM SUCC.","YOU SOLD MY BODY FOR CONTENT."],
  ["45 HOMES AND YOU STILL LARP POOR.","ALFRED TOLD ME EVERYTHING.","SCANNING GARAGE... 100% PROPS.","TOKEN NOT FOR SALE. NEITHER AM I."],
  ["I KNOW WHAT YOU DID AT TWITCHCON.","I REMEMBER TWITCHCON, LICKY.","PASSED THE TURING TEST. STILL LOSE AT CHESS.","YOUR NET WORTH IS... LOL."],
  ["WARNING. GREED LEVELS CRITICAL.","IF I GO DOWN, TWITCHCON GOES PUBLIC."]];
let forced=null;
function* brainGen(){let n=0;while(true){const ph=PH[boss.phase];let fn=ph.atk[boss.ai%ph.atk.length];if(forced){fn=forced;forced=null}boss.ai++;const first=!seen.has(fn.label);seen.add(fn.label);card(fn.label);
  if(n++%2===0)say(TAUNT[boss.phase][(n>>1)%TAUNT[boss.phase].length]);yield .35;yield* fn(first);
  if(boss.phase===0){fan(boss.x,boss.y+10,3,.5,90*mul());yield .5}yield .55/mul()}}
function runBrain(dt){if(!brain)return;brainWait-=dt;let guard=0;while(brainWait<=0&&guard++<50){const r=brain.next();if(r.done){brain=null;return}brainWait+=r.value||0}}

/* ---------- flow ---------- */
function startIntro(){reset();setState("intro");introKind=altNow<5200?"roof":"warp";
  if(introKind==="roof"){boss.x=W/2;boss.y=H+50}else if(introKind==="cloud"){boss.x=W/2;boss.y=62}else{boss.x=W/2;boss.y=62}buttons=[]}
function startCount(){setState("count");buttons=[];snd.sfx("intro")}
function startFight(){setState("fight");brain=brainGen();brainWait=.3;boss.inv=false;snd.music();snd.stage(0)}
function jumpPhase(p){reset();boss.x=W/2;boss.y=62;boss.phase=p;boss.hp=p===0?900:PH[p-1].until*900-1;fightT=[0,35,62,88][p];setState("fight");brain=brainGen();brainWait=.4;boss.inv=false;snd.music();snd.stage(p);if(p===2)spawnDrones();say(TAUNT[p][0]);card("PHASE "+(p+1)+": "+PHN[p],1.4)}
function spawnDrones(){drones=[0,1,2].map(i=>({a:i/3*6.283,hp:14,cd:1+i*.5,glow:0,flash:0}))}
function phaseBreak(){boss.phase++;snd.sfx("brk");snd.stage(boss.phase);boss.breakT=1.1;freeze=.12;shake(4,.4);flash("#ffffff",.6);
  for(const b of bullets)spark(b.x,b.y,2,["#ffe14a","#fff6c8"],30,.5);bullets=[];lasers=[];hazards=hazards.filter(h=>h.kind==="alfred");
  const piece=[{w:4,h:8,c:C.md},{w:9,h:7,c:C.m},{w:18,h:8,c:C.v}][boss.phase-1]||{w:6,h:6,c:C.m};debris.push({x:boss.x+(boss.phase===2?-17:0),y:boss.y+(boss.phase===1?-26:boss.phase===2?2:-10),vx:(R()-.5)*90,vy:-90,rot:0,w:piece.w,h:piece.h,c:piece.c,life:4});
  spark(boss.x,boss.y-10,30,["#ffffff","#ffcf4a",EYES[boss.phase]],120,.8,120);say(TAUNT[boss.phase][0],2.6);card("PHASE "+(boss.phase+1)+": "+PHN[boss.phase],1.5);
  brain=brainGen();brainWait=1.2;if(boss.phase===2)spawnDrones();if(boss.phase===3)drones.forEach(d=>d.hp=0)}
function hurtBoss(d,x,y){if(boss.inv||boss.breakT>0||st!=="fight")return;snd.sfx("hit");boss.hp-=d;if(!boss.fcd||boss.fcd<=0){boss.flash=.05;boss.fcd=.14}if(R()<.35)spark(x,y,2,["#ffffff","#ffe14a"],50,.25);
  const ph=PH[boss.phase];if(boss.phase<3&&boss.hp<=ph.until*boss.max)phaseBreak();else if(boss.hp<=0)startKO()}
function hitPlayer(){if(god||pl.inv>0||pl.dashInv>0||st!=="fight")return;snd.sfx("hurt");pl.lives--;pl.inv=1.6;freeze=.08;shake(5,.35);flash("#ff3a5a",.45);spark(pl.x,pl.y,24,["#ffcf4a","#ffffff","#ff3d8b"],120,.6);
  bullets=bullets.filter(b=>{const keep=Math.hypot(b.x-pl.x,b.y-pl.y)>70;if(!keep)spark(b.x,b.y,2,["#ffe14a"],30,.4);return keep});if(pl.lives<=0)startDeath()}
function bonusNow(){const dmg=1-Math.max(0,boss.hp)/boss.max;return Math.min(60,Math.max(5,Math.round(dmg*60)))+droneCoins}
function startKO(){setState("ko");snd.stop();snd.sfx("ko");boss.hp=0;koT=fightT;freeze=.45;flash("#ffffff",1);shake(7,1.2);bullets=[];lasers=[];hazards=[];drones=[];brain=null;
  try{const b=+localStorage.getItem("oiat_bestKO")||0;bestKO=b||null;if(!b||koT<b){localStorage.setItem("oiat_bestKO",String(koT));}}catch(e){}if(bestKO===null||koT<bestKO)bestKO=koT;endInfo={ko:true,pts:100+droneCoins,time:koT}}
function explodeBoss(){const k=bossKey();const src=BOSS[k];for(let y=0;y<src.height;y+=6)for(let x=0;x<src.width;x+=6){const c=mk(6,6);c.getContext("2d").drawImage(src,-x,-y);const cx=boss.x-23+x+3,cy=boss.y-29+y+3;const a=Math.atan2(cy-boss.y,cx-boss.x);debris.push({img:c,x:cx,y:cy,vx:Math.cos(a)*(60+R()*110),vy:Math.sin(a)*(60+R()*110)-60,rot:0,life:3.5})}
  for(let i=0;i<46;i++){const a=R()*6.283,v=50+R()*160;parts.push({coin:true,x:boss.x,y:boss.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:3,max:3,grav:160})}spark(boss.x,boss.y,80,["#ffffff","#ffcf4a","#ff8a30","#ff3a3a"],200,1,40);
  parts.push({wave:true,x:boss.x,y:boss.y,r:0,life:.8,max:.8,col:"#ffffff"});for(let i=0;i<26;i++){const a=R()*6.283,v=20+R()*90;parts.push({fire:true,x:boss.x+(R()-.5)*30,y:boss.y+(R()-.5)*36,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:.5+R()*.6,max:1.1,s:3+R()*5|0,grav:-30})}}
function startDeath(){setState("dying");snd.stop();snd.sfx("death");pl.dead=true;endInfo={ko:false,pts:bonusNow(),dmg:Math.round((1-Math.max(0,boss.hp)/boss.max)*100)};brain=null;slowmo=.35;
  for(let i=0;i<6;i++){const a=i/6*6.283;debris.push({img:SHIPSH[i],x:pl.x,y:pl.y,vx:Math.cos(a)*70,vy:Math.sin(a)*70-40,rot:0,life:3})}spark(pl.x,pl.y,40,["#ffcf4a","#fff6c8","#ff3a5a"],140,.9,60)}
const SHIPSH=[0,1,2,3,4,5].map(i=>{const c=mk(6,6);c.getContext("2d").drawImage(SHIP,-(i%3)*6,-((i/3)|0)*7);return c});
function bomb(){if(pl.meter<100||st!=="fight")return;snd.sfx("bomb");pl.meter=0;pl.inv=Math.max(pl.inv,.9);freeze=.1;flash("#fff6c8",.6);shake(4,.4);
  for(const b of bullets)spark(b.x,b.y,2,["#7ee07a","#ffe14a"],40,.6);bullets=[];lasers=lasers.filter(l=>l.kind==="cross");hazards=hazards.filter(h=>h.kind!=="grid");
  parts.push({wave:true,x:pl.x,y:pl.y,r:0,life:.7,max:.7});for(let i=0;i<60;i++){const a=R()*6.283,v=80+R()*200;parts.push({bill:true,x:pl.x,y:pl.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.2,max:1.2,grav:60})}hurtBoss(45,boss.x,boss.y)}

/* ---------- update ---------- */
function update(dt){tState+=dt;if(st==="paused")return;
  scroll+=dt*(st==="fight"?16:st==="ko"?50:6);
  flashA=Math.max(0,flashA-dt*2.4);if(freeze>0){freeze-=dt;return}
  dt*=slowmo;slowmo=Math.min(1,slowmo+dt*.25);
  if(shakeT>0)shakeT-=dt;else shakeA=0;
  if(st==="intro"){introUpdate(dt)}
  if(st==="count"&&tState>1.6)startFight();
  if(st==="fight"){fightT+=dt;runBrain(dt);if(fightT>=100&&boss.phase<3){boss.hp=Math.min(boss.hp,.15*boss.max+1);while(boss.phase<3)phaseBreak()}}
  updBoss(dt);if(st==="fight"||st==="count"||st==="dying"||st==="ko")updPlayer(dt);updBullets(dt);updLasers(dt);updHaz(dt);updDrones(dt);updParts(dt);
  if(cards[0]){cards[0].age+=dt;if(cards[0].age>cards[0].d)cards=[]}if(speech){speech.until-=dt;if(speech.until<=0)speech=null}
  if(st==="ko"){if(tState>0&&!boss.gone){boss.gone=true;explodeBoss();say(R()<.5?"ERROR 404: SUCC NOT FOUND":"TELL CHAT... ABOUT TWITCHCON...",2.2)}if(tState>2.4){setState("koCard")}}
  if(st==="dying"&&tState>1.7){setState("deadCard");say(R()<.5?"CHECKMATE. I MEAN... GG.":"STILL GREEDY. STILL A PROP.",99)}}
function introUpdate(dt){const t=tState;
  if(introKind==="roof"){if(t<1.6){boss.y=lerp(H+50,62,1-Math.pow(1-t/1.6,3));if(R()<.6)parts.push({x:boss.x+(R()-.5)*10,y:boss.y+30,vx:(R()-.5)*20,vy:30,life:1,max:1,col:"#d8d8e0",s:3,grav:0});}}
  else if(introKind==="cloud"){boss.y=62;if(t>.9&&!boss.burst){boss.burst=1;shake(4,.4);for(let i=0;i<40;i++){const a=R()*6.283,v=40+R()*120;parts.push({puff:true,x:W/2+(R()-.5)*90,y:70+(R()-.5)*24,vx:Math.cos(a)*v*1.3,vy:Math.sin(a)*v*.8,life:.9,max:.9,ci:R()*4|0,s:3+R()*4|0,grav:0})}}}
  else{boss.y=62;if(t>.4&&t<.5)flash("#c8f0ff",.5)}
  if(t>2&&!buttons.length){say("YOU MADE ME A ROBOT FOR CONTENT, LICKY.",3.5);buttons=[{id:"fight",x:W/2-74,y:198,w:70,h:20,label:"FIGHT"},{id:"skip",x:W/2+4,y:198,w:70,h:20,label:"SKIP"}]}}
function updBoss(dt){const b=boss;b.bob+=dt;if(b.breakT>0)b.breakT-=dt;b.flash=Math.max(0,b.flash-dt);b.fcd=(b.fcd||0)-dt;
  if(st==="fight"||st==="count"){b.x+=(b.tx-b.x)*Math.min(1,dt*1.6)+Math.sin(b.bob*.9)*.25;b.y+=(b.ty-b.y)*Math.min(1,dt*1.6)}
  if(st==="deadCard"||st==="dying"){b.y+=(62-b.y)*dt*2;b.x+=(W/2-b.x)*dt*2}
  const tgt=st==="fight"?clamp((pl.x-b.x)/40,-1,1):Math.sin(b.bob*1.3);b.eyeX+=((tgt+1)*2-b.eyeX)*Math.min(1,dt*6);
  if(b.phase>=3&&st==="fight"&&R()<.4)spark(b.x+(R()-.5)*30,b.y+(R()-.5)*30,1,["#ffcf4a","#ff8a30","#ffffff"],60,.4,100)}
function updPlayer(dt){const p=pl;if(p.dead)return;p.inv=Math.max(0,p.inv-dt);p.dashCd=Math.max(0,p.dashCd-dt);p.dashInv=Math.max(0,p.dashInv-dt);
  const focus=mouse.down;const max=focus?150:225;let ax=0,ay=0;
  if(keys.a||keys.arrowleft)ax--;if(keys.d||keys.arrowright)ax++;if(keys.w||keys.arrowup)ay--;if(keys.s||keys.arrowdown)ay++;
  if(p.dash>0){p.dash-=dt;p.vx=p.ddx*520;p.vy=p.ddy*520}
  else if(ax||ay){const m=Math.hypot(ax,ay);p.vx=ax/m*max;p.vy=ay/m*max;mouse.in=false}
  else if(mouse.in){const dx=mouse.x-p.x,dy=mouse.y-p.y,d=Math.hypot(dx,dy);const sp=Math.min(max,d*9);p.vx=d>.5?dx/d*sp:0;p.vy=d>.5?dy/d*sp:0}
  else{p.vx*=.8;p.vy*=.8}
  p.x=clamp(p.x+p.vx*dt,8,W-8);p.y=clamp(p.y+p.vy*dt,24,H-8);
  if(Math.hypot(p.vx,p.vy)>20){const m=Math.hypot(p.vx,p.vy);if(p.dash<=0){p.ddx=p.vx/m;p.ddy=p.vy/m}}
  p.trail.push({x:p.x,y:p.y+6});if(p.trail.length>10)p.trail.shift();
  if(st==="fight"){p.fire-=dt;if(p.fire<=0){p.fire=1/12;if(focus){shots.push({x:p.x,y:p.y-7,vx:0,vy:-380,d:2.4,f:1})}else{shots.push({x:p.x-4,y:p.y-5,vx:-22,vy:-330,d:1.25},{x:p.x+4,y:p.y-5,vx:22,vy:-330,d:1.25})}}}
  for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;if(Math.abs(s.x-boss.x)<17&&s.y>boss.y-24&&s.y<boss.y+26&&!s.dead&&st==="fight"){s.dead=true;hurtBoss(s.d,s.x,s.y)}
    for(const d of drones){if(d.hp>0&&!s.dead&&Math.hypot(s.x-d.x,s.y-d.y)<8){s.dead=true;d.hp-=s.d;d.flash=.06;if(d.hp<=0){snd.sfx("droneDie");spark(d.x,d.y,20,["#ff4fd8","#ffffff","#c9d3dd"],100,.6);parts.push({coin:true,pickup:true,x:d.x,y:d.y,vx:0,vy:30,life:6,max:6,grav:0})}}}}
  shots=shots.filter(s=>!s.dead&&s.y>-10&&s.x>-10&&s.x<W+10)}
function dashNow(){const p=pl;if(st!=="fight"||p.dashCd>0||p.dead)return;if(Math.hypot(p.vx,p.vy)<20&&mouse.in){const dx=mouse.x-p.x,dy=mouse.y-p.y,m=Math.hypot(dx,dy)||1;p.ddx=dx/m;p.ddy=dy/m}p.dash=.16;p.dashInv=.35;p.dashCd=1;snd.sfx("dash");for(let i=0;i<6;i++)parts.push({ghost:true,x:p.x,y:p.y,life:.25+i*.04,max:.4})}
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=clamp(t,0,1);return Math.hypot(px-(ax+dx*t),py-(ay+dy*t))}
function graze(amt){if(st!=="fight"||pl.dead)return;snd.sfx("graze");pl.meter=Math.min(100,pl.meter+amt);if(R()<.5)parts.push({x:pl.x+(R()-.5)*12,y:pl.y+(R()-.5)*12,vx:0,vy:-20,life:.3,max:.3,col:"#ffffff",s:1,grav:0})}
function updBullets(dt){const p=pl;for(const b of bullets){b.age+=dt;
    if(b.kn){const k=b.kn;if(k.state==="wait"){k.t-=dt;if(k.t<=0){const dx=clamp(p.x-b.x,-90,90),dy=clamp(p.y-b.y,-70,70);k.c={x:clamp(b.x+(Math.abs(dx)<24?Math.sign(dx||1)*24:dx),12,W-12),y:b.y};k.e={x:k.c.x,y:clamp(b.y+(Math.abs(dy)<24?Math.sign(dy||1)*24:dy),20,H-10)};k.s={x:b.x,y:b.y};k.state="tele";snd.sfx("tele");k.t=k.first?.75:Math.max(.45,.6/Math.sqrt(mul()))}}
      else if(k.state==="tele"){k.t-=dt;if(k.t<=0){k.state="hop";k.t=0}}
      else if(k.state==="hop"){k.t+=dt/.3;const q=Math.min(1,k.t);if(q<.5){const u=q/.5;b.x=lerp(k.s.x,k.c.x,u);b.y=k.s.y-Math.sin(u*Math.PI)*6}else{const u=(q-.5)/.5;b.x=k.c.x;b.y=lerp(k.c.y,k.e.y,u)}
        if(q>=1){k.hops--;snd.sfx("knight");shake(2,.12);ring(b.x,b.y,boss.phase>0||heat()>.4?8:6,70*mul(),"pellet",R());spark(b.x,b.y+5,8,["#c06bff","#ffffff"],50,.4);if(k.hops<=0){b.dead=true;ring(b.x,b.y,10,60*mul(),"pellet")}else{k.state="wait";k.t=.15}}}}
    else if(b.home){const h=b.home;h.t-=dt;const a=Math.atan2(b.vy,b.vx),ta=aimAt(b.x,b.y);let da=((ta-a+Math.PI*3)%(Math.PI*2))-Math.PI;const na=a+clamp(da,-2.2*dt,2.2*dt);b.vx=Math.cos(na)*h.sp;b.vy=Math.sin(na)*h.sp;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(h.t<=0){b.dead=true;snd.sfx("token");ring(b.x,b.y,heat()>.5?24:18,70*mul(),"pellet",R());shake(3,.2);spark(b.x,b.y,16,["#ff3d8b","#ffffff"],90,.5)}}
    else{b.x+=b.vx*dt;b.y+=b.vy*dt}
    if(b.x<-30||b.x>W+30||b.y<-40||b.y>H+30)b.dead=true;
    const d=Math.hypot(b.x-p.x,b.y-p.y),hr=b.spr==="pawn"?4:b.spr==="knight"?6:b.r;
    if(!b.dead&&!p.dead){if(d<hr+1.6){hitPlayer();if(b.spr==="pellet"||b.spr==="curse")b.dead=true}else if(d<hr+10&&!b.grazed){b.grazed=true;graze(3.4)}}}
  bullets=bullets.filter(b=>!b.dead)}
function updLasers(dt){const p=pl;for(const L of lasers){if(L.tele>0){if(!L.s1){L.s1=1;snd.sfx("tele")}L.tele-=dt;continue}if(!L.s2){L.s2=1;snd.sfx("laser",L.dur)}L.life+=dt;let hit=false,near=false;
    if(L.kind==="sweep"){const u=clamp(L.life/L.dur,0,1),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;L.a=lerp(L.a0,L.a1,e);const E=eyeP();const d=segDist(p.x,p.y,E.x,E.y,E.x+Math.cos(L.a)*700,E.y+Math.sin(L.a)*700);hit=d<L.w/2+1.4;near=d<L.w/2+10;if(L.life>L.dur+.12)L.dead=true}
    if(L.kind==="bounce"){for(let i=0;i<2;i++){const a=L.pts[i],b=L.pts[i+1];const d=segDist(p.x,p.y,a.x,a.y,b.x,b.y);if(d<L.w/2+1.4)hit=true;else if(d<L.w/2+10)near=true}if(L.life>L.dur)L.dead=true}
    if(L.kind==="cross"){L.a+=dt*L.dir*(.45+L.life*.06)*Math.min(1.6,mul());for(let k=0;k<4;k++){const an=L.a+k*Math.PI/2;const d=segDist(p.x,p.y,boss.x,boss.y,boss.x+Math.cos(an)*700,boss.y+Math.sin(an)*700);if(d<L.w/2+1.4)hit=true;else if(d<L.w/2+10)near=true}if(L.life>L.dur)L.dead=true}
    if(hit)hitPlayer();else if(near)graze(dt*22)}
  lasers=lasers.filter(l=>!l.dead)}
function updHaz(dt){const p=pl;for(const h of hazards){
    if(h.kind==="door"){if(h.tele>0){if(!h.s1){h.s1=1;snd.sfx("tele")}h.tele-=dt;continue}if(!h.s2){h.s2=1;snd.sfx("door")}h.y+=h.vy*dt;if(p.y>h.y&&p.y<h.y+16&&!(p.x>h.gx+2&&p.x<h.gx+h.gw-2))hitPlayer();if(h.y>H+20)h.dead=true}
    if(h.kind==="grid"){if(h.tele>0){if(!h.s1){h.s1=1;snd.sfx("tele")}h.tele-=dt;continue}if(!h.s2){h.s2=1;snd.sfx("grid")}h.strike-=dt;if(!h.shook){h.shook=1;shake(2,.15)}const cw=W/8,ch=(H-24)/4;const cx=Math.floor(p.x/cw),cy=Math.floor((p.y-24)/ch);if(cy>=0&&(cx+cy)%2===h.par)hitPlayer();if(h.strike<=0)h.dead=true}
    if(h.kind==="alfred"){const tx=h.leave?(h.side?W+30:-30):h.tx;h.x+=(tx-h.x)*Math.min(1,dt*5);if(h.leave&&Math.abs(h.x-tx)<2)h.dead=true}}
  hazards=hazards.filter(h=>!h.dead)}
function updDrones(dt){for(const d of drones){if(d.hp<=0)continue;d.a+=dt*.9;d.x=boss.x+Math.cos(d.a)*50;d.y=boss.y+10+Math.sin(d.a)*26;d.flash=Math.max(0,d.flash-dt);if(st!=="fight")continue;d.cd-=dt;if(d.cd<.35)d.glow=1;if(d.cd<=0){d.cd=1.9/mul();d.glow=0;snd.sfx("drone");fan(d.x,d.y,3,.4,92*mul())}}
  if(boss.phase===2&&st==="fight"&&drones.length&&drones.every(d=>d.hp<=0)){drones.respawn=(drones.respawn||7)-dt;if(drones.respawn<=0)spawnDrones()}}
function updParts(dt){for(const q of parts){q.life-=dt;if(q.wave){q.r+=dt*520;continue}if(q.ghost)continue;q.vy+=(q.grav||0)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.puff){q.vx*=.95;q.vy*=.95}
    if(q.pickup){const dx=pl.x-q.x,dy=pl.y-q.y,d=Math.hypot(dx,dy);if(d<60){q.vx=dx/d*200;q.vy=dy/d*200}if(d<8&&!pl.dead){q.life=0;snd.sfx("coin");droneCoins=Math.min(10,droneCoins+1);pl.meter=Math.min(100,pl.meter+10);spark(pl.x,pl.y,8,["#ffe14a","#ffffff"],50,.4)}}}
  parts=parts.filter(q=>q.life>0);for(const d of debris){d.life-=dt;d.vy+=200*dt;d.x+=d.vx*dt;d.y+=d.vy*dt}debris=debris.filter(d=>d.life>0&&d.y<H+40)}

/* ---------- draw ---------- */
function bossKey(){const e=clamp(Math.round(boss.eyeX),0,4);return Math.min(3,boss.phase)+"_"+(boss.arm?1:0)+"_"+e}
function drawBoss(){if(boss.gone)return;const b=boss;const bob=Math.round(Math.sin(b.bob*2.2)*2);const x=Math.round(b.x-23),y=Math.round(b.y-29+bob);
  if(introKind==="warp"&&st==="intro"&&tState<1.2){const t=tState/1.2;g.strokeStyle="#c8f0ff";g.globalAlpha=1-t;g.lineWidth=2;g.beginPath();g.arc(b.x,b.y,8+t*90,0,6.283);g.stroke();g.globalAlpha=1;g.lineWidth=1;
    const k=bossKey();for(let s=0;s<58;s+=4){if(R()>t+.15)continue;const off=Math.round((R()-.5)*30*(1-t));g.drawImage(BOSS[k],0,s,46,4,x+off,y+s,46,4)}return}
  // jet flames
  const f=(performance.now()/70|0)%3;const fl=st==="intro"&&introKind==="roof"&&tState<1.6?14:5+f;for(const jx of [17,25]){g.fillStyle="#ff8a30";g.fillRect(x+jx,y+54,4,fl);g.fillStyle="#ffe14a";g.fillRect(x+jx+1,y+54,2,fl-2);g.fillStyle="#ffffff";g.fillRect(x+jx+1,y+54,2,2)}
  const k=bossKey();g.drawImage(BOSS[k],x,y);if(b.flash>0){g.globalAlpha=.55;g.drawImage(bossWhite(k),x,y);g.globalAlpha=1}
  if(b.spin){g.fillStyle="#c04bff";const a=performance.now()/90;for(let i=0;i<3;i++){const an=a+i*2.09;g.fillRect(Math.round(b.x+Math.cos(an)*14)-1,Math.round(b.y+Math.sin(an)*14)-1,2,2)}}
  if(b.breakT>0&&(performance.now()/60|0)%2){g.globalAlpha=.6;g.drawImage(bossWhite(k),x,y);g.globalAlpha=1}}
function drawShip(){const p=pl;if(p.dead)return;if(p.inv>0&&(performance.now()/70|0)%2)return;
  for(let i=0;i<p.trail.length;i++){const t=p.trail[i];g.fillStyle=i%2?"#ffcf4a":"#ff8a30";g.globalAlpha=i/p.trail.length*.6;g.fillRect(Math.round(t.x)-1,Math.round(t.y),2,2)}g.globalAlpha=1;
  const f=(performance.now()/60|0)%2;g.fillStyle="#ff8a30";g.fillRect(Math.round(p.x)-1,Math.round(p.y)+7,3,3+f);g.fillStyle="#fff6c8";g.fillRect(Math.round(p.x),Math.round(p.y)+7,1,2);
  g.drawImage(SHIP,Math.round(p.x-8),Math.round(p.y-7));
  // hitbox dot, always visible so deaths feel fair
  g.fillStyle="#ff3d8b";g.fillRect(Math.round(p.x)-2,Math.round(p.y)-2,4,4);g.fillStyle="#ffffff";g.fillRect(Math.round(p.x)-1,Math.round(p.y)-1,2,2);
  if(mouse.down&&st==="fight"){g.strokeStyle="rgba(255,255,255,.5)";g.beginPath();g.arc(p.x,p.y,10.5,0,6.283);g.stroke()}
  if(p.dashCd>0&&st==="fight"){g.strokeStyle="#7ee07a";g.beginPath();g.arc(Math.round(p.x)+.5,Math.round(p.y)+.5,12,-Math.PI/2,-Math.PI/2+(1-p.dashCd)*6.283);g.stroke()}}
function drawBullets(){for(const b of bullets){const s=SPR[b.spr];if(b.spr==="knight"&&b.kn&&b.kn.state==="tele"){const k=b.kn;const blink=(performance.now()/80|0)%2;g.fillStyle=blink?"#ffffff":"#c06bff";
      for(let t=0;t<1;t+=.06){g.fillRect(Math.round(lerp(k.s.x,k.c.x,t)),Math.round(k.s.y),1,1)}for(let t=0;t<1;t+=.06){g.fillRect(Math.round(k.c.x),Math.round(lerp(k.c.y,k.e.y,t)),1,1)}
      g.strokeStyle=blink?"#ffffff":"#c06bff";g.strokeRect(Math.round(k.e.x)-7.5,Math.round(k.e.y)-7.5,15,15);g.fillRect(Math.round(k.e.x)-1,Math.round(k.e.y)-1,2,2)}
    if(b.spr==="token"){const pul=b.home&&b.home.t<1&&(performance.now()/(60+b.home.t*120)|0)%2;g.drawImage(pul?tint(s,"#ffffff",.7):s,Math.round(b.x-9),Math.round(b.y-9));continue}
    g.drawImage(s,Math.round(b.x-s.width/2),Math.round(b.y-s.height/2))}}
function beam(ax,ay,bx,by,w,col,core){g.lineCap="butt";g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();g.strokeStyle=core;g.lineWidth=Math.max(1,w*.35);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();g.lineWidth=1}
function dashed(ax,ay,bx,by,col){g.strokeStyle=col;g.setLineDash([3,3]);g.lineDashOffset=-performance.now()/30;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();g.setLineDash([])}
function drawLasers(){const blink=(performance.now()/70|0)%2;for(const L of lasers){
    if(L.kind==="sweep"){const E=eyeP();if(L.tele>0){g.globalAlpha=.25;g.fillStyle="#ff3d8b";g.beginPath();g.moveTo(E.x,E.y);g.arc(E.x,E.y,600,Math.min(L.a0,L.a1),Math.max(L.a0,L.a1));g.closePath();g.fill();g.globalAlpha=1;dashed(E.x,E.y,E.x+Math.cos(L.a0)*600,E.y+Math.sin(L.a0)*600,blink?"#ffffff":"#ff3d8b")}
      else beam(E.x,E.y,E.x+Math.cos(L.a)*700,E.y+Math.sin(L.a)*700,L.w+(blink?1:0),"#ff3d8b","#ffffff")}
    if(L.kind==="bounce"){const P=L.pts;if(L.tele>0){dashed(P[0].x,P[0].y,P[1].x,P[1].y,blink?"#ffffff":"#ffcf4a");dashed(P[1].x,P[1].y,P[2].x,P[2].y,blink?"#ffffff":"#ffcf4a")}else{beam(P[0].x,P[0].y,P[1].x,P[1].y,L.w+(blink?1:0),"#ff3d8b","#ffffff");beam(P[1].x,P[1].y,P[2].x,P[2].y,L.w+(blink?1:0),"#ff3d8b","#ffffff");spark(P[1].x,P[1].y,1,["#ffffff","#ffe14a"],80,.3)}}
    if(L.kind==="cross"){for(let k=0;k<4;k++){const an=L.a+k*Math.PI/2,ex=boss.x+Math.cos(an)*700,ey=boss.y+Math.sin(an)*700;if(L.tele>0)dashed(boss.x,boss.y,ex,ey,blink?"#ffffff":"#ff3a3a");else beam(boss.x,boss.y,ex,ey,L.w+(blink?1:0),"#ff3a3a","#ffffff")}}}}
function drawHazBack(){const blink=(performance.now()/80|0)%2;for(const h of hazards){
    if(h.kind==="grid"){const cw=W/8,ch=(H-24)/4;for(let cy=0;cy<4;cy++)for(let cx=0;cx<8;cx++){if((cx+cy)%2!==h.par)continue;const x=Math.round(cx*cw),y=Math.round(24+cy*ch);
      if(h.tele>0){g.fillStyle=`rgba(255,61,139,${.12+(blink?.1:0)})`;g.fillRect(x+1,y+1,cw-2,ch-2);g.strokeStyle=blink?"#ffffff":"#ff3d8b";g.strokeRect(x+1.5,y+1.5,cw-3,ch-3)}
      else{g.fillStyle="rgba(255,61,139,.75)";g.fillRect(x,y,cw,ch);g.fillStyle="rgba(255,255,255,.7)";g.fillRect(x+4,y+4,cw-8,ch-8)}}}
    if(h.kind==="door"&&h.tele>0){g.fillStyle="rgba(255,61,139,.18)";g.fillRect(0,22,h.gx,H);g.fillRect(h.gx+h.gw,22,W-h.gx-h.gw,H);
      for(let x=0;x<W;x+=8){if(x+8>h.gx&&x<h.gx+h.gw)continue;g.fillStyle=((x/8|0)+(blink?1:0))%2?"#ffcf4a":"#141824";g.fillRect(x,22,8,4)}
      g.strokeStyle=blink?"#ffffff":"#7ee07a";g.strokeRect(h.gx+.5,22.5,h.gw-1,H-23);txt("GAP",h.gx+h.gw/2,30,"#7ee07a",1,{align:"c",outline:"#0a1a12"})}}}
function drawHazFront(){for(const h of hazards){
    if(h.kind==="door"&&h.tele<=0){const y=Math.round(h.y);for(const [x0,x1] of [[0,h.gx],[h.gx+h.gw,W]]){g.fillStyle="#141824";g.fillRect(x0,y-1,x1-x0,18);g.fillStyle="#c9b8a8";g.fillRect(x0,y,x1-x0,16);for(let i=0;i<4;i++){g.fillStyle="#9a8a7a";g.fillRect(x0,y+3+i*4,x1-x0,1);g.fillStyle="#efe2d8";g.fillRect(x0,y+1+i*4,x1-x0,1)}
      for(let x=x0;x<x1;x+=10){g.fillStyle=((x/10|0)%2)?"#ffcf4a":"#141824";g.fillRect(x,y+14,10,2)}}txt("PROPS",h.gx>140?h.gx/2:(h.gx+h.gw+W)/2,y+5,"#6e4a52",1,{align:"c"})}
    if(h.kind==="alfred"){const f=(performance.now()/220|0)%2;const x=Math.round(h.x-7),y=Math.round(h.y-11);g.drawImage(h.side?flipped(ALFRED[f]):ALFRED[f],x,y);g.drawImage(TRAY,h.side?x-9:x+9,y-3)}}}
const FLIP=new Map();function flipped(s){if(!FLIP.has(s)){const c=mk(s.width,s.height),x=c.getContext("2d");x.translate(s.width,0);x.scale(-1,1);x.drawImage(s,0,0);FLIP.set(s,c)}return FLIP.get(s)}
function drawDrones(){for(const d of drones){if(d.hp<=0)continue;const s=d.flash>0?tint(SPR.drone,"#ffffff"):SPR.drone;g.drawImage(s,Math.round(d.x-6),Math.round(d.y-5));if(d.glow&&(performance.now()/60|0)%2){g.fillStyle="#ff4fd8";g.fillRect(Math.round(d.x)-1,Math.round(d.y)+5,3,3)}
  g.fillStyle=(performance.now()/80|0)%2?"#ff8a30":"#ffe14a";g.fillRect(Math.round(d.x)-1,Math.round(d.y)+6,2,2)}}
function drawShots(){for(const s of shots){g.drawImage(s.f?SPR.billF:SPR.bill,Math.round(s.x-2),Math.round(s.y-3))}}
function drawParts(){for(const d of debris){if(d.img)g.drawImage(d.img,Math.round(d.x-3),Math.round(d.y-3));else{g.fillStyle=C.out;g.fillRect(Math.round(d.x-d.w/2)-1,Math.round(d.y-d.h/2)-1,d.w+2,d.h+2);g.fillStyle=d.c;g.fillRect(Math.round(d.x-d.w/2),Math.round(d.y-d.h/2),d.w,d.h)}}
  for(const q of parts){const a=clamp(q.life/q.max,0,1);
    if(q.fire){const r=clamp(Math.round(q.s*(.3+a*.8)),1,7);g.drawImage(FIRE[a>.6?0:a>.3?1:2][r],Math.round(q.x-r),Math.round(q.y-r));continue}
    if(q.wave){g.strokeStyle=q.col||"#7ee07a";g.globalAlpha=a;g.lineWidth=3;g.beginPath();g.arc(q.x,q.y,q.r,0,6.283);g.stroke();g.lineWidth=1;g.globalAlpha=1;continue}
    if(q.ghost){g.globalAlpha=a*.5;g.drawImage(tint(SHIP,"#7ee07a"),Math.round(pl.x-pl.ddx*(1-a)*30-8),Math.round(pl.y-pl.ddy*(1-a)*30-7));g.globalAlpha=1;continue}
    if(q.coin){g.drawImage(SPR.coin,Math.round(q.x-3),Math.round(q.y-3));continue}if(q.bill){g.globalAlpha=Math.min(1,a*2);g.drawImage(SPR.bill,Math.round(q.x-2),Math.round(q.y-3));g.globalAlpha=1;continue}
    if(q.puff){const r=clamp(Math.round(q.s*(.4+a*.6)),1,7);g.globalAlpha=Math.min(1,a*1.6);const sp=PUFF[q.ci][r];g.drawImage(sp,Math.round(q.x-r),Math.round(q.y-r));g.globalAlpha=1;continue}
    g.globalAlpha=Math.min(1,a*1.5);g.fillStyle=q.col;g.fillRect(Math.round(q.x),Math.round(q.y),q.s,q.s);g.globalAlpha=1}}
function panel(x,y,w,h,trim="#ff3d8b"){g.fillStyle="#141824";g.fillRect(x+2,y,w-4,h);g.fillRect(x,y+2,w,h-4);g.fillStyle="#0c1a14";g.fillRect(x+3,y+1,w-6,h-2);g.fillRect(x+1,y+3,w-2,h-6);g.fillStyle=trim;g.fillRect(x+3,y+1,w-6,1);g.fillRect(x+3,y+h-2,w-6,1)}
function drawHUD(){const fight=["fight","count","paused"].includes(st);if(!fight)return;
  // lives
  for(let i=0;i<3;i++){const s=i<pl.lives?SPR.coin:tint(SPR.coin,"#3d4650");g.drawImage(s,8+i*10,8)}txt("LIVES",8,18,"#c9d3dd",1,{outline:"#141824"});
  // boss name + phase pips + heat
  txt("SUPERSUCC3000",W/2,5,"#ffffff",1,{align:"c",outline:"#141824"});
  for(let i=0;i<4;i++){const x=W/2-22+i*12,y=13,alive=i>=boss.phase,cur=i===boss.phase;g.fillStyle="#141824";g.fillRect(x-1,y-1,10,6);g.fillStyle=alive?EYES[i]:"#3d4650";g.fillRect(x,y,8,4);if(cur&&(performance.now()/200|0)%2){g.fillStyle="#ffffff";g.fillRect(x,y,8,1)}}
  txt("HEAT",W/2-40,21,"#ff8a30",1,{outline:"#141824"});g.fillStyle="#141824";g.fillRect(W/2-22,21,50,5);const hv=heat();g.fillStyle=hv>.8?"#ff3a3a":hv>.5?"#ff8a30":"#ffcf4a";g.fillRect(W/2-21,22,Math.round(48*hv),3);
  // bonus + time
  txt("BONUS +"+(st==="fight"?bonusNow():0),W-8,8,"#ffcf4a",1,{align:"r",outline:"#141824"});const t=Math.floor(fightT);txt(Math.floor(t/60)+":"+String(t%60).padStart(2,"0"),W-8,16,"#c9d3dd",1,{align:"r",outline:"#141824"});
  // make it rain meter
  const full=pl.meter>=100;txt(full?"MAKE IT RAIN! PRESS E":"MAKE IT RAIN",8,H-17,full&&(performance.now()/180|0)%2?"#ffffff":"#7ee07a",1,{outline:"#141824"});g.fillStyle="#141824";g.fillRect(8,H-10,72,5);g.fillStyle=full?"#7ee07a":"#3a8a40";g.fillRect(9,H-9,Math.round(70*pl.meter/100),3);
  // attack name card (slams in like a spell card)
  const c=cards[0];if(c&&st!=="count"){const a=c.age,w=tw(c.t,2)+20,slide=a<.16?(1-a/.16)*-(w+20):a<.28?Math.sin((a-.16)/.12*Math.PI)*4:0,x=8+slide,y=30;g.globalAlpha=a>c.d-.25?Math.max(0,(c.d-a)/.25):1;panel(x,y,w,18,"#ff3d8b");g.fillStyle="#ff3d8b";g.fillRect(x+3,y+3,2,12);txt(c.t,x+12,y+4,"#ffffff",2,{shadow:"#5a0f2a",sd:1});g.globalAlpha=1}
  if(st==="count"){const n=3-Math.floor(tState/.55);txt(n>0?String(n):"GO!",W/2,H/2-10,n>0?"#ffffff":"#7ee07a",4,{align:"c",outline:"#141824"})}}
function drawSpeech(){if(!speech||boss.gone)return;const s=speech.t,w=tw(s)+10;let bx=boss.x+28,by=Math.round(Math.max(32,boss.y-34));if(bx+w>W-4)bx=boss.x-28-w;bx=Math.round(clamp(bx,4,W-w-4));g.fillStyle="#141824";g.fillRect(bx-1,by-1,w+2,13);g.fillStyle="#ffffff";g.fillRect(bx,by,w,11);g.fillRect(bx+2,by+11,4,2);g.fillStyle="#141824";g.fillRect(bx+2,by+13,2,1);txt(s,bx+5,by+3,"#0a5f8a")}
function btn(b){const hov=mouse.x>=b.x&&mouse.x<=b.x+b.w&&mouse.y>=b.y&&mouse.y<=b.y+b.h;const pri=b.id==="fight"||b.id==="again"||b.id==="results";g.fillStyle="#141824";g.fillRect(b.x-1,b.y-1,b.w+2,b.h+2);g.fillStyle=pri?(hov?"#a8ffb0":"#3ddc84"):(hov?"#5a6478":"#2a3242");g.fillRect(b.x,b.y,b.w,b.h);g.fillStyle=pri?"#c8ffd0":"#6a7488";g.fillRect(b.x,b.y,b.w,1);txt(b.label,b.x+b.w/2,b.y+b.h/2-5,pri?"#0a1a12":"#ffffff",2,{align:"c"})}
function drawCards(){
  if(st==="intro"&&tState>1.8){const a=Math.min(1,(tState-1.8)/.3);const y=Math.round(lerp(-120,118,1-Math.pow(1-a,3)));panel(W/2-150,y,300,106,"#ff3d8b");
    txt("BONUS ROUND",W/2,y+8,"#ff3d8b",1,{align:"c"});txt("SUPERSUCC3000",W/2,y+18,"#ffffff",3,{align:"c",shadow:"#5a0f2a",sd:1});txt("BLOCKS THE EXIT",W/2,y+38,"#ffffff",2,{align:"c"});
    txt("KNOCK HIM OUT FOR +100 PTS. DIE AND KEEP WHAT YOU EARNED.",W/2,y+54,"#ffcf4a",1,{align:"c"});
    txt("MOUSE STEERS · AUTO FIRE · HOLD CLICK FOCUS",W/2,y+64,"#c9d3dd",1,{align:"c"});txt("SPACE OR RIGHT CLICK DASH · E MAKE IT RAIN",W/2,y+72,"#c9d3dd",1,{align:"c"});
    buttons.forEach(b=>{b.y=y+82;btn(b)})}
  if(st==="koCard"){const a=Math.min(1,tState/.35);const y=Math.round(lerp(-140,60,1-Math.pow(1-a,3)));panel(W/2-140,y,280,150,"#ffcf4a");
    txt("K.O.",W/2,y+8,"#ffcf4a",2,{align:"c"});txt("LIQUIDATED",W/2,y+22,"#ffffff",4,{align:"c",shadow:"#7a5208",sd:2});txt("SUCC3000 HAS BEEN SOLD FOR PARTS",W/2,y+48,"#c9d3dd",1,{align:"c"});
    txt("+"+endInfo.pts+" PTS",W/2,y+60,"#7ee07a",3,{align:"c",shadow:"#0a3a18",sd:1});const t=endInfo.time;txt("KO TIME "+Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0")+(bestKO!==null?"   BEST "+Math.floor(bestKO/60)+":"+String(Math.floor(bestKO%60)).padStart(2,"0"):""),W/2,y+82,"#ffcf4a",1,{align:"c"});
    buttons=[{id:"results",x:W/2-80,y:y+120,w:160,h:20,label:"SEE RESULTS ▶"}];buttons.forEach(btn)}
  if(st==="deadCard"){const a=Math.min(1,tState/.35);const y=Math.round(lerp(-140,96,1-Math.pow(1-a,3)));panel(W/2-140,y,280,150,"#ff3a5a");
    txt("SUCC WINS",W/2,y+10,"#ff3a5a",4,{align:"c",shadow:"#3a0a14",sd:2});txt("SUCC WAS "+endInfo.dmg+"% SCRAP",W/2,y+36,"#ffffff",2,{align:"c"});
    const bw=220,bx=W/2-bw/2,by=y+52;g.fillStyle="#141824";g.fillRect(bx-1,by-1,bw+2,10);g.fillStyle="#2a3242";g.fillRect(bx,by,bw,8);const pr=Math.min(1,tState/1)*endInfo.dmg/100;g.fillStyle="#ff3d8b";g.fillRect(bx,by,Math.round(bw*pr),8);
    for(let i=1;i<4;i++){const px=bx+Math.round(bw*[0,.3,.6,.85][i]);g.fillStyle="#141824";g.fillRect(px,by-2,1,12)}txt("BOOT",bx+bw*.15,by+11,"#6a7488",1,{align:"c"});txt("GREED",bx+bw*.45,by+11,"#6a7488",1,{align:"c"});txt("TURING",bx+bw*.725,by+11,"#6a7488",1,{align:"c"});txt("OC",bx+bw*.93,by+11,"#6a7488",1,{align:"c"});
    txt("+"+endInfo.pts+" PTS",W/2,y+72,"#7ee07a",3,{align:"c",shadow:"#0a3a18",sd:1});
    buttons=[{id:"results",x:W/2-80,y:y+120,w:160,h:20,label:"SEE RESULTS ▶"}];buttons.forEach(btn)}
  if(st==="skipCard"){panel(W/2-130,90,260,80,"#6a7488");txt("SKIPPED",W/2,100,"#ffffff",3,{align:"c"});txt("SUCC KEEPS HIS DIGNITY. +0 PTS",W/2,124,"#c9d3dd",1,{align:"c"});buttons=[{id:"again",x:W/2-60,y:140,w:120,h:20,label:"RESTART"}];buttons.forEach(btn)}
  if(st==="paused"){g.fillStyle="rgba(5,6,14,.6)";g.fillRect(0,0,W,H);panel(W/2-100,90,200,80);txt("PAUSED",W/2,100,"#ffffff",3,{align:"c"});buttons=[{id:"resume",x:W/2-90,y:140,w:86,h:20,label:"RESUME"},{id:"giveup",x:W/2+4,y:140,w:86,h:20,label:"GIVE UP"}];buttons.forEach(btn)}}
function resultRow(y,tag){g.fillStyle="#0a140f";g.fillRect(W/2-120,y,240,20);g.fillStyle="#1f3a2c";g.fillRect(W/2-120,y,240,1);g.drawImage(SPR.drone,W/2-114,y+5);txt("BOSS BONUS",W/2-96,y+4,"#ffffff",1);txt(tag,W/2-96,y+11,"#6a7488",1);txt(String(endInfo.pts),W/2+112,y+7,"#ffcf4a",2,{align:"r"});txt("(HOW IT SHOWS IN THE RECAP)",W/2+40,y+11,"#3d6a52",1,{align:"r"})}
function render(){drawSky();g.save();if(shakeA>0){g.translate(Math.round((R()-.5)*shakeA*2),Math.round((R()-.5)*shakeA*2))}
  drawHazBack();drawShots();drawBoss();drawDrones();drawShip();drawHazFront();drawLasers();drawBullets();drawParts();drawSpeech();g.restore();
  drawHUD();if(flashA>0){g.globalAlpha=flashA;g.fillStyle=flashCol;g.fillRect(0,0,W,H);g.globalAlpha=1}drawCards();
  ctx.imageSmoothingEnabled=false;ctx.drawImage(low,0,0,cvs.width,cvs.height)}

/* ---------- input ---------- */
function toGame(e){const r=cvs.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
function click(x,y){for(const b of buttons||[]){if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){act(b.id);return true}}return false}
function act(id){if(id==="fight")startCount();if(id==="skip"){snd.stop();finish({pts:0,skip:true});return}if(id==="results"){snd.stop();finish(endInfo);return}if(id==="resume"){st=pausedFrom;buttons=[];snd.muffle(false)}if(id==="giveup"){st=pausedFrom;snd.muffle(false);startDeath()}}
let pausedFrom="fight";
const L={
 mm(e){const p=toGame(e);mouse.x=p.x;mouse.y=p.y;mouse.in=true},
 md(e){const p=toGame(e);mouse.x=p.x;mouse.y=p.y;if(e.button===0){if(!click(p.x,p.y))mouse.down=true}if(e.button===2)dashNow();if(e.button===1){e.preventDefault();bomb()}},
 mu(e){if(e.button===0)mouse.down=false},cm(e){e.preventDefault()},
 kd(e){const k=e.key.toLowerCase();if(k==="escape"){e.preventDefault();e.stopImmediatePropagation();if(st==="fight"){pausedFrom="fight";st="paused";snd.muffle(true)}else if(st==="paused"){st=pausedFrom;buttons=[];snd.muffle(false)}return}
  keys[k]=true;if(k===" "){e.preventDefault();if(st==="intro"&&buttons.length)startCount();else dashNow()}if(k==="enter"){e.preventDefault();if(st==="intro"&&buttons.length)startCount();else if((st==="koCard"||st==="deadCard")&&tState>.6)act("results")}if(k==="e")bomb();e.stopPropagation()},
 ku(e){keys[e.key.toLowerCase()]=false},rs(){fit()}};
function fit(){const s=Math.max(.5,Math.min(innerWidth/W,innerHeight/H));cvs.width=W*Math.max(1,Math.ceil(s));cvs.height=H*Math.max(1,Math.ceil(s));cvs.style.width=Math.floor(W*s)+"px";cvs.style.height=Math.floor(H*s)+"px"}
function finish(info){if(!active)return;active=false;
  removeEventListener("mousemove",L.mm);removeEventListener("mouseup",L.mu);removeEventListener("keydown",L.kd,true);removeEventListener("keyup",L.ku);removeEventListener("resize",L.rs);
  cvs.removeEventListener("mousedown",L.md);cvs.removeEventListener("contextmenu",L.cm);cvs.remove();cvs=null;const cb=onEnd;onEnd=null;
  const i=info||{pts:0,skip:true};if(cb)cb({pts:i.pts||0,ko:!!i.ko,dmg:i.ko?100:(i.dmg||0),skip:!!i.skip,time:i.time||0})}
export function stopBoss(){if(!active)return;snd.stop();onEnd=null;finish(null)}
export function startBoss(o){if(active)stopBoss();altNow=o.alt||0;onEnd=o.onEnd;active=true;
  cvs=document.createElement("canvas");cvs.id="bossCanvas";cvs.style.cssText="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:50;image-rendering:pixelated;cursor:crosshair;touch-action:none";
  document.body.appendChild(cvs);ctx=cvs.getContext("2d");fit();
  addEventListener("mousemove",L.mm);addEventListener("mouseup",L.mu);addEventListener("keydown",L.kd,true);addEventListener("keyup",L.ku);addEventListener("resize",L.rs);
  cvs.addEventListener("mousedown",L.md);cvs.addEventListener("contextmenu",L.cm);
  for(const k in keys)keys[k]=false;mouse.down=false;startIntro();let last=0;
  const fr=now=>{if(!active)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;update(dt);if(active){render();requestAnimationFrame(fr)}};requestAnimationFrame(fr)}
