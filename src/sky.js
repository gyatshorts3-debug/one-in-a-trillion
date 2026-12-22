import {cv,paint,pmap,flipX,rot90,dq,rng,fbm,vnoise,sphere,cloudSprite,text,textW} from "./pix.js";

// altitude bands (world units). an average run ends near the moon, a great one reaches the edge
export const BANDS=[[0,"rooftops"],[600,"low clouds"],[1800,"high clouds"],[3400,"sunset"],[5200,"twilight"],[7500,"edge of space"],[10500,"the moon"],[14500,"solar system"],[26000,"deep space"],[42000,"the edge"]];

export const SKY_STOPS=[[-200,[255,190,140]],[0,[150,210,255]],[600,[126,196,252]],[1800,[96,168,244]],[3000,[120,150,230]],[3600,[255,178,118]],[4300,[244,124,128]],[5000,[150,84,150]],[5800,[64,52,128]],[7000,[26,26,78]],[8500,[10,12,36]],[10500,[5,6,18]],[26000,[6,6,20]],[29000,[22,10,40]],[36000,[10,8,30]],[42000,[4,4,12]],[50000,[24,16,4]],[56000,[48,34,8]],[70000,[20,14,4]]];

const OUT="#141824";
// ---------- small hand drawn sprites ----------
function birds(){const pal={"1":"#26304a","2":"#4b5a7a"};
  return [pmap(["2.......2","12.....21",".12...21.","..12121..","...111..."],pal),pmap(["...111...","..12121..",".12...21.","12.....21"],pal)]}
function geese(){const pal={w:"#f4f1ea",g:"#c9c3b6",b:"#ffa21f",k:"#3b2f2a"};
  return [pmap(["..gg.......","...gg......","...wwwwwkb.","..wwwwwww..","...ggg....."],pal),pmap([".........","...wwwwwkb.","..wwwwwww..","...gg......","..gg......."],pal)]}
function kiteTree(){
  // a full round tree drawn on its own grid, with a kite tangled in the top right
  const w=44,h=58,R=rng(5);
  return paint(w,h,P=>{
    const trunk="#6b4426",trunkD="#4a2e18",trunkL="#8a5a34";
    for(let y=30;y<h;y++){const flare=y>h-5?(y-(h-5)):0;P(19-flare,y,trunkD,2,1);P(21-flare,y,trunk,3+flare,1);P(24,y,trunkL,1,1);P(25+flare,y,trunkD,1,1)}
    for(let i=0;i<7;i++){P(14+i,30-i,trunk,2,1);P(25+i,31-i,trunk,2,1)}
    const blobs=[[22,15,13],[12,20,9],[33,19,9],[16,9,8],[29,9,8],[22,24,10]];const ramp=["#1f4a2a","#2b6534","#3a8040","#57a04a","#7cc35a"];
    for(let y=0;y<36;y++)for(let x=0;x<w;x++){let inside=-1,cy=0;for(const [bx,by,br] of blobs){const d=Math.hypot(x-bx,y-by)/br;if(d<1&&1-d>inside){inside=1-d;cy=by}}
      if(inside<0)continue;const edge=inside<.1;let l=.62-(y-cy)/26-(x-22)/70+fbm(x*.35,y*.35,3,2)*.45-.22;if(edge)l-=.35;P(x,y,ramp[dq(l,ramp.length,x,y)])}
    // kite: diamond, cross spars, bowed tail looping down through the leaves
    const k=[[36,0],[35,1],[37,1],[34,2],[38,2],[33,3],[39,3],[34,4],[38,4],[35,5],[37,5],[36,6]];
    for(let y=0;y<7;y++)for(let x=33;x<40;x++){const d=Math.abs(x-36)+Math.abs(y-3);if(d<=3)P(x,y,x<36?"#ff4f8b":(y<3?"#ffd23d":"#ff8a2a"))}
    P(36,0,"#fff2f6",1,7);P(33,3,"#fff2f6",7,1);
    const tail=[[36,7],[36,8],[35,9],[35,10],[36,11],[37,12],[37,13],[36,14],[35,15],[35,16]];tail.forEach(([x,y],i)=>{P(x,y,"#e9e4f2");if(i%3===1){P(x-1,y,i%2?"#5ad0ff":"#ff4f8b");P(x+1,y,i%2?"#5ad0ff":"#ff4f8b")}});
  })}
export function roofRow(lw){
  // a far neighborhood silhouette strip that drops away first
  const h=34,R=rng(77);return paint(lw+60,h,P=>{let x=0;while(x<lw+60){const w=26+R()*30|0,hh=12+R()*12|0,roof=["#5b4a6e","#6e4a52","#4a5b6e","#6b5a44"][R()*4|0],wall=["#c9b8d8","#d8c4b8","#b8c8d8","#d8d0b8"][R()*4|0];
    const by=h;P(x,by-hh,wall,w,hh);for(let i=0;i<Math.ceil(w/2)+1;i++)P(x-1+i,by-hh-i,roof,Math.max(1,w+2-i*2),1);
    if(R()<.6)P(x+(w*.7|0),by-hh-w/2-2,"#8a6a5a",3,5);for(let i=2;i<w-3;i+=6){P(x+i,by-hh+3,(R()<.5?"#ffe9a0":"#7a8aa8"),3,3)}
    x+=w+(R()<.3?10+R()*12|0:2);if(R()<.35){P(x,h-18,"#4a3a2a",1,18);P(x-3,h-16,"#4a3a2a",7,1)}}})}
function plane(){return paint(40,13,P=>{const b="#eef2f7",bs="#c8d0dc",bd="#9aa6b8";
  P(4,5,b,31,4);P(3,6,b,1,3);P(35,6,b,2,3);P(37,7,b,1,1);P(4,8,bs,32,1);P(6,9,bd,28,1);
  for(let i=0;i<11;i++)P(9+i*2,6,"#3a5a8a",1,1);P(33,6,"#3a5a8a",2,1);
  P(2,0,"#d9364a",4,6);P(1,1,"#d9364a",1,4);P(3,1,"#ff6a7a",2,2);P(15,9,bd,12,2);P(17,11,"#7a8698",8,1);P(16,3,bs,7,2);P(18,10,"#4a4f5a",4,2);P(19,10,"#2a2f3a",2,1)})}
function bagBalloon(){const W=28,H=44;return paint(W,H,P=>{const ramp=["#0f4a2a","#1d6b41","#2fb36c","#57d08a","#a8f0c4"];
  for(let y=0;y<30;y++)for(let x=0;x<W;x++){const ny=(y-13)/14,wid=y<14?Math.sqrt(Math.max(0,1-ny*ny)):Math.max(0,1-Math.pow((y-14)/16,1.6));const nx=(x-13.5)/(13.5*wid+.01);if(Math.abs(nx)>1||wid<=0)continue;
    const nz=Math.sqrt(Math.max(0,1-nx*nx));let l=.15+.85*Math.max(0,-nx*.55-ny*.45+nz*.6);const stripe=((x-13.5)/Math.max(1,wid*13.5)*3+3|0)%2;if(stripe)l*=.86;P(x,y,ramp[dq(l,ramp.length,x,y)])}
  text(P,"$",12,10,"#ffe14a","#0f4a2a");P(11,29,"#0f4a2a",6,1);
  for(let y=30;y<36;y++){P(9+(y-30)/3|0,y,"#5b3a1e");P(18-((y-30)/3|0),y,"#5b3a1e")}
  P(9,36,"#8a5a2a",10,7);for(let y=37;y<43;y+=2)P(9,y,"#a8743a",10,1);for(let x=10;x<19;x+=2)P(x,36,"#6b4422",1,7);P(9,36,"#c79a5a",10,1);P(12,34,"#ff9a2a",4,2);P(13,33,"#ffe14a",2,1)})}
function carpet(){const mk=f=>paint(34,8,P=>{for(let x=0;x<34;x++){const wy=Math.round(Math.sin((x+f*4)/5)*1);P(x,3+wy,"#9b1d34",1,3);P(x,3+wy,x%6<3?"#d23a52":"#b4233c",1,1);if(x%4===1)P(x,4+wy,"#ffcf4a",1,1);P(x,6+wy,"#5a0f1e",1,1)}P(0,2,"#ffcf4a",1,6);P(33,2,"#ffcf4a",1,6)});return [mk(0),mk(1),mk(2),mk(3)]}
function jet(){return pmap(["......22..","......222.","1111111111b","..333....."],{"1":"#dfe6ef","2":"#9aa6b8","3":"#7a8698",b:"#3a5a8a"})}
function stormCloud(){const c=cloudSprite(84,34,91,["#2a2f45","#3a4060","#50587a","#6b7396"]);return c}
function bolt(){return pmap(["..1.","..1.",".11.",".1..","111.","..11","..1.",".1..",".1..","1..."],{"1":"#fff7a8"})}
function setSun(){const r=40;return paint(r*2+1,r*2+1,P=>{const ramp=["#e0401e","#f06428","#ff8a30","#ffb040","#ffd860","#fff0a0"];for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=Math.hypot(x,y);if(q>r)continue;
  if(y>6){const k=y-6,gap=1+Math.floor(k/9);if(k%7<gap)continue}
  const l=1-(y+r)/(2*r)*.9;P(x+r,y+r,ramp[dq(l,ramp.length,x+r,y+r)])}})}
function sunGlow(){const r=64;return paint(r*2+1,r*2+1,P=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=Math.hypot(x,y)/r;if(q>1||q<.6)continue;const v=1-(q-.6)/.4;if(dq(v*.55,3,x+r,y+r)>0)P(x+r,y+r,"rgba(255,190,120,.45)")}})}
function blimp(){const W=72,H=28;return paint(W,H,P=>{const ramp=["#5a606e","#7d8494","#a4abba","#cdd2dc","#eef1f5"];
  for(let y=0;y<20;y++)for(let x=6;x<W;x++){const nx=(x-38)/32,ny=(y-10)/10;if(nx*nx+ny*ny>1)continue;const nz=Math.sqrt(1-nx*nx-ny*ny);const l=.12+.88*Math.max(0,-nx*.35-ny*.6+nz*.7);P(x,y,ramp[dq(l,ramp.length,x,y)])}
  P(2,3,"#b4233c",8,5);P(4,1,"#b4233c",5,2);P(2,12,"#b4233c",8,5);P(5,17,"#b4233c",4,2);P(3,4,"#e8344e",5,2);P(3,13,"#e8344e",5,2);
  P(28,20,"#3a3f4a",22,6);P(29,21,"#5b606b",20,4);for(let i=0;i<5;i++)P(31+i*4,22,"#ffe9a0",2,2);P(28,26,"#2a2f3a",22,1);
  text(P,"LICKY",29,7,"#c0283e","#7d8494")})}
function satellite(){const mk=gl=>paint(30,13,P=>{for(const ox of [0,20]){P(ox,3,"#1d3a70",10,7);for(let i=0;i<5;i++)for(let j=0;j<3;j++)P(ox+1+i*2-(i>0?0:0),4+j*2,gl&&i===(ox?1:3)&&j===1?"#e8f6ff":"#3a6ac0",1,1);P(ox,3,"#7d8494",10,1);P(ox,9,"#4a5266",10,1)}
  P(10,6,"#9aa0a6",10,1);P(11,3,"#e8b830",8,7);P(11,3,"#ffd860",8,2);P(11,8,"#b88a18",8,2);P(13,0,"#c9ced6",1,3);P(12,0,"#c9ced6",3,1);P(14,10,"#e8344e",1,2)});return [mk(0),mk(1)]}
function weatherBalloon(){const c=cv(16,34),g=c.getContext("2d");g.drawImage(sphere(7,["#9aa3b0","#c4cbd6","#e6eaf0","#ffffff"]),0,0);g.fillStyle="#c9ced6";g.fillRect(7,15,1,12);g.fillStyle="#f0a030";g.fillRect(4,27,8,6);g.fillStyle="#b87a18";g.fillRect(4,32,8,1);g.fillStyle="#3a3f4a";g.fillRect(6,29,4,2);return c}
function station(){return paint(120,46,P=>{const cy=23;
  // truss with cross bracing
  P(10,cy-1,"#6b7180",100,3);P(10,cy-1,"#9aa0ac",100,1);for(let x=12;x<108;x+=4){P(x,cy-2,"#8a909c",1,5)}for(let x=12;x<108;x+=4){P(x+1,cy-1,"#4a5060");P(x+2,cy+1,"#4a5060")}
  // solar wings: 4 panels each side, framed cells with a glint
  const wing=(x,y)=>{P(x-1,y-1,"#2a2f3a",24,15);P(x,y,"#14305e",22,13);for(let i=0;i<11;i++)for(let j=0;j<6;j++){const gl=(i+j)%7===0;P(x+i*2,y+j*2,gl?"#7ab8ff":(i+j)%2?"#2a5aa8":"#2450a0",1,1)}P(x,y,"#3a70c8",22,1);P(x+10,y,"#5a6070",2,13)};
  for(const wx of [2,96])for(const wy of [3,cy+5])wing(wx,wy);P(12,10,"#8a909c",1,cy-10);P(12,cy+2,"#8a909c",1,6);P(107,10,"#8a909c",1,cy-10);P(107,cy+2,"#8a909c",1,6);
  // modules: shaded cylinders with round caps
  const ramp=["#4a5060","#6b7180","#9aa0ac","#c4c9d2","#e8ebf0","#ffffff"];
  const cyl=(x,y,w,h)=>{for(let j=0;j<h;j++){const l=1-Math.abs(j-h*.32)/h*1.7;for(let i=0;i<w;i++){const cap=Math.min(i,w-1-i);if(cap<2&&(j===0||j===h-1))continue;const ll=l-(cap<2?.15:0);P(x+i,y+j,ramp[dq(ll,6,x+i,y+j)])}}for(let i=4;i<w-3;i+=7)P(x+i,y,"#6b7180",1,h)};
  cyl(36,cy-8,48,16);cyl(52,cy-18,14,11);cyl(52,cy+7,14,11);cyl(28,cy-5,9,10);cyl(83,cy-4,8,8);
  // windows + name
  for(let i=0;i<5;i++)P(40+i*4,cy+3,"#ffe28a",2,2);P(40,cy+3,"#fff4c4",1,1);
  P(58,cy-6,"#1a1a24",textW("LICKY")+4,7);text(P,"LICKY",60,cy-5,"#ff4a5e");
  // radiators
  for(let k=0;k<3;k++){P(70+k*3,cy-24+k*0,"#e8ebf0",2,6)}P(68,cy-18,"#9aa0ac",10,1);
  // antenna
  P(58,0,"#c9ced6",1,6);P(56,4,"#9aa0ac",5,1);P(57,0,"#e8344e",3,1)})}
function moonSprite(){const r=76,cr=[[-30,-22,13],[24,-40,9],[18,22,17],[-44,30,10],[48,12,7],[-8,-58,7],[-56,-6,9],[42,44,8],[0,4,6],[-20,52,6]];
  const ramp=["#3a3a4a","#5a5a6c","#7c7c8e","#a2a2b2","#c8c8d4","#ececf4"];
  return sphere(r,ramp,{amb:.06,tex:(nx,ny,nz,x,y,l)=>{for(const [cx,cy,cr2] of cr){const d=Math.hypot(x-cx,y-cy);if(d<cr2){const inner=d<cr2-2;return {mul:inner?.62:(x-cx+y-cy<0?.55:1.25)}}}return {add:(fbm(x*.08,y*.08,9,3)-.5)*.22}}})}
function flag(){return paint(16,22,P=>{P(1,0,"#d8dce4",1,22);P(2,1,"#d9364a",13,9);P(2,1,"#ff5a6e",13,2);P(2,9,"#a01e32",13,1);text(P,"L",7,3,"#ffffff")})}
// moon with the base built into its top edge, so the domes sit on the curve
function moonWithBase(moon){const r=76,top=30,W=moon.width,H=moon.height+top;return paint(W,H,(P,ctx)=>{ctx.drawImage(moon,0,top);const cx=(W-1)/2,cy=top+(moon.height-1)/2;
  const surf=x=>Math.round(cy-Math.sqrt(Math.max(0,r*r-(x-cx)*(x-cx))));
  const glass=["#4a5a7a","#6a7ea0","#8ea4c4","#b8cce4","#e2eefc","#ffffff"];
  const dirt=["#7c7c8e","#a2a2b2","#c8c8d4"];
  const dome=(dx,rr)=>{const bx=Math.round(cx+dx),y0=surf(bx)+2;
    for(let x=-rr-2;x<=rr+2;x++){const sx=bx+x,sy=surf(sx);for(let y=y0-1;y<=sy+1;y++)if(y>=sy-1||y>=y0-1)P(sx,y,dirt[dq(.75-(y-(y0-1))*.12,3,sx,y)])}
    P(bx-rr-1,y0-1,"#d0d6e0",rr*2+3,1);
    for(let y=-rr;y<-1;y++)for(let x=-rr;x<=rr;x++){const d=Math.hypot(x,y+1);if(d>rr)continue;const edge=d>rr-1;let l=.45+(-x*.5-y*.75)/(rr*1.6);if((-y)%4===0)l-=.2;if(Math.abs(x)%6===0&&!edge)l-=.12;P(bx+x,y0+y,edge?"#3a4258":glass[dq(l,6,bx+x,y0+y)])}
    return {bx,y0}};
  const m=dome(-2,13),s=dome(22,8);
  for(let x=m.bx+12;x<s.bx-7;x++){const y=m.y0-6;P(x,y,"#e8ebf0");P(x,y+1,"#c4c9d2");P(x,y+2,"#9aa0ac");P(x,y+3,"#6b7180")}
  for(let i=0;i<4;i++)P(m.bx-9+i*4,m.y0-6,"#ffe28a",2,2);P(m.bx+7,m.y0-7,"#2a2f3a",3,6);P(m.bx+7,m.y0-7,"#4a5266",3,1);P(s.bx-2,s.y0-5,"#ffe28a",2,2);
  // antenna dish
  const ax=Math.round(cx+38),ay=surf(ax);P(ax,ay-11,"#9aa0ac",1,12);P(ax-1,ay,"#6b7180",3,1);
  {const D=["      aa","    aab ","   ab   ","  ab  c ","  ab c  "," ab c   "," abc    "," ab     ","  b     "];D.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch!==" ")P(ax-3+x,ay-19+y,{a:"#e8ebf0",b:"#7a808e",c:"#c4c9d2"}[ch])}));P(ax-1,ay-10,"#9aa0ac",1,10);P(ax-3,ay,"#6b7180",5,1);P(ax+3,ay-17,"#e8344e")}
  // solar panel on a stand
  const px=Math.round(cx-24),py=surf(px);P(px+4,py-6,"#6b7180",1,7);P(px-2,py-11,"#2a2f3a",13,6);for(let i=0;i<6;i++)for(let j=0;j<2;j++)P(px-1+i*2,py-10+j*2,(i+j)%4?"#2a5aa8":"#7ab8ff",1,1);P(px-2,py-11,"#4a5266",13,1);
  // flag on the left rim
  const fx=Math.round(cx-36),fy=surf(fx);P(fx,fy-25,"#d8dce4",1,27);P(fx+1,fy-24,"#d9364a",13,9);P(fx+1,fy-24,"#ff5a6e",13,2);P(fx+1,fy-16,"#a01e32",13,1);text(P,"L",fx+6,fy-22,"#ffffff");
  // footprints / rover tracks
  for(let x=-14;x<12;x+=3){const sx=Math.round(cx+x+30),sy=surf(sx)+3;P(sx,sy,"#5a5a6c")}})}
function marsSprite(){return sphere(30,["#4a160c","#7a2614","#a8401e","#d0602c","#f08a4a"],{tex:(nx,ny,nz,x,y)=>{if(ny<-.82)return {ramp:["#8a8f98","#c9ced6","#ffffff"]};return {add:(fbm(x*.12,y*.12,21,3)-.5)*.5}}})}
function jupiterSprite(){const bands=[["#6b4a32","#8a6444","#b08a64","#d4b088"],["#8a5a3a","#b07a4e","#d49a68","#f0c08a"],["#a89880","#c8b8a0","#e8dcc4","#fff4e0"],["#6a3a24","#8a4e30","#b06a40","#d08a58"]];
  return sphere(64,bands[2],{amb:.1,tex:(nx,ny,nz,x,y)=>{const sx=Math.atan2(nx,nz);const w=Math.sin(sx*3+ny*9)*.04;const lat=ny+w+(fbm(sx*4,ny*14,31,2)-.5)*.08;
    const sp=Math.hypot((sx-.35)*1.5,(ny-.32)*3.2);if(sp<.22)return {ramp:sp<.13?["#7a1e10","#a8301a","#d04a28","#f06a40"]:["#8a3a20","#b05230","#d47048","#f09068"]};
    const b=((lat+1)*5.5|0)%4;return {ramp:bands[[2,0,2,1,3,2,1,0,2,3,1][((lat+1)*5.5|0)%11]]}}})}
function saturnSprite(){const r=34,c=cv(160,90),g=c.getContext("2d");const ring=(front)=>{const pc=paint(160,90,P=>{for(let y=0;y<90;y++)for(let x=0;x<160;x++){const u=(x-80)/76,v=(y-45)/17;const d=Math.hypot(u,v);if(d>1||d<.56)continue;if(front?y<45:y>=45)continue;if(d>.78&&d<.82)continue;const l=.4+(1-d)*.8+((d*40|0)%3===0?-.15:0);P(x,y,["#8a7a54","#b4a070","#d8c48a","#f4e4b0"][dq(l,4,x,y)])}});return pc};
  g.drawImage(ring(false),0,0);g.drawImage(sphere(r,["#6a5a34","#94804c","#bca46a","#e0cc90","#fff0c0"],{tex:(nx,ny)=>({mul:((ny+1)*6|0)%2?.88:1})}),80-r,45-r);g.drawImage(ring(true),0,0);return c}
function asteroids(){const shapes=[["..1111..",".112211.","11233211","12333321","12333321","11233211",".112211.","..1111.."],["...11....","..1221...",".123321..","1233332.1","12333321.",".1223211.","..11111.."],[".111..","12211.","123321","123321",".1221.","..11.."]];
  const out=[];for(const sh of shapes){const g1=pmap(sh,{"1":"#4a4640","2":"#7a7468","3":"#a49c8a"});const gold=paint(g1.width,g1.height,(P,x)=>{x.drawImage(g1,0,0);P(Math.floor(g1.width/2),Math.floor(g1.height/2),"#ffcf4a");P(Math.floor(g1.width/2)-1,Math.floor(g1.height/2)+1,"#ffe88a");P(Math.floor(g1.width/2)+1,Math.floor(g1.height/2)-1,"#c8901a")});out.push([0,1,2,3].map(k=>rot90(gold,k)))}return out}
function spaceRoach(){const body=f=>pmap([
  ".a............a.....",
  "..a..........a......",
  "...a........a.......",
  "....bbb..bbb........",
  "...bhhhbbhhhb.......",
  "..bhhsshhsshhb......",
  ".bdhsssshssssdb.....",
  ".bddsssshssssddb....",
  ".bdddsssshsssdddb...",
  "..bdddsssshssddb....",
  "...bbdddddddddb.....",
  f?"..l..l...l..l.......":"...l..l.l..l........",
  f?".l..l.....l..l......":"..l..l...l..l.......",
],{a:"#5a3418",b:"#2a1408",h:"#3a2210",s:"#8a4e22",d:"#6a3a18",l:"#2a1408"});
  const mk=f=>paint(34,30,(P,x)=>{for(let y=0;y<30;y++)for(let i=0;i<34;i++){const d=Math.hypot((i-16.5)/16,(y-14.5)/14);if(d<1&&d>.9)P(i,y,"#bfe6ff");else if(d<=.9&&d>.84)P(i,y,"rgba(191,230,255,.35)");else if(d<=.84)P(i,y,"rgba(150,210,255,.10)")}
    x.drawImage(body(f),7,9);P(8,5,"#ffffff",4,1);P(7,6,"#ffffff",1,3);P(11,6,"#e8f6ff",1,1);P(26,20,"#e8f6ff",1,2);P(13,29,"#7d8494",8,1);P(14,28,"#9aa0a6",6,1)});return [mk(0),mk(1)]}
function wreckSprite(){return paint(64,34,P=>{const hull=(x,y,w,h)=>{for(let j=0;j<h;j++){const l=1-j/h*1.1;for(let i=0;i<w;i++)P(x+i,y+j,["#4a4f5c","#6e7484","#9aa0ae","#c4c9d4"][dq(l,4,x+i,y+j)])}};
  hull(4,12,22,12);for(let j=0;j<12;j++)P(26+(j%3===0?1:0),12+j,"#2a2e38",2-(j%2),1);P(2,14,"#e8344e",2,8);P(8,15,"#5ad0ff",4,3);P(14,15,"#5ad0ff",4,3);P(9,16,"#e8f6ff",1,1);
  hull(36,6,16,10);for(let j=0;j<10;j++)P(35-(j%2),6+j,"#2a2e38",1,1);P(52,7,"#7d8494",6,3);P(56,5,"#7d8494",3,2);hull(32,24,10,5);hull(48,22,6,4);P(30,10,"#ffb020",2,2);P(33,4,"#ff6a2a",2,1);P(44,20,"#ffd860",1,1)})}
function comet(){const mk=f=>paint(48,7,P=>{for(let x=0;x<40;x++){const v=x/40;for(let y=-2;y<=2;y++){const a=v-Math.abs(y)*.22+(f&&x%5===0?.06:0);if(a<.05)continue;const i=dq(a,4,x,y+3);if(i>0)P(x,3+y,["","#5a7ab0","#a8c8f0","#e8f4ff"][i])}}P(40,2,"#ffffff",4,3);P(41,1,"#e8f4ff",2,5);P(39,3,"#ffffff",6,1)});return [mk(0),mk(1)]}
function nebula(seed,ramp,w=380,h=220){const R=rng(seed);const pts=[];return {base:paint(w,h,P=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(x-w/2)/(w/2),ny=(y-h/2)/(h/2);const fall=1-Math.min(1,Math.pow(nx*nx+ny*ny*1.2,.8));if(fall<=0)continue;
      const n=fbm(x*.018,y*.022,seed,5),fil=fbm(x*.05+n*2,y*.05,seed+7,3),dust=fbm(x*.03,y*.03,seed+3,4);let d=(n*.9+fil*.45-.5)*fall*2.1-(dust>.6?(dust-.6)*2.4:0);if(d<.08)continue;
      const i=dq(Math.min(1,d),ramp.length,x,y);if(i>0)P(x,y,ramp[i])}
    for(let i=0;i<140;i++){const x=R()*w|0,y=R()*h|0;P(x,y,R()<.25?"#ffffff":"#cfd8ff")}
    for(let i=0;i<9;i++){const x=(w*.2+R()*w*.6)|0,y=(h*.25+R()*h*.5)|0,s=1+(R()*2|0);P(x-s,y,"#ffffff",s*2+1,1);P(x,y-s,"#ffffff",1,s*2+1);P(x,y,"#fffbe8")}}),
    glow:paint(w,h,P=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(x-w/2)/(w/2),ny=(y-h/2)/(h/2);const n=fbm(x*.018,y*.022,seed,5);const d=(n-.52)*3*(1-Math.min(1,nx*nx+ny*ny*1.2));if(d<.2)continue;if(dq(d,3,x,y)>0)P(x,y,ramp[ramp.length-1])}})}}
function galaxySprite(){const w=180,h=104,R=rng(13);return paint(w,h,P=>{const ramp=["","#2a2a6a","#4a4aa8","#7a7ad8","#b8b8f4","#fff0c8","#ffffff"];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=(x-w/2)/(w/2),v=(y-h/2)/(h/2)/.55;const r=Math.hypot(u,v),th=Math.atan2(v,u);if(r>1)continue;
    const arm=Math.max(0,Math.cos(2*(th-Math.log(r+.05)*2.6)));const core=Math.exp(-r*r*18);let d=core*1.2+arm*Math.exp(-r*2.2)*.75*(.6+fbm(x*.08,y*.08,13,3)*.8)+(fbm(x*.15,y*.15,5,2)-.5)*.12;
    const i=dq(Math.min(1,d),ramp.length,x,y);if(i>0)P(x,y,ramp[i])}for(let i=0;i<60;i++){const x=R()*w|0,y=R()*h|0;P(x,y,"#ffffff")}})}
function blackHoleFrames(){const w=220,h=130;const ramp=["","#4a1406","#8a2a0a","#c84a12","#f07a20","#ffb44a","#ffe39a","#fffbe8"];
  const frame=k=>paint(w,h,P=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const cx=x-w/2,cy=y-h/2;const rr=Math.hypot(cx,cy);
      let d=0;// accretion disk
      const u=cx/100,v=cy/20,rd=Math.hypot(u,v);if(rd<1&&rd>.3&&!(rr<28&&cy<0)){const th=Math.atan2(v,u)+k*Math.PI/8;const dop=1+(-u)*.5;d=Math.pow(1-rd,.6)*dop*(.65+.55*vnoise(th*6,rd*8,4))}
      // lensed arc over the top and under the bottom
      const ring=Math.abs(rr-34)/9;if(ring<1){const top=cy<0?1:.45;d=Math.max(d,(1-ring)*top*(.8+.3*vnoise(Math.atan2(cy,cx)*5+k,1,9)))}
      if(rr<27.5)d=-1;if(rr>=27.5&&rr<29.2)d=Math.max(d,.95);
      if(d<0){P(x,y,"#000000");continue}const i=dq(Math.min(1,d),ramp.length,x,y);if(i>0)P(x,y,ramp[i])}});
  return [0,1,2,3].map(frame)}
function trillionPlanet(){const r=84;const m=cv(r*2+1,r*2+1),mg=m.getContext("2d");mg.fillStyle="#000";mg.font=`bold ${Math.round(r*1.5)}px monospace`;mg.textAlign="center";mg.textBaseline="middle";mg.fillText("$",r,r+4);const md=mg.getImageData(0,0,r*2+1,r*2+1).data;
  const inG=(x,y)=>x>=0&&y>=0&&x<=2*r&&y<=2*r&&md[(y*(2*r+1)+x)*4+3]>128;
  const ramp=["#4a3004","#7a520c","#a87a16","#d4a42a","#f4cc48","#fff0a8"];
  const s=sphere(r,ramp,{amb:.14,tex:(nx,ny,nz,x,y)=>{const px=x+r,py=y+r;if(inG(px,py))return {mul:inG(px+1,py+1)?.5:.42};if(inG(px+1,py+1)||inG(px+2,py+2))return {mul:1.35};return {add:(fbm(x*.07,y*.07,77,3)-.5)*.16+(((y+r)/9|0)%2?.03:0)}}});
  const c=cv(r*2+60,r*2+40),g=c.getContext("2d");g.drawImage(s,30,20);return c}
function coinRing(coin){const w=280,h=70;return paint(w,h,(P,x)=>{for(let i=0;i<26;i++){const a=i/26*Math.PI*2;const cx=w/2+Math.cos(a)*128,cy=h/2+Math.sin(a)*24;if(Math.sin(a)<0)continue;x.drawImage(coin,Math.round(cx-6),Math.round(cy-6))}})}
function coinRingBack(coin){const w=280,h=70;return paint(w,h,(P,x)=>{for(let i=0;i<26;i++){const a=i/26*Math.PI*2;const cx=w/2+Math.cos(a)*128,cy=h/2+Math.sin(a)*24;if(Math.sin(a)>=0)continue;x.globalAlpha=.75;x.drawImage(coin,Math.round(cx-6),Math.round(cy-6))}})}
function auroraSprite(seed,ramp,top){const w=560,h=130;return paint(w,h,P=>{for(let x=0;x<w;x++){const edge=Math.min(1,(1-Math.abs(x-w/2)/(w/2))*2.5);const base=h-24+Math.sin(x*.018+seed)*12+(fbm(x*.012,0,seed,3)-.5)*30;
  const inten=(.45+.55*fbm(x*.02,seed,seed+5,3))*edge,ray=.82+.18*Math.sin(x*.45+Math.sin(x*.07)*3);
  for(let y=0;y<h;y++){const up=base-y;if(up<-2)continue;const fall=up<0?1:Math.exp(-up/40);const v=fall*inten*ray;if(v<.06)continue;const r=up>34?top:ramp;const i=dq(v,r.length,x,y);if(i>0)P(x,y,r[i])}}})}
function kite(){const mk=f=>paint(16,36,P=>{for(let y=0;y<9;y++)for(let x=0;x<9;x++){if(Math.abs(x-4)+Math.abs(y-4)<=4)P(x+3,y,x<4?"#5ad0ff":(y<4?"#ffd23d":"#ff4f8b"))}P(7,0,"#ffffff",1,9);P(3,4,"#ffffff",9,1);
  for(let y=9;y<36;y++){const x=7+Math.round(Math.sin(y*.35+f*1.5)*2);P(x,y,"rgba(255,255,255,.8)");if(y%6===3){P(x-1,y,"#ff4f8b");P(x+1,y,"#ff4f8b")}}});return [mk(0),mk(1)]}
function partyBalloons(){return paint(26,40,P=>{const cols=[["#c0283e","#e8344e","#ff8a9a"],["#1c6cb0","#2a92dc","#a8e4ff"],["#c89a10","#ffcf4a","#fff0a0"],["#1d8a4a","#3ddc84","#b6ffd4"]];const pos=[[6,6],[16,5],[11,13],[20,13]];
  pos.forEach(([cx,cy],k)=>{for(let y=-5;y<=6;y++)for(let x=-4;x<=4;x++){const d=Math.hypot(x/4.3,y/5.6);if(d<=1)P(cx+x,cy+y,cols[k][d<.45&&x<0&&y<0?2:(d>.85?0:1)])}P(cx,cy+7,cols[k][0]);for(let y=cy+8;y<40;y++)P(cx+Math.round((13-cx)*(y-cy-8)/(32-cy)),y,"rgba(255,255,255,.7)")})})}
function helicopter(){const mk=f=>paint(48,22,P=>{const body=["#1d2433","#2c3448","#3e4a66","#5a6a8a"];for(let y=6;y<18;y++)for(let x=16;x<38;x++){const d=Math.hypot((x-27)/11,(y-12)/6);if(d<=1)P(x,y,body[dq(1-d*.6-(y-6)/22,4,x,y)])}
  P(29,8,"#8fd0ff",6,5);P(30,8,"#d8f4ff",2,2);P(2,10,"#2c3448",16,3);P(0,6,"#2c3448",3,7);P(1,5,"#c0283e",2,2);P(20,19,"#5a6a8a",16,1);P(22,18,"#5a6a8a",1,2);P(33,18,"#5a6a8a",1,2);P(26,4,"#2c3448",2,3);
  const rot=f?[[6,4],[46,4]]:[[12,4],[40,4]];P(rot[0][0],3,"#9aa6b8",rot[1][0]-rot[0][0],1);P(0,f?4:9,"#9aa6b8",1,5-(f?0:3));text(P,"$",17,9,"#ffcf4a")});return [mk(0),mk(1)]}
function earthCap(lw,rm=1.25){const R=lw*rm,h=150,w=lw;return paint(w,h,P=>{const cx=w/2,cy=R+28;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const d=Math.hypot(x-cx,y-cy);if(d>R+26)continue;
    if(d>R){const v=Math.pow(1-(d-R)/26,1.6);const i=dq(v,5,x,y);if(i>0)P(x,y,["","#16305e","#1e4a8e","#2a6ad0","#4aa0ee","#8ae0ff"][i]);continue}
    const land=fbm(x*.03,y*.06,55,4)>.56,cloud=fbm(x*.05+9,y*.09,66,3)>.6;const shade=1-(y/h)*.55;let col;
    if(cloud)col=["#9aa8c0","#d8e0ec","#ffffff"][dq(shade,3,x,y)];else if(land)col=["#2a4a1e","#3f6e2a","#6a8a3a","#a89060"][dq(shade*.9,4,x,y)];else col=["#0a2a6a","#123c8a","#1c56b0","#2a6ad0"][dq(shade,4,x,y)];
    if(d>R-2)col="#9ae4ff";P(x,y,col)}})}

export function makeSkySprites(S){
  const K={lazy:{}};
  K.bird=birds();K.goose=geese();K.tree=kiteTree();K.plane=plane();K.bag=bagBalloon();K.carpet=carpet();K.jet=jet();K.storm=stormCloud();K.bolt=bolt();
  K.sun=setSun();K.sunGlow=sunGlow();K.blimp=blimp();K.sat=satellite();K.wballoon=weatherBalloon();K.station=station();K.flag=flag();
  K.asteroid=asteroids();K.kite=kite();K.party=partyBalloons();K.heli=helicopter();K.roach=spaceRoach();K.wreck=wreckSprite();K.comet=comet();K.succ=S.succ;K.alfred=S.alfred;K.coin=S.pc;K.bar=S.pg;K.bill=S.al;K.billF=flipX(S.al);
  const cl=[["#b8c8e0","#d4e0f0","#eaf1fa","#ffffff"],["#e0a080","#f0b890","#ffd0a8","#ffe6cc"],["#a06090","#c07aa0","#e09ab8","#f8c0d0"]];
  K.cloud=[0,1,2].map(t=>[0,1,2,3,4].map(i=>cloudSprite(34+i*14,14+i*3,100+i+t*10,cl[t])));K.bigCloud=[0,1,2].map(i=>cloudSprite(150,40,300+i,cl[0]));
  K.cirrus=[0,1].map(i=>paint(120,8,P=>{for(let x=0;x<120;x++){const y=4+Math.sin(x*.05+i)*2;const v=1-Math.abs(x-60)/60;if(dq(v*.8,3,x,y|0)>0)P(x,y|0,"rgba(255,255,255,.7)");if(x%3===0&&dq(v*.5,3,x,(y|0)+1)>0)P(x,(y|0)+1,"rgba(255,255,255,.45)")}}));
  // big set pieces are drawn on first use
  const L=K.lazy;const lazy=(k,f)=>Object.defineProperty(K,k,{get(){return L[k]||(L[k]=f())}});
  lazy("moon",moonSprite);lazy("mars",marsSprite);lazy("jupiter",jupiterSprite);lazy("saturn",saturnSprite);lazy("galaxy",galaxySprite);lazy("hole",blackHoleFrames);lazy("trillion",trillionPlanet);
  lazy("ringF",()=>coinRing(S.pc));lazy("ringB",()=>coinRingBack(S.pc));
  lazy("nebula",()=>[nebula(41,["","#2a0a3a","#4a1460","#7a2490","#b040b0","#e070c8","#ffc0e8"]),nebula(52,["","#0a1a3a","#123060","#1e5090","#3a80c0","#70b8e8","#d0f0ff"]),nebula(63,["","#3a0a10","#6a1420","#a02a30","#d85a3a","#f8a060","#fff0c0"])]);
  lazy("goldNeb",()=>nebula(88,["","#3a2604","#6a4608","#a8740e","#e0aa24","#ffe080","#fff8d8"]));
  lazy("aurora",()=>{const gr=["","rgba(40,200,120,.18)","rgba(60,220,140,.34)","rgba(80,235,160,.55)","#7af0b4","#d8ffec"];return [auroraSprite(1,gr,["","rgba(150,90,230,.12)","rgba(170,110,240,.22)","rgba(200,140,255,.34)","rgba(220,180,255,.5)","#f0e0ff"]),auroraSprite(2,gr,["","rgba(230,90,190,.12)","rgba(240,110,200,.22)","rgba(250,140,215,.34)","rgba(255,180,230,.5)","#ffe0f4"])]});
  K.planets=[[22,["#1a2a5a","#2a4a8a","#3a6ac0","#6a9ae0","#a8d0ff"]],[16,["#3a1a4a","#5a2a70","#8a4aa0","#b07ad0","#dab0f0"]],[12,["#2a4a2a","#3a6a3a","#5a9a4a","#8ac86a","#c0f09a"]],[18,["#4a3a1a","#7a5a2a","#a8803a","#d0a85a","#f0d890"]]].map(([r,ramp],i)=>sphere(r,ramp,{tex:(nx,ny,nz,x,y)=>({add:(fbm(x*.15,y*.3,200+i,2)-.5)*.35})}));
  return K;
}

export function makeLandmarks(){
  const R=rng(1234),L=[];const add=(a,k,x,p=1,e={})=>L.push({a,k,x,p,v:(R()*8)|0,...e});
  const side=()=>R()<.5?.05+R()*.28:.67+R()*.28,any=()=>.06+R()*.88;
  // 1 rooftops
  add(420,"heli",.6,.95);
  for(let a=60;a<600;a+=20+R()*12){const r=R();add(a,r<.35?"flock":r<.52?"kite":r<.66?"party":r<.8?"bill":r<.9?"heli":"cloud",side(),.9+R()*.12,{t:0})}
  // 2 low clouds
  add(900,"bag",.2,.95);add(1150,"plane",.5,.95);add(1350,"carpet",.78,.95);add(1650,"bag",.82,.95);
  for(let a=620;a<1800;a+=22+R()*14){const r=R();add(a,r<.42?"cloud":r<.56?"plane":r<.7?"bag":r<.78?"carpet":r<.9?"flock":"bill",r<.42?any():side(),.85+R()*.2,{t:0})}
  for(let a=1000;a<1420;a+=10+R()*6)add(a,"bigcloud",R()*1.1-.05,.97+R()*.06);
  // 3 high clouds (the 45 cloud mansions live here, drawn by the world)
  add(2600,"storm",.7,.92);
  for(let a=1820;a<3400;a+=24+R()*14){const r=R();add(a,r<.35?"cirrus":r<.6?"jet":r<.72?"storm":r<.88?"cloud":"bill",side(),.85+R()*.2,{t:0})}
  // 4 sunset
  add(4300,"sunset",.74,.4);add(3700,"blimp",.24,.9);add(4800,"blimp",.7,.9);
  for(let a=3420;a<5200;a+=24+R()*14){const r=R();add(a,r<.35?"geese":r<.6?"cloud":r<.72?"blimp":r<.85?"jet":"bill",side(),.82+R()*.2,{t:r<.6&&r>=.35?(R()<.5?1:2):1})}
  // 5 twilight
  for(let a=5300;a<7400;a+=170+R()*60)add(a,"aurora",R()*.6+.2,.7,{t:(R()*2)|0});
  for(let a=5220;a<7500;a+=24+R()*14){const r=R();add(a,r<.4?"wballoon":r<.6?"sat":r<.75?"comet":r<.88?"bar":"cloud",side(),.85+R()*.2,{t:2})}
  // 6 edge of space (the earth curve is drawn by the world under this band)
  add(8800,"station",.3,.9);add(10000,"station",.72,.9);
  for(let a=7520;a<10500;a+=24+R()*14){const r=R();add(a,r<.45?"sat":r<.62?"comet":r<.8?"bar":r<.9?"succ":"roach",side(),.85+R()*.2)}
  // 7 the moon
  add(12400,"moon",.66,.5);
  for(let a=10520;a<14500;a+=24+R()*14){const r=R();add(a,r<.3?"sat":r<.5?"asteroid":r<.65?"comet":r<.8?"roach":r<.92?"succ":"bar",side(),.85+R()*.2)}
  // 8 solar system
  add(15600,"mars",.25,.55);add(19500,"jupiter",.28,.55);add(19560,"wreck",.68,.85);add(23500,"saturn",.62,.55);
  for(let a=17200;a<18200;a+=7+R()*5)add(a,"asteroid",R(),.75+R()*.3);
  for(let a=14520;a<26000;a+=22+R()*14){const r=R();add(a,r<.16?"planet":r<.36?"roach":r<.52?"succ":r<.8?"asteroid":r<.9?"comet":"bar",side(),r<.16?.55+R()*.15:.85+R()*.2)}
  // 9 deep space
  for(let a=26300;a<41500;a+=210+R()*110)add(a,"nebula",any(),.5,{v:(R()*3)|0});
  add(34000,"galaxy",.5,.5);
  for(let a=26020;a<42000;a+=22+R()*14){const r=R();add(a,r<.25?"comet":r<.45?"roach":r<.6?"succ":r<.85?"asteroid":"planet",side(),r>.85?.55:.85+R()*.2)}
  // 10 the edge
  add(45500,"hole",.5,.55);add(53000,"trillion",.5,.5);
  for(let a=56000;a<220000;a+=240+R()*120)add(a,"goldneb",any(),.5);
  for(let a=42020;a<220000;a+=20+R()*14){if(Math.abs(a-45500)<500||Math.abs(a-53000)<700)continue;const r=R();add(a,r<.3?"coinf":r<.5?"barf":r<.62?"comet":r<.75?"roach":r<.87?"succ":"asteroid",side(),.85+R()*.2)}
  return L.sort((a,b)=>a.a-b.a);
}

// draw on the low-res sky canvas. w=World
export function drawSky(w,now){
  const {g,lw,lh,PX}=w,K=w.K;g.imageSmoothingEnabled=false;
  const at=(img,x,y)=>g.drawImage(img,Math.round(x-img.width/2),Math.round(y-img.height/2));
  const t=now/1000,cam=w.cam,sx=w.camX||0;
  // edge of space: earth curve sinking below as you climb
  {const RM=[9,5.5,3.6,2.5,1.8,1.25];if(!w.earthF||w.earthLw!==lw){w.earthF=[];w.earthLw=lw}
   if(cam>2500&&w.earthF.length<RM.length)w.earthF.push(earthCap(lw,RM[w.earthF.length]));
   if(cam>5600&&cam<12500){while(w.earthF.length<RM.length)w.earthF.push(earthCap(lw,RM[w.earthF.length]));let img,y;
    if(cam<7400){const e=(cam-5600)/1800,ee=e*e*(3-2*e);img=w.earthF[Math.min(5,Math.floor(ee*6))];y=lh-img.height*1.05*ee}
    else{img=w.earthF[5];const k=(cam-7400)/5100;y=lh-img.height*(1-k)*1.05+k*60}
    if(y<lh)g.drawImage(img,0,Math.round(y))}}
  // binary search the first visible landmark
  const span=(lh*PX/w.SC)/.4+200,lo=cam-span,hi=cam+span;let i=0,j=w.L.length;while(i<j){const m=(i+j)>>1;if(w.L[m].a<lo)i=m+1;else j=m}
  for(;i<w.L.length;i++){const m=w.L[i];if(m.a>hi)break;if(m.skip)continue;const y=w.ys(m.a,m.p)/PX;if(y<-140||y>lh+140)continue;const x=m.x*lw-sx*m.p*.25,ph=m.a*.013;
    switch(m.k){
      case "flock":for(let q=0;q<4;q++)at(K.bird[((now/150|0)+q)%2],x+q*10+Math.round(Math.sin(t+q+ph)*2),y+(q%2)*5);break;
      case "bill":at(((now/400+m.v)|0)%2?K.bill:K.billF,x,y+Math.round(Math.sin(t*2+ph)*2));break;
      case "bar":at(K.bar,x,y+Math.round(Math.sin(t+ph)*2));break;
      case "coinf":at(K.coin,x,y+Math.round(Math.sin(t*1.5+ph)*2));break;
      case "barf":at(K.bar,x,y+Math.round(Math.sin(t*1.2+ph)*2));break;
      case "cloud":at(K.cloud[m.t||0][m.v%5],x,y);break;
      case "bigcloud":at(K.bigCloud[m.v%3],x,y);break;
      case "cirrus":at(K.cirrus[m.v%2],x,y);break;
      case "plane":{const dx=((t*22+m.a)%(lw+120))-60;const img=m.v%2?flipX_(w,K.plane):K.plane;at(img,m.v%2?lw-dx:dx,y);break}
      case "kite":at(K.kite[(now/300+m.v|0)%2],x+Math.round(Math.sin(t*.7+ph)*3),y);break;
      case "party":at(K.party,x+Math.round(Math.sin(t*.6+ph)*2),y+Math.round(Math.sin(t+ph)*2));break;
      case "heli":{const dx=x+Math.sin(t*.4+ph)*30;at(K.heli[(now/60|0)%2],dx,y+Math.round(Math.sin(t*1.3)*2));break}
      case "bag":at(K.bag,x+Math.round(Math.sin(t*.5+ph)*3),y+Math.round(Math.sin(t*.8+ph)*2));break;
      case "carpet":{const yy=y+Math.round(Math.sin(t*2+ph)*2);at(K.carpet[(now/140|0)%4],x,yy+10);at(K.alfred[(now/300|0)%2],x,yy-2);break}
      case "jet":{const dx=((t*60+m.a*3)%(lw+200))-100;g.fillStyle="rgba(255,255,255,.55)";g.fillRect(Math.round(dx-90),Math.round(y),90,1);g.fillStyle="rgba(255,255,255,.3)";g.fillRect(Math.round(dx-60),Math.round(y+1),60,1);at(K.jet,dx+5,y);break}
      case "storm":{at(K.storm,x,y);if((now+m.a*97)%2600<140){at(K.bolt,x-8+(m.v%3)*9,y+20)}g.fillStyle="rgba(160,180,230,.55)";for(let q=0;q<10;q++){const rx=x-34+q*7,ry=y+12+((now/40+q*13)%20);g.fillRect(Math.round(rx),Math.round(ry),1,3)}break}
      case "sunset":{at(K.sunGlow,x,y);at(K.sun,x,y);break}
      case "blimp":at(K.blimp,x+Math.round(Math.sin(t*.25+ph)*14),y);break;
      case "geese":for(let q=0;q<7;q++){const s=q-3;at(K.goose[((now/220|0)+q)%2],x+s*12,y+Math.abs(s)*5)}break;
      case "aurora":{const img=K.aurora[m.t||0],h=img.height;g.globalAlpha=.85+.15*Math.sin(t*.9+ph);for(let c=0;c<img.width;c+=2){const dy=Math.round(Math.sin(c*.015+t*.6)*5);g.drawImage(img,c,0,2,h,Math.round(x-img.width/2+c),Math.round(y-h/2+dy),2,h)}g.globalAlpha=1;break}
      case "wballoon":at(K.wballoon,x,y+Math.round(Math.sin(t+ph)*3));break;
      case "sat":at(K.sat[(now/700+m.v|0)%2],x+Math.round(Math.sin(t*.3+ph)*6),y);break;
      case "station":{at(K.station,x,y);if((now/500|0)%2){g.fillStyle="#ff5a6e";g.fillRect(Math.round(x),Math.round(y-20),1,1)}break}
      case "comet":{const dx=((t*40+m.a*5)%(lw+160))-80;at(K.comet[(now/200|0)%2],dx,y);break}
      case "moon":{K.moonC=K.moonC||moonWithBase(K.moon);at(K.moonC,x,y-15);if((now/600|0)%2)g.fillRect(0,0,0,0);break}
      case "mars":at(K.mars,x,y);break;
      case "jupiter":at(K.jupiter,x,y);break;
      case "saturn":at(K.saturn,x,y);break;
      case "wreck":{at(K.wreck,x+Math.round(Math.sin(t*.3)*3),y);if((now/300|0)%3===0){g.fillStyle="#ffe14a";g.fillRect(Math.round(x-2),Math.round(y-9),1,1);g.fillStyle="#ff8a2a";g.fillRect(Math.round(x+1),Math.round(y-7),1,1)}break}
      case "planet":at(K.planets[m.v%4],x,y);break;
      case "asteroid":at(K.asteroid[m.v%3][((now/260)+m.v|0)%4],x,y);break;
      case "roach":at(K.roach[(now/180|0)%2],x,y+Math.round(Math.sin(t*1.4+ph)*3));break;
      case "succ":{const yy=y+Math.round(Math.sin(t*1.5+ph)*3);at(K.succ[(now/250|0)%4],x,yy);g.fillStyle=(now/90|0)%2?"#ffb020":"#ffe14a";g.fillRect(Math.round(x-3),Math.round(yy+10),2,2+(now/90|0)%2);g.fillRect(Math.round(x+1),Math.round(yy+10),2,2+((now/90|0)+1)%2);break}
      case "nebula":{const n=K.nebula[m.v%3];at(n.base,x,y);g.globalAlpha=.25+.25*Math.sin(t*.8+ph);at(n.glow,x,y);g.globalAlpha=1;break}
      case "galaxy":at(K.galaxy,x,y);break;
      case "goldneb":{const n=K.goldNeb;at(n.base,x,y);g.globalAlpha=.25+.25*Math.sin(t*.8+ph);at(n.glow,x,y);g.globalAlpha=1;break}
      case "hole":at(K.hole[(now/220|0)%4],x,y);break;
      case "trillion":{at(K.ringB,x,y+10);at(K.trillion,x,y);at(K.ringF,x,y+10);if((now/260|0)%4===0){g.fillStyle="#fffbe8";g.fillRect(Math.round(x-40+(now/31%80)),Math.round(y-50+(now/47%90)),1,1)}break}
    }
  }
}
function flipX_(w,img){w._flip=w._flip||new Map();if(!w._flip.has(img))w._flip.set(img,flipX(img));return w._flip.get(img)}

// make sure the big landmark of the band you land in is on screen when you land
const SMALL=new Set(["planet","roach","succ","asteroid","comet","bar","sat","coinf","barf","geese","blimp","cloud","jet","goldneb","nebula"]);
const POIS=[["sunset",3400,5200,.8],["moon",10500,14500,.83],["mars",14500,17000,.17],["jupiter",17000,21500,.16],["saturn",21500,26000,.83],["galaxy",30000,42000,.18],["hole",42000,49000,.17],["trillion",49000,60000,.83]];
export function resetPOI(w){for(const m of w.L){m.skip=false;if(m.a0!==undefined){m.a=m.a0;m.x=m.x0}}w.L.sort((a,b)=>a.a-b.a)}
export function biasPOI(w,target,startCam){const H=w.H,SC=w.SC;let moved=false;
  for(const [k,lo,hi,x] of POIS){if(target<lo||target>=hi)continue;const m=w.L.find(q=>q.k===k);if(!m)continue;
    if(m.a0===undefined){m.a0=m.a;m.x0=m.x}
    const seenNow=Math.abs(m.a-startCam)*SC*m.p<H*.9,ya=target+(H*w.AN-H*.42)/(SC*m.p);
    if(Math.abs(m.a-ya)*SC*m.p<H*.3||seenNow)continue;
    const d=ya-m.a;m.a=ya;m.x=x;moved=true;
    for(const q of w.L){if(q===m||!SMALL.has(q.k))continue;if(Math.abs((q.a-target)*q.p-(ya-target)*m.p)*SC<H*.3&&Math.abs(q.x-x)<.22)q.skip=true}
    if(k==="jupiter"){const wr=w.L.find(q=>q.k==="wreck");if(wr){if(wr.a0===undefined){wr.a0=wr.a;wr.x0=wr.x}wr.a+=d;wr.x=x<.5?.7:.3}}}
  if(moved)w.L.sort((a,b)=>a.a-b.a)}
