import {paint,rng,dq,text,textW} from "./pix.js";

const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return"#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")};
const HAZE="#a9c9ec";

function roof(P,x,y,w,rh,pal,R){const [hi,mid,lo,dk]=pal;
  for(let i=0;i<rh;i++){const s=Math.round(i*(w/2)/rh),ww=w-2*s;if(ww<=0)break;const yy=y-i;
    for(let k=0;k<ww;k++){const xx=x+s+k,edge=k<1||k>=ww-1;const v=.35+.5*(k/ww)*(i%2?.9:1);P(xx,yy,edge?dk:[hi,mid,lo][dq(1-v,3,xx,yy)])}}
  for(let k=-1;k<=w;k++)P(x+k,y+1,dk)}

function win(P,x,y,w,h,lit,fr="#f4efe4"){P(x-1,y-1,fr,w+2,h+2);P(x,y,lit?"#ffe28a":"#5d7396",w,h);if(lit)P(x,y,"#fff4c4",w,1);else P(x,y,"#8fa8c8",Math.max(1,w-2),1);
  P(x+(w>>1),y,fr,1,h);P(x,y+(h>>1),fr,w,1);P(x-1,y+h+1,mix(fr,"#000000",.25),w+2,1)}

function door(P,x,y,h,col,plaque){P(x-1,y-1,"#efe6d4",7,h+1);P(x,y,col,5,h);P(x,y,mix(col,"#ffffff",.15),5,1);P(x+1,y+2,mix(col,"#000000",.2),3,3);P(x+1,y+h-4,mix(col,"#000000",.2),3,2);P(x+4,y+(h>>1),"#e8c050");P(x-2,y+h,"#9a948a",9,1);
  if(plaque){P(x+7,y+2,"#7a5a10",3,3);P(x+7,y+2,"#ffcf4a",2,2);P(x+7,y+2,"#fff3b8")}}

function fence(P,x,by,w,col="#f4efe4"){P(x,by-3,col,w,1);for(let k=0;k<w;k+=3){P(x+k,by-5,col,1,5)}P(x,by-1,mix(col,"#000000",.2),w,1)}

const ROOFS=[["#8a5a6a","#6e4a58","#563a46","#3a2630"],["#6a5a8a","#544870","#423858","#2c2440"],["#5a6e8a","#46586e","#364558","#24303c"],["#8a6a4a","#6e543a","#58432e","#3a2c1e"],["#8a4a4a","#6e3a3a","#582e2e","#3a1e1e"]];
const WALLS=["#e9dcc4","#d9c9e4","#cfe0ec","#ece4c4","#e4cfc4","#d6e6d0"];

function houseAt(P,x,by,type,R,o){const wall=o.wall,rp=o.roof,hz=o.haze||0,H=c=>hz?mix(c,HAZE,hz):c;const rpz=rp.map(H);
  let w,h;if(type===0){w=32;h=26}else if(type===1){w=38;h=16}else{w=46;h=22}
  const top=by-h;const wl=H(wall),ws=H(mix(wall,"#5a4a5a",.25));
  // walls with siding lines and a shaded right edge
  P(x,top,wl,w,h);for(let yy=top+2;yy<by;yy+=3)P(x,yy,H(mix(wall,"#7a6a7a",.12)),w,1);P(x+w-3,top,ws,3,h);P(x,by-1,H(mix(wall,"#3a2a3a",.35)),w,1);
  if(R()<.6&&type!==1){const cx=x+Math.round(w*.7);P(cx,top-14,H("#8a5a4a"),4,10);P(cx-1,top-15,H("#5a3a2e"),6,2)}
  roof(P,x-3,top-1,w+6,type===1?9:12,rpz,R);
  if(hz>.3){for(let k=3;k<w-4;k+=7)P(x+k,top+4,R()<.5?H("#ffe28a"):H("#7a8fb0"),3,3);return w}
  const lit=()=>R()<.45;
  if(type===0){win(P,x+4,top+3,6,6,lit());win(P,x+w-11,top+3,6,6,lit());win(P,x+4,top+14,6,6,lit());door(P,x+w-12,by-11,11,o.door,o.plaque)}
  else if(type===1){P(x+2,top-1,H("#efe6d4"),w-4,1);win(P,x+4,top+4,7,6,lit());win(P,x+w-12,top+4,7,6,lit());door(P,x+17,by-11,11,o.door,o.plaque);P(x+14,top+1,"#efe6d4",1,h-1);P(x+25,top+1,"#efe6d4",1,h-1)}
  else{win(P,x+3,top+4,6,6,lit());win(P,x+w-9,top+4,6,6,lit());door(P,x+12,by-11,11,o.door,o.plaque);door(P,x+w-18,by-11,11,o.door2||o.door,o.plaque);P(x+(w>>1),top,ws,1,h)}
  return w}

function hedge(P,x,by,w){for(let k=0;k<w;k++){const hh=3+((k*7)%3);for(let j=0;j<hh;j++)P(x+k,by-1-j,["#2b6534","#3a8040","#57a04a"][dq(j/hh*.9+((k+j)%2)*.1,3,x+k,j)])}}

function mailbox(P,x,by){P(x+2,by-8,"#5a4a3a",1,8);P(x,by-11,"#3a4a6a",5,3);P(x,by-11,"#5a6a8a",5,1);P(x+5,by-12,"#d9364a",1,3)}

function realtorSign(P,x,by){const w=36;P(x+3,by-22,"#6b4426",2,22);P(x+w-5,by-22,"#6b4426",2,22);P(x,by-24,"#4a2e18",w,2);
  P(x+1,by-21,"#2a5a3a",w-2,12);P(x+2,by-20,"#f4efe4",w-4,10);text(P,"45 OF 45",x+((w-textW("45 OF 45"))>>1),by-19,"#1a3a2a");
  P(x+3,by-8,"#c8242e",w-6,7);P(x+3,by-8,"#e8445a",w-6,1);text(P,"SOLD",x+((w-textW("SOLD"))>>1),by-7,"#ffffff")}

function shop(P,x,by,w,name,R,pal){const h=30,top=by-h,wall=pal[0];
  P(x,top,wall,w,h);for(let yy=top+2;yy<by;yy+=4)for(let k=(yy/4|0)%2?0:3;k<w;k+=6)P(x+k,yy,mix(wall,"#000000",.12),5,1);
  P(x-1,top-3,mix(wall,"#000000",.35),w+2,3);P(x-1,top-3,mix(wall,"#ffffff",.2),w+2,1);
  const sw=textW(name)+6,sx=x+((w-sw)>>1);P(sx,top+1,"#1a1a24",sw,9);P(sx+1,top+2,pal[2],sw-2,7);text(P,name,sx+3,top+3,"#ffffff","#1a1a24");
  const ay=top+11;for(let k=0;k<w+2;k++){const c=((k/4|0)%2)?pal[1]:"#f4efe4";P(x-1+k,ay,c,1,4);if(k%4<2)P(x-1+k,ay+4,c,1,1)}
  P(x+3,ay+6,"#2a3040",w-16,by-ay-7);P(x+4,ay+7,"#8fb8d8",w-18,by-ay-9);for(let k=0;k<w-18;k+=5)P(x+4+k,by-6,R()<.5?"#ffcf4a":"#e8445a",3,3);P(x+4,ay+7,"#c8e0f0",w-18,1);
  door(P,x+w-11,by-13,13,"#5a3a2e",false)}

export function streetRow(lw,variant,noBack){const W=lw+80,H=48,R=rng(variant==="c"?919:313);
  return paint(W,H,P=>{const by=H;
    if(variant==="c"){
      // back row of hazy houses so the shops sit in a town
      let x=-6;while(x<W){const t=(R()*3)|0;x+=houseAt(P,x,by-8,t,R,{wall:WALLS[(R()*6)|0],roof:ROOFS[(R()*5)|0],door:"#6b4426",haze:.55})+4}
      const names=[["PAWN SHOP",["#d8c8a8","#c8242e","#2a6a3a"]],["PROP RENTAL",["#c8d8e4","#2a5a9a","#8a3a8a"]],["DOLLAR STORE",["#e4dcb8","#2a8a4a","#2a8a4a"]],["CHECKS CASHED",["#e0c8c8","#c8242e","#c8242e"]],["TOKEN SHOP",["#d0c8e4","#6a4a9a","#c8941a"]]];
      x=0;let i=0;while(x<W){const [n,p]=names[i%names.length];const w=Math.max(52,textW(n)+14);shop(P,x,by,w,n,R,p);x+=w+3;i++}
      return}
    // back row: smaller, hazy, peeking over the front row (skipped when a backdrop is drawn behind)
    let x=-10;if(noBack)x=W;while(x<W){const t=(R()*3)|0;x+=houseAt(P,x,by-9,t,R,{wall:WALLS[(R()*6)|0],roof:ROOFS[(R()*5)|0],door:"#6b4426",haze:.5})+2+((R()*6)|0)}
    // front row
    x=-4;let n=0;while(x<W){const t=[0,1,2,0,1][n%5];const w=houseAt(P,x,by,t,R,{wall:WALLS[(R()*6)|0],roof:ROOFS[(R()*5)|0],door:["#6b4426","#3a5a8a","#8a2e3a","#2e5a3a"][(R()*4)|0],plaque:variant==="b"});
      const gap=6+((R()*5)|0);if(R()<.5)fence(P,x+w+1,by,gap-1);else hedge(P,x+w+1,by,gap-1);if(R()<.4)mailbox(P,x+w-2,by);x+=w+gap;n++}
    if(variant==="b"){realtorSign(P,Math.round(W*.74),by)}
  })}

// the new garage shell (siding, roof, trim). door opening is cut out so the room shows through
export function garageShell(snow){const w=88,h=36,rh=10,W=w+8,H=h+rh+2;return paint(W,H,P=>{const x=4,by=H,top=by-h;
  const base="#d6c39a",line="#bba77c",hi="#eadab4",sh="#b39e74";
  P(x,top,base,w,h);for(let yy=top+2;yy<by;yy+=3)P(x,yy,line,w,1);for(let yy=top;yy<by;yy+=3)P(x,yy,hi,w,1);
  P(x,top,"#f2ead6",2,h);P(x+w-2,top,"#f2ead6",2,h);P(x+w-6,top,sh,4,h);
  // roof: low gable with shingles
  const pal=["#8a5240","#734232","#5c3426","#3a2018"];for(let i=0;i<rh;i++){const s=Math.round(i*((w+8)/2-6)/rh),ww=w+8-2*s;for(let k=0;k<ww;k++){const xx=s+k,yy=top-1-i;P(xx,yy,k<1||k>=ww-1?pal[3]:pal[dq(.3+((xx+i*2)%6<3?.25:0)+i/rh*.3,3,xx,yy)])}}
  P(0,top,pal[3],w+8,1);P(0,top+1,"#5a3a2a",w+8,1);
  if(snow){for(let i=0;i<rh;i++){const s2=Math.round(i*((w+8)/2-6)/rh),ww=w+8-2*s2,yy=top-1-i;P(s2,yy,"#f4f8ff",2,1);P(s2+ww-2,yy,"#f4f8ff",2,1);if(i>=rh-2)P(s2,yy,"#f4f8ff",ww,1);else if(i%3===0)for(let k=2;k<ww-2;k+=5)P(s2+k,yy,"#e4ecf8",2,1)}P(0,top-1,"#f4f8ff",w+8,1);for(let k=1;k<w+6;k+=4)P(k,top+1,"#cfe6ff",1,(k*3)%3+1)}
  // door frame + opening (cleared)
  const dx=x+12,dw=50,dh=28;P(dx-2,by-dh-2,"#8a7a5a",dw+4,dh+2);P(dx-1,by-dh-1,"#a8946a",dw+2,1);
  // side window frame (the sprinkler man's window)
  P(x+70,by-27,"#f2ead6",12,10);
  // wall lamp
  P(x+5,by-24,"#3a3a3a",3,1);P(x+5,by-23,"#ffe28a",3,3);P(x+5,by-20,"#3a3a3a",3,1)})}
export const GARAGE={x:4,w:88,h:36,rh:10,dx:16,dw:50,dh:28};

// the room behind the garage door: his streaming setup, drawn every frame (things blink)
export function drawSetup(R,g,S,x,by,now,dw,dh){const t=now/1000,top=by-dh;
  // wood wall + floor
  R(x,top,dw,dh,"#3a2618");for(let k=0;k<dw;k+=6){R(x+k,top,1,dh,"#2c1c10");R(x+k+3,top,1,dh,"#45301e")}R(x,by-4,dw,4,"#2a2430");R(x,by-4,dw,1,"#3e3648");
  // christmas lights along the top
  for(let k=1;k<dw-1;k+=3){const sag=Math.round(Math.sin(k/dw*Math.PI*3)*1.2)+2;R(x+k,top+sag-1,1,1,"#1a1a1a");const on=((k+(t*3|0))%4)!==0;R(x+k,top+sag,1,1,on?["#ff4a5a","#4aff8a","#ffd84a","#4ab8ff"][(k/3|0)%4]:"#3a2a2a")}
  // cardboard boxes stacked right
  R(x+dw-9,by-12,8,8,"#b08850");R(x+dw-9,by-12,8,1,"#c8a068");R(x+dw-6,by-12,1,8,"#8a6a3a");R(x+dw-8,by-18,6,6,"#a07a44");R(x+dw-8,by-18,6,1,"#c09060");R(x+dw-5,by-18,1,6,"#7a5a30");
  // training dummy (left)
  const dX=x+3;R(dX+3,by-6,1,2,"#6b4426");R(dX+1,by-4,5,1,"#4a2e18");R(dX+1,by-17,5,11,"#c8a878");R(dX+1,by-17,1,11,"#e0c49a");R(dX+5,by-17,1,11,"#a8885a");R(dX+1,by-12,5,1,"#8a6a3a");
  R(dX+2,by-22,3,1,"#c8a878");R(dX+1,by-21,5,4,"#c8a878");R(dX+2,by-21,1,1,"#e0c49a");R(dX+3,by-14,1,1,"#c8242e");R(dX+2,by-9,3,1,"#3a2a1a");
  // ring light on a stand
  const rX=x+36,rY=by-22;R(rX+3,rY+7,1,by-4-(rY+7),"#2a2a2a");R(rX+1,by-5,5,1,"#2a2a2a");for(let a=0;a<16;a++){const ang=a/16*Math.PI*2;R(rX+3+Math.round(Math.cos(ang)*3),rY+3+Math.round(Math.sin(ang)*3),1,1,"#fff8e0")}R(rX+3,rY+3,1,1,"#3a2a1a");
  // desk
  const dX2=x+12,dY=by-11;R(dX2,dY,22,2,"#7a5232");R(dX2,dY,22,1,"#9a6a42");R(dX2+1,dY+2,1,7,"#5a3a22");R(dX2+20,dY+2,1,7,"#5a3a22");
  // monitor showing the stream
  const mX=dX2+9,mY=dY-9;R(mX,mY,12,8,"#14141a");R(mX+1,mY+1,10,6,"#6a3ab0");R(mX+1,mY+1,4,3,"#2a1a4a");R(mX+2,mY+2,2,1,"#e8c49a");
  for(let k=0;k<3;k++){const off=((t*2|0)+k)%4;R(mX+6,mY+2+k*1.5|0,2+off,1,["#c8b8ff","#ffffff","#9ae0ff"][k])}R(mX+5,mY+8,2,1,"#14141a");
  // pc tower with rgb
  const hue=(t*90)%360;R(dX2+23,by-12,5,8,"#1a1a22");R(dX2+24,by-11,1,6,`hsl(${hue},90%,60%)`);R(dX2+26,by-11,1,6,`hsl(${(hue+120)%360},90%,60%)`);R(dX2+23,by-12,5,1,"#2e2e3a");
  // keyboard glow
  R(dX2+8,dY-1,7,1,`hsl(${(hue+60)%360},80%,65%)`);
  // gaming chair + licky (from the side, facing the monitor)
  const cX=dX2+2,bob=Math.round(Math.sin(t*5)*.5);R(cX,by-18,3,10,"#1a1a22");R(cX,by-18,3,1,"#c8242e");R(cX,by-9,8,2,"#1a1a22");R(cX+4,by-7,1,3,"#2a2a2a");R(cX+2,by-4,5,1,"#2a2a2a");
  // licky: black hoodie, dark hair, glasses
  R(cX+3,by-15+bob,5,6,"#1c1c24");R(cX+3,by-15+bob,1,6,"#2a2a34");R(cX+7,by-13+bob,3,1,"#1c1c24");R(cX+9,by-12+bob,1,1,"#e0b48a");
  R(cX+3,by-21+bob,5,6,"#e0b48a");R(cX+2,by-22+bob,6,2,"#2a1a12");R(cX+2,by-20+bob,2,3,"#2a1a12");R(cX+6,by-19+bob,2,1,"#14141a");R(cX+7,by-19+bob,1,1,"#9ae0ff");
  R(cX+5,by-10,4,2,"#2a2a3a");
}

// replacements for the kite tree
export function spotSprites(){
  const lamp=paint(26,46,P=>{P(4,6,"#3a3e48",2,40);P(5,6,"#5a5e68",1,40);P(2,44,"#2a2e38",6,2);for(let k=0;k<10;k++)P(6+k,5-Math.round(Math.sin(k/9*Math.PI/2)*3),"#3a3e48",1,2);P(14,4,"#2a2e38",7,2);P(15,6,"#ffe28a",5,2);P(16,8,"#fff4c4",3,1)});
  const line=(P,x0,y0,x1,y1,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)P(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),c)};
  const bike=paint(28,16,P=>{const wheel=(cx,cy)=>{for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const d=Math.hypot(x,y);if(d>4.4&&d<5.6)P(cx+x,cy+y,"#1a1a22");else if(d>3.6&&d<=4.4)P(cx+x,cy+y,(x+y)<0?"#d8dee8":"#9aa0aa")}
      for(let k=0;k<4;k++){const g=k/4*Math.PI;line(P,cx-Math.round(Math.cos(g)*3),cy-Math.round(Math.sin(g)*3),cx+Math.round(Math.cos(g)*3),cy+Math.round(Math.sin(g)*3),"#7a808a")}P(cx,cy,"#e8e8f0")};
    wheel(6,10);wheel(21,10);const fr="#d9364a",frh="#ff6a7a";
    line(P,6,10,10,4,fr);line(P,6,10,13,10,fr);line(P,13,10,10,4,fr);line(P,10,4,18,4,fr);line(P,13,10,18,5,fr);line(P,18,3,21,10,fr);P(11,4,frh,6,1);
    P(8,2,"#1a1a22",5,1);P(9,3,"#4a4a52",1,1);line(P,18,3,19,1,"#4a4a52");P(19,1,"#1a1a22",3,1);P(12,10,"#4a4a52",3,1);P(14,11,"#1a1a22",2,1)});
  const mbox=paint(30,32,P=>{const bd="#24304a",bm="#344466",bh="#4a5e88";
    P(10,13,"#5a4a3a",3,19);P(11,13,"#7a6a4a",1,19);P(8,31,"#4a3a2a",7,1);
    for(let y=0;y<10;y++)for(let x=0;x<18;x++){if(y<3&&Math.hypot((x-8.5)/8.5,(y-3)/3)>1)continue;P(2+x,3+y,y===0||x===0?bh:x>14?bd:bm)}P(2,13,bd,18,1);
    P(18,4,"#1a2236",2,9);P(19,7,"#c8c8d0",1,2);
    P(21,0,"#d9364a",2,8);P(21,0,"#d9364a",5,3);P(22,1,"#ff6a7a",3,1);
    const env=(x,y,w,h,red)=>{P(x,y,"#f4efe4",w,h);P(x,y,"#ffffff",w,1);P(x,y+h-1,"#c8c0b0",w,1);if(red)P(x+1,y+1,"#c8242e",w-2,1)};
    env(14,5,7,4,true);env(15,9,8,3,false);env(13,2,6,3,true);
    env(0,28,9,4,true);env(19,27,10,5,false);P(20,29,"#c8242e",8,1);env(13,29,6,3,true)});
  const keep=paint(36,14,P=>{P(17,6,"#6b4426",2,8);P(0,0,"#4a2e18",36,7);P(1,1,"#f4efe4",34,5);text(P,"KEEP OFF",1+((34-textW("KEEP OFF"))>>1),1,"#c8242e")});
  const stand=paint(40,36,P=>{P(2,10,"#6b4426",2,26);P(36,10,"#6b4426",2,26);for(let k=0;k<40;k++){const c=((k/4|0)%2)?"#d9364a":"#f4efe4";P(k,8,c,1,4);if(k%4<2)P(k,12,c,1,1)}P(0,7,"#8a2e3a",40,1);
    P(4,0,"#1a1a24",32,8);P(5,1,"#ffcf4a",30,6);P(5,1,"#fff0a0",30,1);text(P,"RAYMAN",5+((30-textW("RAYMAN"))>>1),2,"#5a3408");
    P(3,24,"#c79a5a",34,3);P(3,24,"#e0b878",34,1);P(4,27,"#a8784a",32,9);for(let k=4;k<36;k+=4)P(k,27,"#8a5e36",1,9);P(6,28,"#f4efe4",28,7);text(P,"999,999",6+((28-textW("999,999"))>>1),29,"#1a3a2a");
    P(26,20,"#3a6a4a",8,4);P(27,21,"#5ab07a",6,1);P(10,21,"#2a2a3a",6,3);P(11,20,"#ffcf4a",4,1)});
  return {lamp,bike,mbox,keep,stand}}

// drawn each frame: the chosen thing in the tree's spot
export function drawSpot(R,g,K,kind,x,by,now,state={}){const t=now/1000;
  if(kind==="bike"){g.drawImage(K.lamp,x+10,by-46);g.drawImage(K.bike,x-8,by-16);return}
  if(kind==="mailbox"){g.drawImage(K.mbox,x+4,by-32);return}
  if(kind==="sprinkler"){const st=state;const dt=Math.min(.05,st.last?(now-st.last)/1000:.016);st.last=now;st.d=st.d||[];st.wet=st.wet||[];
    // lawn with tufts and wet patches
    R(x-6,by-3,56,3,"#3a8040");R(x-6,by-3,56,1,"#57a04a");for(let k=-6;k<50;k+=2)R(x+k,by-4-((k*7)%3===0?1:0),1,1,"#6ab85a");
    for(const w of st.wet){w.t-=dt;if(w.t>0)R(Math.round(w.x),by-3,2,1,"#2b6534")}st.wet=st.wet.filter(w=>w.t>0);
    // impact sprinkler: ticks across in steps, then sweeps back
    const hx=x+22,hy=by-7,ms=st.mouse,G=60;let tgt=null,ang,spd=null;
    if(ms&&now-ms.t<3500&&ms.y<by-2&&Math.abs(ms.x-hx)<170)tgt=ms;
    if(tgt){const dx=tgt.x-hx,dy=tgt.y-(by-9);const dir=Math.atan2(dx,-dy);let a=Math.max(-1.25,Math.min(1.25,dir*.55));
      // solve the launch speed that lands the arc on the cursor
      if(Math.abs(dx)<3){spd=Math.sqrt(2*G*Math.max(6,-dy))*1.04;a=0}else{const den=2*Math.sin(a)**2*(dy+dx/Math.tan(a));spd=den>0?Math.sqrt(G*dx*dx/den):null;if(!spd||!isFinite(spd)){a=dir*.4;const d2=2*Math.sin(a)**2*(dy+dx/Math.tan(a));spd=d2>0?Math.sqrt(G*dx*dx/d2):70}}
      spd=Math.max(16,Math.min(95,spd));st.aim=(st.aim??a)+(a-(st.aim??a))*.2;ang=st.aim;st.spd=(st.spd??spd)+(spd-(st.spd??spd))*.25;spd=st.spd;st.lastAim=now}
    else{const cyc=t%6,ph=cyc<4.6?cyc/4.6:1-(cyc-4.6)/1.4,step=cyc<4.6?Math.floor(ph*18)/18:ph,auto=-0.95+step*1.9;
      const back=st.lastAim&&now-st.lastAim<800;st.aim=back?st.aim+(auto-st.aim)*.08:auto;ang=st.aim;st.spd=null}R(hx-2,by-4,5,1,"#3a3a3a");R(hx-1,by-6,3,2,"#5a5a5a");R(hx,by-8,1,2,"#7a7a7a");const nx=Math.round(Math.sin(ang)*2);R(hx+nx,by-9,1,1,"#c4c9d2");R(hx-nx,by-8,1,1,"#4a4a4a");
    // spray droplets with gravity
    for(let i=0;i<(spd?5:4);i++){const sp=spd?spd*(.97+Math.random()*.06):38+Math.random()*10,a2=ang+(Math.random()-.5)*(spd?.04:.08),k=spd?1:.75;st.d.push({x:hx+nx,y:by-9,vx:Math.sin(a2)*sp*k,vy:-Math.cos(a2)*sp,l:0,b:Math.random()<.35})}
    for(const p of st.d){p.vy+=G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l+=dt;if(p.y>=by-3&&p.vy>0){p.dead=true;if(!p.s){st.wet.push({x:p.x,t:1.5});if(Math.random()<.4)for(let k=0;k<2;k++)st.d.push({x:p.x,y:by-4,vx:(Math.random()-.5)*14,vy:-10-Math.random()*8,l:0,s:true,b:true})}}
      const px=Math.round(p.x),py=Math.round(p.y);if(p.s){R(px,py,1,1,"#cfeeff")}else{R(px,py,1,1,p.b?"#ffffff":"#7ccaf4");if(p.vy<0)R(px,py+1,1,1,"#4aa8e0")}}
    st.d=st.d.filter(p=>!p.dead&&p.l<4&&p.y>-400);if(st.d.length>400)st.d.splice(0,st.d.length-400);
    return}
  if(kind==="stand"){g.drawImage(K.stand,x,by-36);return}}

// big pixel text: the 3x5 font drawn at 2x
function text2(P,s,x,y,col,shadow){if(shadow){text((a,b,c)=>P(x+(a-x)*2+1,y+(b-y)*2+1,c,2,2),s,x,y,shadow)}text((a,b,c)=>P(x+(a-x)*2,y+(b-y)*2,c,2,2),s,x,y,col)}
// roadside billboard that replaces the 10 subs button
export function billboard(fell){const W=74,H=50;return paint(W,H,P=>{
  // legs + catwalk
  P(14,30,"#4a4a52",3,20);P(57,30,"#4a4a52",3,20);P(15,30,"#6a6a72",1,20);P(58,30,"#6a6a72",1,20);for(let y=32;y<50;y+=6){P(17,y,"#3a3a42",40,1)}
  P(4,29,"#3a3a42",66,2);P(4,29,"#6a6a72",66,1);for(let x=6;x<68;x+=4)P(x,26,"#5a5a62",1,3);P(4,26,"#5a5a62",66,1);
  // board
  P(2,0,"#2a1e14",70,26);P(4,2,"#ffb43c",66,22);P(4,2,"#ffcc58",66,8);P(4,10,"#ffbe46",66,2);P(4,19,"#f09a2e",66,5);
  P(4,2,"#fff0a0",66,1);P(4,23,"#c86a1a",66,1);
  if(!fell){const a="CLICK ME FOR",b="10 SUBS";text(P,a,4+((66-textW(a))>>1),4,"#3a1a00");text2(P,b,4+((66-textW(b)*2)>>1),11,"#ffffff","#5a2400")}
  else{const a="YOU FELL",b="FOR IT";text(P,a,4+((66-textW(a))>>1),4,"#3a1a00");text2(P,b,4+((66-textW(b)*2)>>1),11,"#ffffff","#5a2400")}
  // spot lamps
  P(12,27,"#2a2a32",4,2);P(36,27,"#2a2a32",4,2);P(58,27,"#2a2a32",4,2)})}
// the money cloud that replaces the make it rain button
export function moneyCloud(){const W=70,H=50;return paint(W,H,P=>{const R=rng(42);const blobs=[[16,16,11],[30,11,13],[46,14,12],[57,19,9],[24,22,10],[42,23,11]];
  const ramp=["#1d4a30","#2a6a44","#3a8a58","#57b07a","#8ad8a8"];
  for(let y=0;y<34;y++)for(let x=0;x<W;x++){let best=-1;for(const [bx,by,br] of blobs){const d=1-Math.hypot(x-bx,y-by)/br;if(d>best)best=d}if(best<0)continue;
    const l=.25+best*.55+(1-y/34)*.35+(fbmLite(x,y)-.5)*.15;P(x,y,best<.08?"#143424":ramp[dq(l,5,x,y)])}
  // $ in the cloud
  const D=[".111.","1.1..",".111.","..1.1",".111."];for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(D[i][j]==="1"){P(31+j*2,10+i*2,"#ffcf4a",2,2)}P(33,8,"#ffcf4a",2,2);P(33,20,"#ffcf4a",2,2);
  // strings + sign
  P(18,30,"#d8d0c0",1,7);P(52,30,"#d8d0c0",1,7);P(10,37,"#2a1e14",50,12);P(11,38,"#3ddc84",48,10);P(11,38,"#8af0b8",48,1);P(11,47,"#1d9b58",48,1);
  const t="MAKE IT RAIN";text(P,t,11+((48-textW(t))>>1),41,"#06120c")})}
function fbmLite(x,y){return (Math.sin(x*.7+y*.3)*.5+Math.sin(x*.21-y*.9)*.5+2)/4}

// far backdrop behind the street: grounded so nothing floats
function tree(P,x,by,h,c1,c2){const r=Math.max(3,Math.round(h*.45));for(let y=-r;y<=r;y++)for(let xx=-r;xx<=r;xx++)if(xx*xx+y*y<=r*r)P(x+xx,by-h+r+y,(xx+y)<-r*.3?c2:c1);P(x,by-h+2*r,c1,1,h-2*r)}
export function backdrop(lw,kind){const W=lw+120,H=84,R=rng(kind==="city"?71:kind==="hills"?37:53);
  return paint(W,H,P=>{const by=H;
    if(kind==="city"){
      // skyline: tall blocks, lit windows, rooftop bits, then a park tree line on a grass strip
      let x=-4;while(x<W){const w=14+((R()*18)|0),h=26+((R()*52)|0),tone=R()<.5?"#8fa6c4":"#9cb2cc",dark="#7d93b2";
        P(x,by-h,tone,w,h);P(x+w-3,by-h,dark,3,h);
        for(let wy=by-h+4;wy<by-10;wy+=5)for(let wx=x+2;wx<x+w-4;wx+=4)if(R()<.35)P(wx,wy,R()<.6?"#f4dc8a":"#c9d6e8",2,2);
        const r=R();if(r<.25){P(x+3,by-h-6,dark,6,5);P(x+4,by-h-1,dark,1,1)}else if(r<.45){P(x+(w>>1),by-h-9,dark,1,9);P(x+(w>>1)-1,by-h-9,"#e85a5a",3,1)}else if(r<.6)P(x+2,by-h-2,dark,w-4,2);
        x+=w+((R()*3)|0)}
      P(0,by-8,"#7fa889",W,8);for(let tx=0;tx<W;tx+=5+((R()*5)|0))tree(P,tx,by-4,9+((R()*6)|0),"#6f9a7c","#86b294");
      return}
    if(kind==="hills"){
      const hill=(base,amp,f,ph,c)=>{for(let xx=0;xx<W;xx++){const y=Math.round(base-amp*(.5+.5*Math.sin(xx*f+ph))-amp*.3*Math.sin(xx*f*2.7+ph*2));P(xx,y,c,1,by-y)}};
      // tiny skyline on the horizon
      let x=Math.round(W*.55);while(x<W*.85){const w=5+((R()*6)|0),h=10+((R()*20)|0);P(x,by-34-h,"#a6bcd8",w,h);x+=w+1}
      hill(by-30,10,.018,1,"#9fc0b8");
      for(let i=0;i<10;i++){const hx=(R()*W)|0;houseAt(P,hx,by-28+((R()*4)|0),(R()*3)|0,R,{wall:WALLS[(R()*6)|0],roof:ROOFS[(R()*5)|0],door:"#6b4426",haze:.62})}
      hill(by-14,9,.026,3,"#8ab49a");
      for(let tx=0;tx<W;tx+=7+((R()*9)|0))tree(P,tx,by-12+((R()*4)|0),8+((R()*5)|0),"#78a888","#90c0a0");
      P(0,by-6,"#7fa889",W,6);return}
    // houses: a real back street, grounded on its own lawn with trees between
    P(0,by-10,"#8fb79a",W,10);P(0,by-10,"#9ec6a8",W,1);
    let x=-8;while(x<W){const t=(R()*3)|0;const w=houseAt(P,x,by-6,t,R,{wall:WALLS[(R()*6)|0],roof:ROOFS[(R()*5)|0],door:"#6b4426",haze:.5});
      const gap=4+((R()*7)|0);if(R()<.7)tree(P,x+w+(gap>>1),by-6,12+((R()*6)|0),"#7aa78a","#92bea0");x+=w+gap}
    for(let tx=0;tx<W;tx+=3)P(tx,by-6,"#c9b994",2,1)
  })}
