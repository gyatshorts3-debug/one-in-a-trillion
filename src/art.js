import {drawSpaceBg} from "./spacebg.js";
import {streetRow,garageShell,GARAGE,drawSetup,spotSprites,drawSpot,billboard,moneyCloud,backdrop} from "./street.js";
import {SKY_STOPS,makeSkySprites,makeLandmarks,drawSky,roofRow,biasPOI,resetPOI} from "./sky.js";
import {makeMansion,drawMansion} from "./mansion.js";
import {pmap} from "./pix.js";
export function spr(w,h,fn){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");fn((a,b,col,ww=1,hh=1)=>{x.fillStyle=col;x.fillRect(a,b,ww,hh)},x);return c}

function coin(gl){return spr(13,13,P=>{
  for(let y=0;y<13;y++)for(let x=0;x<13;x++){const d=Math.hypot(x-6,y-6);if(d>6.3)continue;P(x,y,d>5.3?"#9a6410":(x+y<8?"#fff2a6":(x+y>15?"#e0a92a":"#ffcf4a")))}
  ["111","1..","111","..1","111"].forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch==="1")P(5+i,4+j,"#a8700f")}));P(6,3,"#a8700f");P(6,9,"#a8700f");
  if(gl){P(1,4,"#141414",5,1);P(7,4,"#141414",5,1);P(1,5,"#141414");P(5,5,"#141414");P(7,5,"#141414");P(11,5,"#141414");P(1,6,"#141414",5,1);P(7,6,"#141414",5,1);P(6,4,"#141414");P(2,5,"#dff7ff",3,1);P(8,5,"#dff7ff",3,1)}})}
function billP(P,ox,oy){P(ox,oy,"#1d6b41",18,10);P(ox+1,oy+1,"#2fb36c",16,8);P(ox+2,oy+2,"#7fe0a8",14,6);P(ox+3,oy+3,"#2fb36c",12,4);P(ox+7,oy+3,"#d9ffe7",4,4);P(ox+8,oy+4,"#1d6b41",2,2)}

function person(P,o){ // o: {skin,hair,top,pants,shoe,frame}
  const {skin="#f1c7a0",hair="#4a2c18",top="#c94f7c",pants="#2c3e66",shoe="#1a1a1a",f=0}=o;
  P(3,0,hair,6,2);P(2,1,hair,1,3);P(3,2,skin,6,5);P(9,1,hair,1,2);P(4,4,"#111");P(7,4,"#111");P(5,6,"#c0705a",2,1);
  P(2,7,top,8,6);P(1,8,top,1,4);P(10,8,top,1,4);P(1,12,skin);P(10,12,skin);
  P(3,13,pants,6,4);if(f){P(3,17,shoe,2,1);P(7,17,shoe,2,1)}else{P(2,17,shoe,3,1);P(7,17,shoe,3,1)}
}

export function makeSprites(){
  const S={
    pc:coin(false),tc:coin(true),
    al:spr(18,10,P=>billP(P,0,0)),
    bm:spr(18,18,P=>{billP(P,0,8);P(4,0,"#1b1b22",10,6);P(5,1,"#2c2c38",8,3);P(4,4,"#c0392b",10,1);P(2,6,"#111118",14,2)}),
    pg:spr(18,11,P=>{P(4,0,"#a8661a",10,1);P(3,1,"#ffe27a",12,3);P(4,1,"#fff4b8",5,1);P(1,4,"#a8661a",16,1);P(0,5,"#e8a33a",18,5);P(1,5,"#f6c25a",16,1);P(0,10,"#7a4a12",18,1);P(7,6,"#b8761f",4,3)}),
    ot:spr(17,14,P=>{const sp=[1,8,15];for(let x=1;x<16;x++){const dd=Math.min(...sp.map(s=>Math.abs(x-s)));const tp=2+Math.round(dd*1.5);for(let y=tp;y<12;y++)P(x,y,y===tp?"#a8700f":(y>8?"#e8b030":"#ffcf4a"))}sp.forEach(s=>{P(s,0,"#fff3b0");P(s,1,"#ffcf4a")});P(1,12,"#a8700f",15,1);P(2,9,"#a8700f",13,1);P(4,10,"#ff4d6d");P(8,10,"#5ab4ff");P(12,10,"#ff4d6d");P(3,4,"#fff6c8",1,3)}),
    miss:spr(13,13,P=>{for(let y=0;y<13;y++)for(let x=0;x<13;x++){const d=Math.hypot(x-6,y-6);if(d>6.3)continue;P(x,y,d>5.3?"#3b3b3b":(x+y<8?"#8d8d8d":"#5f5f5f"))}P(4,5,"#222");P(8,5,"#222");P(4,9,"#222",5,1);P(3,10,"#222");P(9,10,"#222")}),
    vault:spr(22,22,P=>{for(let y=0;y<22;y++)for(let x=0;x<22;x++){const d=Math.hypot(x-10.5,y-10.5);if(d>10.8)continue;P(x,y,d>9.6?"#3d4650":d>8.4?"#9aa6b2":(x+y<16?"#c9d3dd":"#7f8b97"))}
      for(let k=0;k<8;k++){const a=k*Math.PI/4;P(Math.round(10.5+Math.cos(a)*5),Math.round(10.5+Math.sin(a)*5),"#3d4650",2,2)}P(9,9,"#ffcf4a",4,4);P(10,10,"#7a5c14",2,2)}),
    roach:spr(14,9,P=>{P(0,1,"#2a170a");P(1,2,"#2a170a");P(0,7,"#2a170a");P(1,6,"#2a170a");P(2,3,"#3a200d",2,3);P(4,2,"#5b3418",8,5);P(5,1,"#5b3418",6,1);P(5,7,"#5b3418",6,1);P(12,3,"#5b3418",1,3);P(6,2,"#8a5530",4,1);P(8,3,"#3a200d",1,4);[5,8,11].forEach(x=>{P(x,0,"#2a170a");P(x,8,"#2a170a")})}),
    cup:spr(6,7,P=>{P(0,0,"#d94a4a",6,1);P(0,1,"#e86a6a",6,5);P(1,1,"#f39a9a",1,5);P(0,6,"#a83232",6,1)}),
    desk:spr(16,8,P=>{P(0,0,"#8a5a32",16,2);P(0,0,"#a8743f",16,1);P(1,2,"#6b4424",2,6);P(13,2,"#6b4424",2,6);P(3,3,"#5b3418",10,1)}),
    hat:pmap([".............ddd...........","..........hrrrrrdd.........","........hrrrrrrrrrd........",".......hrrrrrrrrrrrd.......","......hrrrrrrrrrrrrrd......",".....hrrrrrrrrrrr.rrrd.....","....hrrrrrrrrrrrd..rrrd....","....hrrrrrrrrrrrd...rrrd...","...hrrrrrrrrrrrrd....rrd...","...hrrrrrrrrrrrrd....rrrd..","..hrrrrrrrrrrrrrd.....rrd..",".wwwwwwwwwwwwwwwww....rrd..","wwwwwwwwwwwwwwwwwww...rrd..","wsssswwwsssswwwssww..owww..","....................owwwww.","....................wwwwws.",".....................ssss.."],{r:"#d32f2f",h:"#e85050",d:"#a12020",w:"#f4f4f4",s:"#cfd8e2",o:"#fbfbfb"}),
    tag:spr(46,16,P=>{P(1,2,"#fff6c8",44,13);P(0,3,"#fff6c8",1,11);P(45,3,"#fff6c8",1,11);P(1,2,"#c99a2a",44,1);P(1,14,"#c99a2a",44,1)}),
  };
  const hoodieGirl=(f,blink)=>spr(16,24,P=>{
    const H="#141418",HL="#34344a",SK="#f8d8c4",SD="#e8b8a0",HO="#1d1d24",HS="#0c0c10",HH="#30303c",PA="#3a3a48";
    // big messy wolf cut: tufts on top, choppy fringe, shaggy sides flicking out past the jaw
    P(4,0,H);P(6,0,H,2,1);P(9,0,H);P(11,0,H);
    P(3,1,H,10,1);P(2,2,H,12,1);P(1,3,H,14,2);P(5,2,HL,2,1);P(9,3,HL,3,1);P(3,4,HL,2,1);
    P(1,5,H,14,1);P(4,5,HL);P(10,5,HL);
    P(1,6,H,3,6);P(12,6,H,3,6);P(0,7,H,1,2);P(15,7,H,1,2);P(0,10,H,1,1);P(15,10,H,1,1);
    P(2,12,H,2,1);P(12,12,H,2,1);P(1,12,H);P(14,12,H);P(2,9,HL,1,2);P(13,9,HL,1,2);
    // face
    P(4,6,SK,8,6);P(4,6,H);P(6,6,H,2,1);P(9,6,H);P(11,6,H);P(5,7,H);
    if(blink){P(5,8,"#2a2a33",2,1);P(9,8,"#2a2a33",2,1)}
    else{P(5,7,"#111",2,1);P(9,7,"#111",2,1);P(5,8,"#2f8fe0",2,2);P(9,8,"#2f8fe0",2,2);P(5,8,"#c4ecff");P(9,8,"#c4ecff");P(6,9,"#1c5fa8");P(10,9,"#1c5fa8")}
    P(4,10,"#f39aa6",2,1);P(10,10,"#f39aa6",2,1);P(6,10,"#a8684a");P(9,10,"#a8684a");P(4,11,"#a8684a");P(11,11,"#a8684a");P(7,10,SD,2,1);
    P(7,11,"#d0707a",2,1);
    // black hoodie, hood bunched at the neck, white drawstrings
    P(7,12,SK,2,1);
    P(4,12,HH,3,1);P(9,12,HH,3,1);P(2,13,HO,12,7);P(3,13,HH,10,1);P(6,13,HS,4,1);
    P(6,14,"#ffffff",1,4);P(9,14,"#ffffff",1,4);P(6,18,"#d8d8d8");P(9,18,"#d8d8d8");
    P(4,17,HS,8,1);
    P(1,14,HO,1,6);P(14,14,HO,1,6);P(1,14,HH,1,1);P(14,14,HH,1,1);P(1,20,SK);P(14,20,SK);
    P(2,20,HS,12,1);
    // pants + shoes
    P(4,21,PA,8,2);P(7,21,"#2a2a36",2,2);
    if(f){P(4,23,"#101014",3,1);P(9,23,"#101014",3,1)}else{P(3,23,"#101014",3,1);P(10,23,"#101014",3,1)}
  });
  S.robin=[0,1].map(f=>hoodieGirl(f,false));
  S.robinBlink=hoodieGirl(0,true);
  const robot=(f,eye)=>spr(14,20,P=>{
    P(6,0,"#9aa6b2",2,2);P(7,0,eye);P(2,2,"#c9d3dd",10,7);P(2,2,"#e6edf3",10,1);P(1,3,"#8c97a2",1,5);P(12,3,"#8c97a2",1,5);
    P(3,4,"#0b1a24",8,3);P(3+f*2,5,eye,3,1);P(5,8,"#6b7682",4,1);
    P(2,9,"#9aa6b2",10,6);P(3,10,"#c9d3dd",8,4);P(6,11,eye,2,2);P(0,10,"#8c97a2",2,5);P(12,10,"#8c97a2",2,5);
    P(3,15,"#6b7682",3,4);P(8,15,"#6b7682",3,4);P(2,19,"#3d4650",4,1);P(8,19,"#3d4650",4,1)});
  S.succ=[0,1,2,3].map(f=>robot([0,1,2,1][f],"#3df0ff"));
  S.succRed=robot(1,"#ff3d6e");
  S.alfred=[0,1].map(f=>spr(14,22,P=>{
    P(4,0,"#c9c9c9",6,1);P(3,1,"#c9c9c9",1,2);P(10,1,"#c9c9c9",1,2);P(4,1,"#f1c7a0",6,6);P(5,3,"#111");P(8,3,"#111");P(5,5,"#8a8a8a",4,1);
    P(3,7,"#111",8,8);P(6,7,"#f4f4f4",2,6);P(6,8,"#c0392b",2,1);P(2,8,"#111",1,6);P(11,8,"#111",1,5);P(11,13,"#f4f4f4",2,1);
    P(12,11,"#ffcf4a",2,2);P(3,14,"#111",3,1);P(8,14,"#111",3,1);
    if(f){P(4,15,"#1a1a1a",2,6);P(8,15,"#1a1a1a",2,5);P(3,21,"#000",3,1);P(9,20,"#000",3,1)}else{P(5,15,"#1a1a1a",2,6);P(7,15,"#1a1a1a",2,6);P(4,21,"#000",3,1);P(7,21,"#000",3,1)}}));
  S.sprink=spr(6,6,P=>{P(1,0,"#0a0a10",4,3);P(0,3,"#0a0a10",6,3);P(1,1,"#ff2a3a");P(4,1,"#ff2a3a")});
  S.url={};for(const k of ["pc","tc","al","bm","pg","ot","miss","vault","roach"]) S.url[k]=S[k].toDataURL();
  S.url.succ=S.succ[1].toDataURL();
  return S;
}

export const TIERS=[
  {k:"pc",n:"POCKET CHANGE",p:10,c:"#c9d3da",e:"🪙",f:["The answer everyone blurts out.","Chat said that one in their sleep.","Even Succ knew that one."]},
  {k:"tc",n:"TECHNICALLY CORRECT",p:15,c:"#5ee0d0",e:"🤓",f:["Real, but nobody could know that.","Technically correct, the best kind of correct.","It's on the list. Barely."]},
  {k:"al",n:"ALLOWANCE",p:30,c:"#3ddc84",e:"💵",f:["Solid. Alfred approves.","Weekly allowance secured.","Respectable. Not prop garage respectable."]},
  {k:"bm",n:"BUTLER MONEY",p:60,c:"#8fc3ff",e:"🎩",f:["Genuinely uncommon. Nice pull.","Alfred raises one eyebrow.","That one takes a real viewer."]},
  {k:"pg",n:"PROP GARAGE MONEY",p:85,c:"#ffa94d",e:"🟨",f:["Deep lore. Few climb this high.","The garage door opens. It's still a prop.","Chat is typing 'how'."]},
  {k:"ot",n:"ONE IN A TRILLION",p:100,c:"#ffd84a",e:"👑",f:["Nobody remembers that one. You did.","Greedy_T just got greedier.","Clip it. Clip it right now."]}];

const FONT={L:["1..","1..","1..","1..","111"],I:["111",".1.",".1.",".1.","111"],V:["1.1","1.1","1.1","1.1",".1."],E:["111","1..","11.","1..","111"],P:["111","1.1","111","1..","1.."],R:["11.","1.1","11.","1.1","1.1"],O:["111","1.1","1.1","1.1","111"],C:["111","1..","1..","1..","111"],K:["1.1","1.1","11.","1.1","1.1"],Y:["1.1","1.1",".1.",".1.",".1."]};

export class World{
  constructor(sky,fx,S){
    this.sky=sky;this.g=sky.getContext("2d");this.fx=fx;this.o=fx.getContext("2d");this.S=S;
    {const q=new URLSearchParams(location.search);this.opt={homes:q.get("homes")??"a",garage:q.get("garage")??"new",tree:q.get("tree")??"sprinkler",bg:q.get("bg")??"city"};if(this.opt.garage==="new"){this.doorDefault=0;this.doorLift=0}}
    this.PX=3;this.gxf=.27;this.SC=7.6;this.AN=0.62;this.cam=0;this.parts=[];this.burstParts=[];this.snow=[];this.rate=.22;
    this.hits=[];this.cupLift=0;this.roachX=null;this.sprinklerGone=false;this.alfred=null;this.rmotion=false;this.december=new Date().getMonth()===11;
    this.tierLines=null;this.riseSprite=null;this.speed=0;
    const rnd=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(42);
    this.clouds=[];this.K=makeSkySprites(S);this.L=makeLandmarks();this.M=makeMansion();this.camX=0;this.camXTo=0;
    this.homes=[];for(let i=0;i<45;i++)this.homes.push({a:1850+i*34,x:i%2?.06+rnd()*.2:.66+rnd()*.2,v:(rnd()*3)|0});
    this.stars=[];for(let i=0;i<170;i++)this.stars.push({x:rnd(),y:rnd(),t:rnd()*6});
    this.CAPS=[[.15,"── the garage roof (it's a prop)","l"],[.6,"the sprinkler man can't reach you now ──","r"],[1.2,"── chat is still asking for a phone","l"],[2,"Alfred parks the helicopter here ──","r"],[3,"── THE BUTLER ZONE","l"],[4.5,"homes 1 through 12 ──","r"],[6,"── the token is still not for sale","l"],[8,"THE CLOUD MANSIONS ──","r"],[11,"── 45 homes, none of them shared","l"],[14,"Greedy_T: officially recognized ──","r"],[18,"── THE STRATOSPHERE OF GREED","l"],[23,"still larping poor up here ──","r"],[28,"── SPACE. still not sharing.","l"],[33.6,"one in a trillion. a perfect climb ends here ──","r"]];
    this.size();
  }
  size(){const W=innerWidth,H=innerHeight;this.W=W;this.H=H;this.lw=Math.ceil(W/this.PX);this.lh=Math.ceil(H/this.PX);this.sky.width=this.lw;this.sky.height=this.lh;const d=devicePixelRatio||1;this.fx.width=W*d;this.fx.height=H*d;this.o.setTransform(d,0,0,d,0,0)}
  biasPOI(t,c){biasPOI(this,t,c)}
  resetPOI(){resetPOI(this)}
  setZoom(px,gxf){ if(px===this.PX&&gxf===this.gxf) return; this.PX=px;this.gxf=gxf;this.parts=[];this.snow=[];this.size(); }
  ys(a,p=1){return this.H*this.AN-(a-this.cam)*this.SC*p}
  R(x,y,w,h,c){const g=this.g;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  word(w,x,y,c){[...w].forEach((ch,k)=>FONT[ch].forEach((r,j)=>[...r].forEach((b,i)=>{if(b==="1")this.R(x+k*4+i,y+j,1,1,c)})))}
  cloud(x,y,w,c,s){this.R(x,y,w,5,c);this.R(x+w*.15,y-3,w*.5,3,c);this.R(x+w*.45,y-6,w*.3,3,c);this.R(x+2,y+5,w-4,1,s)}
  home(x,y,v){const R=this.R.bind(this);const cs=this.K.cloud[0][1];this.g.drawImage(cs,Math.round(x+17-cs.width/2),Math.round(y-cs.height+8));const wall=["#f2e6c9","#e9d8ff","#d6f0ff"][v],roof=["#3b4a7a","#7a3b5a","#2f6b55"][v];R(x,y-14,34,14,wall);for(let i=0;i<5;i++)R(x-1+i*2,y-15-i,36-i*4,1,roof);R(x+15,y-22,4,3,roof);for(let i=0;i<4;i++){R(x+3+i*8,y-11,3,3,"#ffd84a");R(x+3+i*8,y-6,3,3,"#ffd84a")}R(x+14,y-5,6,5,"#5b3418");R(x,y-1,34,1,"#a89a7a")}
  skyc(a){const STOPS=SKY_STOPS;a=Math.round(a/25)*25;let i=0;while(i<STOPS.length-2&&a>STOPS[i+1][0])i++;const[a0,c0]=STOPS[i],[a1,c1]=STOPS[i+1];const t=Math.max(0,Math.min(1,(a-a0)/(a1-a0)));return`rgb(${c0.map((v,j)=>Math.round(v+(c1[j]-v)*t)).join(",")})`}
  draw(now,st){
    const {g,S,lw,lh,PX}=this;const R=this.R.bind(this);this.hits=[];
    for(let r=0;r<lh;r+=2){const d=(this.H*this.AN-r*PX)/this.SC,a=this.cam+(this.cam>300?d*6:d);if(a<-150)break;R(0,r,lw,2,this.skyc(a))}
    drawSpaceBg(this,now);
    const sy=this.ys(560,.45)/PX;if(sy>-40&&sy<lh+40){const cx=lw*.8;for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++){const d=Math.hypot(x,y);if(d<=12)R(cx+x,sy+y,1,1,d>10.5?"#e7a52c":(x+y<-6?"#fff3b8":"#ffd25a"))}}
    for(const c of this.clouds){const y=this.ys(c.a,c.p)/PX;if(y<-12||y>lh+8)continue;g.globalAlpha=.95;this.cloud(c.x*lw-c.w/2,y,c.w,"#ffffff","#cfdcef")}g.globalAlpha=1;
    // buy rayman price tag drifting through the clouds
    {const ty=this.ys(1450,.9)/PX;if(ty>-20&&ty<lh+20){const pl=this.K.plane,tx=((now/60)%(lw+200))-160,bob=Math.round(Math.sin(now/500)*1.5),px=Math.round(tx+46+28),py=Math.round(ty-6+bob);for(let i=0;i<26;i++){const rx=Math.round(tx+46+i),rr=Math.round(ty+2+(py+pl.height*.55-ty-2)*(i/26)+Math.sin(i/26*Math.PI)*2);R(rx,rr,1,1,"#5b4a3a")}g.drawImage(S.tag,Math.round(tx),Math.round(ty));g.drawImage(pl,px,py);this.tagPos={x:(tx+23)*PX,y:(ty+8)*PX}}else this.tagPos=null}
    for(const m of this.homes){const y=this.ys(m.a,.92)/PX;if(y<-30||y>lh+10)continue;this.home(m.x*lw,y,m.v)}
    drawSky(this,now);
    const gy=this.ys(0)/PX;this.groundY=gy;
    this.camX+=(this.camXTo-this.camX)*.14;if(Math.abs(this.camXTo-this.camX)<.3)this.camX=this.camXTo;const cx=Math.round(this.camX);
    {const bgk=this.opt.bg,ry=gy;if(bgk!=="old"&&this.opt.homes&&ry-90<lh&&ry>-10){if(!this.bgImg||this.bgLw!==lw){this.bgImg=backdrop(lw,bgk);this.bgLw=lw}g.drawImage(this.bgImg,Math.round(-60-cx*.3),Math.round(ry-this.bgImg.height))}}
    if(this.titleProps)this.props(gy,cx,now,lw);
    {const ry=gy;if(ry-50<lh&&ry>-10){const v=this.opt.homes;if(v){const bgk=this.opt.bg;if(!this.street||this.streetLw!==lw){this.street=streetRow(lw,v,bgk!=="old");this.streetLw=lw}g.drawImage(this.street,Math.round(-40-cx*.55),Math.round(ry-this.street.height))}else{if(!this.roofs||this.roofs.width<lw+60)this.roofs=roofRow(lw);g.drawImage(this.roofs,Math.round(-30-cx*.55),Math.round(ry-this.roofs.height+2))}}}
    if(gy<lh+40){R(0,gy,lw,lh-gy+2,"#1e1a24");R(0,gy,lw,3,"#3b3542");for(let x=0;x<lw;x+=14)R(x,gy+7,7,1,"#8a7a3a");for(let y=gy+14;y<lh;y+=6)R(0,y,lw,1,"#17141c");R(0,gy-2,lw,2,this.december?"#e8f2ff":"#4f8a3a");const gx0=lw*this.gxf-cx;const ng=this.opt.garage==="new",tx=Math.round(gx0+(ng?132:112));if(this.opt.tree){this.SP=this.SP||spotSprites();this.spState=this.spState||{};this.spState.mouse=this.titleProps?this.mouse:null;drawSpot(this.R.bind(this),g,this.SP,this.opt.tree,tx,Math.round(gy),now,this.spState)}else g.drawImage(this.K.tree,tx,Math.round(gy-this.K.tree.height));drawMansion(g,this.M,lw-24-cx,gy,now,lw);if(ng)this.garage2(gx0,gy,now);else this.garage(gx0,gy,now)}
  }
  props(gy,cx,now,lw){const g=this.g,PX=this.PX,R=this.R.bind(this);
    if(!this.bb){this.bb=[billboard(false),billboard(true)];this.mc=moneyCloud()}
    // money cloud in the sky, top left
    const mcx=Math.round(lw*.13-35-cx*.3),mcy=Math.round(gy-92+Math.sin(now/900)*1.5);g.drawImage(this.mc,mcx,mcy);
    if(this.rainHot&&now<this.rainHot){for(let i=0;i<6;i++){const p=((now/600+i/6)%1);R(mcx+10+i*9,mcy+34+p*20,2,1,"#2fb36c")}}
    this.hits.push({id:"rain",x:mcx*PX,y:mcy*PX,w:70*PX,h:50*PX});
    // billboard behind the houses, right side
    const bx=Math.round(lw*this.gxf-cx+200),by=Math.round(gy-66),fell=this.baitFell&&now<this.baitFell;const bb=this.bb[fell?1:0];
    R(bx+14,by+50,3,gy-by-50,"#4a4a52");R(bx+57,by+50,3,gy-by-50,"#4a4a52");g.drawImage(bb,bx,by);
    const ph=(now/(this.bbHover?90:220)|0);for(let x=3;x<71;x+=3){const on=((x/3|0)+ph)%3===0;R(bx+x,by+1,1,1,on?"#fffbe0":"#7a5a2a");R(bx+x,by+24,1,1,on?"#fffbe0":"#7a5a2a")}for(let y=3;y<24;y+=3){const on=((y/3|0)+ph)%3===0;R(bx+3,by+y,1,1,on?"#fffbe0":"#7a5a2a");R(bx+70,by+y,1,1,on?"#fffbe0":"#7a5a2a")}
    this.hits.push({id:"subs",x:bx*PX,y:by*PX,w:74*PX,h:30*PX});
  }
  garage2(gx,gy,now){
    const R=this.R.bind(this),S=this.S,g=this.g,PX=this.PX;gx=Math.round(gx);gy=Math.round(gy);
    const snow=!!this.december;if(!this.gShell||this.gSnow!==snow){this.gShell=garageShell(snow);this.gSnow=snow}const sh=this.gShell;g.drawImage(sh,gx-4,gy-sh.height);
    const dx=gx+12,dw=GARAGE.dw,dh=GARAGE.dh;
    if(this.doorTarget!==undefined){this.doorLift=(this.doorLift||0)+(this.doorTarget-(this.doorLift||0))*.08;if(Math.abs(this.doorTarget-this.doorLift)<.01)this.doorLift=this.doorTarget}
    if(this.december)g.drawImage(S.hat,gx+32,gy-sh.height-11);
    let dl=this.doorLift||0;if(!this.doorTarget&&dl<.02){const ph=(now%5600)/1000;if(ph<1.2){const k=Math.sin(ph/1.2*Math.PI);dl=Math.max(dl,k*.2+(ph>.25&&ph<.95?Math.sin(now/40)*.012:0))}}drawSetup(R,g,S,dx,gy,now,dw,dh);
    const dhh=Math.round(dh*(1-dl));if(dhh>0){R(dx,gy-dh,dw,dhh,"#a8aeb4");for(let k=0;k<dhh;k+=3)R(dx,gy-dh+k,dw,1,"#8a9096");R(dx,gy-dh+dhh-1,dw,1,"#6a7076");R(dx+dw/2-3,gy-dh+dhh-3,6,1,"#5a6066")}
    R(dx,gy-dh,dw,2,"#6a5a3a");
    this.hits.push({id:"door",x:dx*PX,y:(gy-dh)*PX,w:dw*PX,h:dh*PX});
    // live sign
    const on=(now/600|0)%2,lx=dx+(dw>>1)-10;R(lx,gy-36,20,7,on?"#e8344e":"#7a1a28");R(lx,gy-36,20,1,on?"#ff7a8a":"#5a1220");this.word("LIVE",lx+2,gy-35,on?"#ffffff":"#d8a0a8");
    // the sprinkler man's window
    const wx=gx+67,wy=gy-26;R(wx,wy,10,8,(now/400|0)%3?"#8fd0ff":"#b98cff");R(wx,wy,10,1,"#5b4a3a");R(wx+5,wy,1,8,"#f2ead6");
    if(!this.sprinklerGone&&(now/3000|0)%3!==0){g.drawImage(S.sprink,wx+1,wy+1)}
    this.hits.push({id:"sprinkler",x:(wx-2)*PX,y:(wy-2)*PX,w:14*PX,h:12*PX});
    // desk + cup + roach outside
    const ddx=gx+94;g.drawImage(S.desk,ddx,gy-8);
    const lift=this.cupLift;if(this.roachX===null){const ph=now%2600,shk=ph<520?Math.round(Math.sin(ph/26)*1.4):0,hop=ph<520&&(ph/130|0)%2?1:0;g.drawImage(S.cup,ddx+5+shk,gy-15-lift-hop)}else{g.drawImage(S.cup,ddx+5,gy-15-lift);g.drawImage(S.roach,Math.round(this.roachX),gy-17+((now/80|0)%2))}
    if(this.roachX===null) this.hits.push({id:"cup",x:(ddx)*PX,y:(gy-20)*PX,w:16*PX,h:16*PX});
    const rb=(now/450|0)%2, blink=(now%3200)<160;
    g.drawImage(blink?S.robinBlink:S.robin[rb],gx-70,gy-24-(rb?1:0));
    g.drawImage(S.succ[(now/300|0)%4],gx-36,gy-20+((now/700|0)%2));
    this.tags=[{t:"Robin",x:(gx-62)*PX,y:(gy-26)*PX},{t:"SUPERSUCC3000",x:(gx-29)*PX,y:(gy-24)*PX}];
    this.hits.push({id:"wren",x:(gx-70)*PX,y:(gy-24)*PX,w:16*PX,h:24*PX},{id:"succ",x:(gx-36)*PX,y:(gy-20)*PX,w:14*PX,h:20*PX});
  }
  garage(gx,gy,now){
    const R=this.R.bind(this),S=this.S,g=this.g,PX=this.PX;gx=Math.round(gx);gy=Math.round(gy);
    R(gx-14,gy-28,2,28,"#6b4b2a");for(let i=0;i<12;i++)R(gx-14+i,gy-28+i*2,1,2,"#7b5a35");
    R(gx,gy-30,64,30,"#cdb991");R(gx,gy-30,64,1,"#e6d6b0");for(let i=0;i<5;i++)R(gx-2+i,gy-31-i*2,68-i*2,2,i%2?"#6b3f2e":"#7b4a36");
    if(this.december){R(gx-2,gy-32,68,2,"#f4f8ff");R(gx+2,gy-40,60,1,"#f4f8ff");g.drawImage(S.hat,gx+20,gy-53)}
    {const dl=this.doorLift||0;R(gx+17,gy-22,30,22,"#1a1410");if(dl>0){
      R(gx+19,gy-6,26,6,"#2a2018");R(gx+21,gy-13,20,6,"#c79a5a");R(gx+19,gy-9,24,4,"#c79a5a");R(gx+22,gy-12,8,2,"#8fd0ff");R(gx+21,gy-5,4,4,"#3a2a1a");R(gx+37,gy-5,4,4,"#3a2a1a");this.word("PROP",gx+25,gy-17,"#ffcf4a");
      R(gx+43,gy-14,2,14,"#8a6a3a");R(gx+40,gy-18,8,5,"#c79a5a")}
      const dh=Math.round(22*(1-dl));R(gx+17,gy-22,30,dh,"#9aa0a6");for(let k=0;k<7;k++){if(k*3<dh)R(gx+17,gy-21+k*3,30,1,"#7d838a")}
      this.hits.push({id:"door",x:(gx+17)*PX,y:(gy-22)*PX,w:30*PX,h:22*PX});
      if(this.doorTarget!==undefined){this.doorLift=dl+(this.doorTarget-dl)*.08;if(Math.abs(this.doorTarget-this.doorLift)<.01)this.doorLift=this.doorTarget}}
    // window + sprinkler man
    R(gx+52,gy-24,8,7,(now/400|0)%3?"#8fd0ff":"#b98cff");R(gx+52,gy-24,8,1,"#5b4a3a");
    if(!this.sprinklerGone&&(now/3000|0)%3!==0){g.drawImage(S.sprink,gx+53,gy-23)}
    this.hits.push({id:"sprinkler",x:(gx+50)*PX,y:(gy-26)*PX,w:12*PX,h:11*PX});
    const on=(now/600|0)%2;R(gx+23,gy-29,18,7,on?"#e8344e":"#7a1a28");this.word("LIVE",gx+24,gy-28,on?"#ffffff":"#d8a0a8");
    // desk + cup + roach
    const dx=gx+72;g.drawImage(S.desk,dx,gy-8);
    const lift=this.cupLift;if(this.roachX===null){const ph=now%2600,sh=ph<520?Math.round(Math.sin(ph/26)*1.4):0,hop=ph<520&&(ph/130|0)%2?1:0;g.drawImage(S.cup,dx+5+sh,gy-15-lift-hop)}else{g.drawImage(S.cup,dx+5,gy-15-lift);const rx=this.roachX;g.drawImage(S.roach,Math.round(rx),gy-17+((now/80|0)%2))}
    if(this.roachX===null) this.hits.push({id:"cup",x:(dx)*PX,y:(gy-20)*PX,w:16*PX,h:16*PX});
    // wren + supersucc3000 standing outside, idle
    const rb=(now/450|0)%2, blink=(now%3200)<160;
    g.drawImage(blink?S.robinBlink:S.robin[rb],gx-70,gy-24-(rb?1:0));
    const sf=this.succGlitch&&now<this.succGlitch?S.succRed:S.succ[(now/300|0)%4];
    g.drawImage(sf,gx-36,gy-20+((now/700|0)%2));
    this.tags=[{t:"Robin",x:(gx-62)*PX,y:(gy-26)*PX},{t:"SUPERSUCC3000",x:(gx-29)*PX,y:(gy-24)*PX}];
    this.hits.push({id:"wren",x:(gx-70)*PX,y:(gy-24)*PX,w:16*PX,h:24*PX},{id:"succ",x:(gx-36)*PX,y:(gy-20)*PX,w:14*PX,h:20*PX});
  }
  partsTick(now,state){
    const lw=this.lw,lh=this.lh;let rate=this.rate;
    if(!this.rmotion){let k=rate*Math.max(0,Math.min(1,1-(this.cam-1800)/1600));while(k>0&&this.parts.length<(this.PX>3?16:45)){if(Math.random()<k)this.parts.push({x:Math.random()*lw,y:-4,vy:.35+Math.random()*.5,vx:(Math.random()-.5)*.25,ph:Math.random()*6});k--}}
    for(const p of this.parts){if(!this.rmotion){p.y+=p.vy;p.x+=p.vx+Math.sin(now/300+p.ph)*.08}const fl=Math.sin(now/160+p.ph),w=fl>0?6:3;this.R(p.x,p.y,w,4,"#1d6b41");this.R(p.x+(w>3?1:0),p.y+1,w>3?4:3,2,"#56e39a");if(w>3)this.R(p.x+2,p.y+1,2,2,"#1d6b41")}
    // above the clouds the cash floats instead of falling (only after a landing or on results)
    {const hi=Math.max(0,Math.min(1,(this.cam-2600)/1000));this.floats=this.floats||[];
     if(!this.rmotion&&hi>0&&rate>=.1&&this.floats.length<22&&Math.random()<rate*hi*.5)this.floats.push({x:Math.random()*lw,y:lh*(.08+Math.random()*.7),vx:(Math.random()-.5)*.16,vy:(Math.random()-.5)*.1,t0:now,ph:Math.random()*6,c:Math.random()<.4});
     for(const f of this.floats){f.y+=(this.cam-(this.fCam??this.cam))*this.SC*.9/this.PX;if(!this.rmotion){f.x+=f.vx;f.y+=f.vy}const age=(now-f.t0)/7000,al=Math.min(1,age*5,(1-age)*4);if(al<=0)continue;this.g.globalAlpha=al;
       if(f.c){const fr=((now/220+f.ph)|0)%4,ww=[3,2,1,2][fr];this.R(f.x-(ww>>1),f.y,ww,3,"#e7a52c");if(ww>1)this.R(f.x-(ww>>1),f.y,1,1,"#fff3b8")}
       else{const fl=Math.sin(now/400+f.ph),w=fl>0?6:4;this.R(f.x,f.y,w,4,"#1d6b41");this.R(f.x+1,f.y+1,w-2,2,"#56e39a");if(w>4)this.R(f.x+2,f.y+1,2,2,"#1d6b41")}}
     this.g.globalAlpha=1;this.fCam=this.cam;this.floats=this.floats.filter(f=>(now-f.t0)<7000&&f.y>-8&&f.y<lh+8)}
    this.parts=this.parts.filter(p=>p.y<lh+4);if(this.parts.length>600)this.parts.splice(0,this.parts.length-600);
    const dc=this.cam-(this.lastCam??this.cam);this.lastCam=this.cam;const shiftY=dc*this.SC*.9/this.PX;
    if(this.december&&!this.rmotion){for(const s of this.snow)s.y+=shiftY;if(Math.random()<.18*Math.max(0,Math.min(1,1-(this.cam-2600)/2000)))this.snow.push({x:Math.random()*lw,y:-2,v:.2+Math.random()*.3,ph:Math.random()*6});for(const s of this.snow){s.y+=s.v;s.x+=Math.sin(now/600+s.ph)*.15;this.R(s.x,s.y,1,1,"#ffffff")}this.snow=this.snow.filter(s=>s.y<lh&&s.y>-4);}
  }
  burst(x,y,n=60,gold=true){if(this.rmotion)n=Math.min(n,14);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=4+Math.random()*9;this.burstParts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-5,r:Math.random()*6,vr:(Math.random()-.5)*.4,life:1,img:gold?(Math.random()<.7?this.S.pc:this.S.ot):this.S.al})}}
  drawFx(now,st){
    const o=this.o,W=this.W,H=this.H,S=this.S;o.clearRect(0,0,W,H);
    // speech bubble
    if(this.speech&&now<this.speech.until&&this.tags){const t=this.tags[this.speech.who==="wren"?0:1];if(t){o.font='600 16px "JetBrains Mono", monospace';o.textAlign="center";const w=Math.min(o.measureText(this.speech.text).width+24,520),x=Math.max(w/2+8,t.x),y=t.y-34;o.fillStyle="#fff";o.fillRect(x-w/2,y-30,w,34);o.fillStyle="#0a1a12";o.fillRect(x-w/2,y-30,w,3);o.fillRect(x-w/2,y+1,w,3);o.fillRect(x-w/2,y-30,3,34);o.fillRect(x+w/2-3,y-30,3,34);o.fillStyle="#fff";o.fillRect(t.x-6,y+4,12,6);o.fillRect(t.x-3,y+10,6,4);o.fillStyle=this.speech.who==="succ"?"#0a5f8a":"#0a1a12";o.fillText(this.speech.text,x,y-8)}}
    // nametags minecraft style
    if(this.tags&&this.groundY<this.lh+10){o.font='14px "JetBrains Mono", monospace';o.textAlign="center";for(const t of this.tags){if(t.y<0||t.y>H)continue;const w=o.measureText(t.t).width+10;o.fillStyle="rgba(0,0,0,.45)";o.fillRect(t.x-w/2,t.y-18,w,20);o.fillStyle="#fff";o.fillText(t.t,t.x,t.y-3)}}
    if(this.tagPos){o.font='bold 12px "JetBrains Mono", monospace';o.textAlign="center";o.fillStyle="#3a2208";o.fillText("BUY RAYMAN",this.tagPos.x,this.tagPos.y-4);o.fillText("999,999 pts",this.tagPos.x,this.tagPos.y+11)}
    // tier lines during rise
    // streaks rushing down past you while climbing
    {const I=this.rmotion?0:(this.climb||0),V=this.climbV||0;this.streaks=this.streaks||[];let k=I*4;while(k>0){if(Math.random()<k)this.streaks.push({x:Math.random()*W,y:-60-Math.random()*H*.3,l:40+Math.random()*90+Math.min(560,V*9),v:14+I*34+Math.random()*10,a:.18+Math.random()*.32});k--}
      o.lineWidth=2;for(const s of this.streaks){s.y+=s.v*.25+Math.min(140,V*1.4);o.strokeStyle=`rgba(255,255,255,${s.a*(.4+.6*I)})`;o.beginPath();o.moveTo(s.x,s.y);o.lineTo(s.x,s.y+s.l);o.stroke()}o.lineWidth=1;
      this.streaks=this.streaks.filter(s=>s.y<H+20);if(this.streaks.length>320)this.streaks.splice(0,this.streaks.length-320)}
    // tier lines during the climb, flashing as they are passed
    if(this.tierLines){o.imageSmoothingEnabled=false;for(const t of this.tierLines){const y=this.ys(t.a);if(y<-20||y>H+20)continue;const fl=t.flash?Math.max(0,1-(now-t.flash)/600):0;
      o.setLineDash(fl?[]:[6,6]);o.lineWidth=1+fl*5;o.strokeStyle=fl?t.c:"rgba(230,240,255,.35)";o.beginPath();o.moveTo(W*.12,y);o.lineTo(W-260,y);o.stroke();o.setLineDash([]);o.lineWidth=1;
      const sc=1+fl*.5;o.font=`bold ${Math.round(15*sc)}px "JetBrains Mono", monospace`;o.textAlign="right";const label=(t.passed?"✓ ":"")+t.n+" · "+t.p;o.lineWidth=4;o.strokeStyle="rgba(6,12,10,.85)";o.strokeText(label,W-280,y-8);o.lineWidth=1;o.fillStyle=t.c;o.fillText(label,W-280,y-8);
      const s=S[t.k],ss=1.6*sc;o.drawImage(s,W-286-o.measureText(label).width-s.width*ss-6,y-8-s.height*ss+3,s.width*ss,s.height*ss)}}
    // the mystery token: spins and upgrades as it passes each line, then pops
    // things drifting past during the climb
    {this.flybys=this.flybys||[];const I=this.climb||0,V=this.climbV||0,K=this.K,PX=this.PX,c=this.cam;if(I>.04&&!this.rmotion&&Math.random()<.02+I*.05){const kinds=c>42000?["coin","bar","comet","coin"]:c>7500?["bar","comet","comet","bill"]:c>3400?["bill","bar","goose"]:c>600?["bill","bar","bag","plane","bird"]:["bird","bird","bill","bar"],k=kinds[Math.random()*kinds.length|0],dir=Math.random()<.5?1:-1,top=V>6&&Math.random()<.7;this.flybys.push({k,dir,x:top?W*(.05+Math.random()*.9):dir>0?-80:W+80,y:top?-60:H*(.05+Math.random()*.85),vx:dir*(1.2+Math.random()*2.4),ph:Math.random()*6})}
      o.imageSmoothingEnabled=false;for(const f of this.flybys){f.x+=f.vx;f.y+=.4+Math.min(70,V*.55);f.ph+=.08;const yy=f.y+Math.sin(f.ph)*8;const fr=(f.ph*2|0)%2;
        const img=f.k==="bird"?K.bird[fr]:f.k==="goose"?K.goose[fr]:f.k==="bag"?K.bag:f.k==="plane"?K.plane:f.k==="comet"?K.comet[fr]:f.k==="coin"?S.pc:f.k==="bar"?S.pg:(fr?K.bill:K.billF);
        const w=img.width*PX,h=img.height*PX;o.save();o.translate(Math.round(f.x),Math.round(yy));if(f.dir<0)o.scale(-1,1);o.drawImage(img,-Math.round(w/2),-Math.round(h/2),w,h);o.restore()}this.flybys=this.flybys.filter(f=>f.x>-160&&f.x<W+160&&f.y<H+80)}
    if(this.riseSprite){o.imageSmoothingEnabled=false;const r=this.riseSprite,img=r.img,scale=120/img.height,sx=this.rmotion?1:Math.cos(r.ang||0),cy=r.y,cx=W/2+(r.x||0);
      const w=img.width*scale,h=img.height*scale,sxx=Math.abs(sx)<.1?.1*Math.sign(sx||1):sx;
      if(r.pop){const q=Math.min(1,(now-r.pop)/700);o.globalAlpha=.55*(1-q);o.fillStyle=r.col||"#fff";o.beginPath();o.arc(cx,cy,70+q*170,0,Math.PI*2);o.fill();o.globalAlpha=1}
      if(!r.pop&&this.climb>.05){o.globalAlpha=Math.min(.5,this.climb);o.fillStyle="#fff7c4";for(let i=1;i<=5;i++){o.globalAlpha=Math.min(.5,this.climb)*(1-i/6);o.fillRect(cx-6+Math.sin(now/90+i)*4,cy+h/2+i*16,12-i*1.5,10)}o.globalAlpha=1}
      o.globalAlpha=r.alpha===undefined?1:r.alpha;o.save();o.translate(cx,cy);o.rotate(r.tilt||0);o.scale(sxx,1);if(sxx<0){o.filter="brightness(.55)"}o.drawImage(img,-w/2,-h/2,w,h);o.restore();o.filter="none";o.globalAlpha=1}
    // alfred walks the bottom of the screen polishing a coin
    if(this.alfred){const a=this.alfred,t=(now-a.t0)/1000,x=-80+t*140,sc=4,f=(now/220|0)%2;if(x>W+80)this.alfred=null;else{o.imageSmoothingEnabled=false;o.drawImage(S.alfred[f],x,H-22*sc-14,14*sc,22*sc);if((now/300|0)%2){o.fillStyle="#fff6c8";o.fillRect(x+13*sc,H-22*sc-14+10*sc,3,3)}o.font='13px "JetBrains Mono", monospace';o.textAlign="left";o.fillStyle="rgba(0,0,0,.5)";const msg="Alfred: polishing the first trillion, sir.";const mw=o.measureText(msg).width+12;o.fillRect(x+60,H-22*sc-30,mw,20);o.fillStyle="#fff";o.fillText(msg,x+66,H-22*sc-15)}}
    // burst particles
    if(this.burstParts.length){o.imageSmoothingEnabled=false;for(const p of this.burstParts){p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.vx*=.99;p.r+=p.vr;p.life-=.008;o.save();o.globalAlpha=Math.max(0,p.life);o.translate(p.x,p.y);o.rotate(p.r);o.drawImage(p.img,-13,-13,26,26);o.restore()}this.burstParts=this.burstParts.filter(p=>p.life>0&&p.y<H+40)}
    // roach scurry
    if(this.roachX!==null&&!this.rmotion){this.roachX+=1.6;if(this.cupLift<12)this.cupLift+=1}
  }
}
