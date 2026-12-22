import {spr} from "./art.js";

const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

export const BANDS=[[0,"low sky"],[500,"clouds"],[2000,"sunset"],[4500,"twilight"],[8000,"space"],[20000,"deep space"]];

export const SKY_STOPS=[[-200,[255,190,140]],[0,[150,210,255]],[1400,[110,175,250]],[2100,[255,176,120]],[3000,[240,120,150]],[3900,[130,80,160]],[4800,[40,50,130]],[6500,[18,22,70]],[8000,[6,6,20]],[20000,[8,6,24]],[24000,[46,14,70]],[29000,[18,8,44]],[34000,[6,6,18]],[44000,[22,16,6]],[48000,[64,46,10]],[60000,[14,11,4]]];

function disc(r,col){const d=r*2+1;return spr(d,d,P=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=Math.hypot(x,y);if(q<=r+.3){const c=col(x,y,q,r);if(c)P(x+r,y+r,c)}}})}

export function makeSkySprites(S){
  const K={};
  K.bird=[0,1].map(f=>spr(7,3,P=>{P(2,1,"#1d2433",3,1);P(3,0,"#1d2433");if(f){P(0,0,"#1d2433",2,1);P(5,0,"#1d2433",2,1)}else{P(0,2,"#1d2433",2,1);P(5,2,"#1d2433",2,1)}}));
  K.tree=spr(30,46,P=>{P(13,22,"#5b3a1e",5,24);P(11,40,"#5b3a1e",9,6);const g=["#2f7a3a","#3c9a48","#256030"];for(let y=0;y<26;y++)for(let x=0;x<30;x++){const d=Math.hypot((x-15)/15,(y-13)/13);if(d<1)P(x,y,g[(x*7+y*3)%3])}
    P(19,3,"#ff4fa3",5,5);P(20,2,"#ff4fa3",3,1);P(20,8,"#ff4fa3",3,1);P(21,4,"#ffe14a",1,3);P(19,5,"#ffe14a",5,1);for(let i=0;i<9;i++)P(22+(i%2),9+i*2,i%3?"#ffe14a":"#5ad0ff",1,2)});
  K.plane=spr(30,10,P=>{P(2,4,"#eef3f8",24,4);P(24,3,"#eef3f8",4,4);P(26,4,"#2c3e66",2,2);P(1,1,"#c94f7c",4,4);P(11,8,"#c9d3de",8,2);P(11,1,"#c9d3de",6,3);for(let i=0;i<5;i++)P(6+i*4,5,"#5ad0ff",2,1)});
  K.bagBalloon=spr(22,32,P=>{for(let y=0;y<20;y++)for(let x=0;x<22;x++){const d=Math.hypot((x-11)/11,(y-11)/10);if(d<1)P(x,y,d>.85?"#1d6b41":(x<9&&y<9?"#7fe0a8":"#2fb36c"))}P(8,0,"#1d6b41",6,2);P(9,-1,"#c79a5a",4,2);
    const D=["111","1..","111","..1","111"];D.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==="1")P(9+i,7+j,"#ffe14a")}));P(10,6,"#ffe14a");P(10,12,"#ffe14a");
    P(5,20,"#5b3a1e",1,6);P(16,20,"#5b3a1e",1,6);P(4,26,"#8a5a2a",14,6);P(4,26,"#a8743a",14,1)});
  K.carpet=spr(26,6,P=>{P(1,2,"#b4233c",24,3);P(0,2,"#ffcf4a",1,3);P(25,2,"#ffcf4a",1,3);for(let i=0;i<6;i++)P(3+i*4,3,"#ffcf4a",2,1);P(0,5,"#ffcf4a");P(25,5,"#ffcf4a")});
  K.blimp=spr(54,20,P=>{for(let y=0;y<16;y++)for(let x=0;x<50;x++){const d=Math.hypot((x-25)/25,(y-8)/8);if(d<1)P(x+2,y,d>.88?"#8a8f98":(y<6?"#e9edf2":"#c9ced6"))}P(0,6,"#b4233c",4,4);P(1,3,"#b4233c",3,3);P(1,10,"#b4233c",3,3);P(22,15,"#5b5f68",12,4);P(24,16,"#ffe14a",2,2);P(28,16,"#ffe14a",2,2)});
  K.goose=[0,1].map(f=>spr(9,4,P=>{P(1,2,"#f2f2f2",6,1);P(7,1,"#f2f2f2");P(8,1,"#ffb020");if(f){P(2,0,"#d8d8d8",2,2);P(4,0,"#d8d8d8",2,2)}else{P(2,3,"#d8d8d8",2,1);P(4,3,"#d8d8d8",2,1)}}));
  const cr=[[-21,-15,9],[18,-27,6],[12,15,12],[-30,21,7],[33,9,5],[-6,-39,5],[-39,-3,6],[30,30,6]];
  K.moon=disc(52,(x,y,q,r)=>{for(const [cx,cy,cr2] of cr){if(Math.hypot(x-cx,y-cy)<cr2)return Math.hypot(x-cx+1,y-cy+1)<cr2-1?"#b9b9c4":"#9c9cab"}return q>r-1.2?"#a8a8b6":(x+y<-26?"#f4f4fa":"#dcdce6")});
  K.flag=spr(14,16,P=>{P(1,0,"#d8d8d8",1,16);P(2,0,"#e8344e",11,7);P(2,7,"#b4233c",11,1);const L=["1..","1..","1..","1..","111"];L.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==="1")P(6+i,1+j,"#ffffff")}))});
  K.sat=spr(24,10,P=>{P(9,2,"#c9ced6",6,6);P(10,3,"#8a8f98",4,4);P(0,3,"#2c5aa0",8,4);P(16,3,"#2c5aa0",8,4);for(let i=0;i<4;i++){P(1+i*2,3,"#5ad0ff",1,4);P(17+i*2,3,"#5ad0ff",1,4)}P(11,0,"#d8d8d8",2,2);P(12,8,"#e8344e",1,2)});
  K.wballoon=spr(12,24,P=>{for(let y=0;y<12;y++)for(let x=0;x<12;x++){if(Math.hypot(x-5.5,y-5.5)<6)P(x,y,x<5&&y<5?"#ffffff":"#e6e9ee")}P(5,12,"#9aa0a6",1,8);P(3,20,"#f0a030",5,4)});
  const pl=(r,a,b,ring)=>disc(r,(x,y,q)=>q>r-1?b:(((y+r)/3|0)%2?a:b));
  K.planets=[pl(10,"#e26a4a","#c24a32"),pl(14,"#4ab0e2","#2f86b8"),pl(8,"#b48ae8","#8a5cc8"),pl(12,"#e8c46a","#c89a3a"),pl(6,"#7ee08a","#4ab05c")];
  K.ring=spr(48,14,P=>{for(let x=0;x<48;x++){const t=Math.abs(x-24)/24,h=Math.round(Math.sqrt(1-t*t)*6);P(x,7-h,"#e6d6a0");P(x,7+h,"#c8b478")}});
  K.asteroid=[0,1,2].map(v=>spr(10,8,P=>{const m=[[2,0,6,1],[1,1,8,1],[0,2,10,4],[1,6,8,1],[3,7,4,1]];for(const [x,y,w,h] of m)P(x,y,"#6e6a62",w,h);P(2,2,"#8a857a",4,2);P(3+v,3,"#ffcf4a",2,2);P(6,5-v%2,"#ffe14a");P(1,4,"#4e4a44",2,1)}));
  K.helmet=spr(22,18,P=>{for(let y=0;y<18;y++)for(let x=0;x<22;x++){const d=Math.hypot((x-11)/11,(y-9)/9);if(d<1&&d>.82)P(x,y,"#c9e8ff");else if(d<.82&&x<7&&y<6)P(x,y,"rgba(255,255,255,.55)")}});
  K.jupiter=disc(46,(x,y,q,r)=>{if(Math.hypot(x-14,y-12)<9)return Math.hypot(x-14,y-12)<6?"#b84a2a":"#d4683e";if(q>r-1.2)return "#a8744a";const b=((y+r)/5|0)%4;return ["#e8c49a","#c8946a","#f0dab8","#b8805a"][b]});
  K.wreck=spr(40,22,P=>{P(4,8,"#9aa0a6",14,8);P(18,10,"#7d838a",4,4);P(2,10,"#e8344e",2,4);P(6,10,"#5ad0ff",3,3);P(10,10,"#5ad0ff",3,3);P(26,4,"#9aa0a6",8,5);P(29,2,"#7d838a",3,2);P(24,15,"#9aa0a6",6,3);P(33,14,"#c9ced6",3,3);P(14,18,"#7d838a",3,2);P(20,6,"#ffb020",2,2);P(22,4,"#ff6a2a",2,2);P(12,4,"#5b5f68",2,4)});
  K.galaxy=spr(110,70,P=>{const R=rng(7);for(let i=0;i<1600;i++){const arm=i%2,t=R()*4.2,rr=4+t*12+R()*5,ang=t*1.5+arm*Math.PI+(R()-.5)*.5;const x=55+Math.cos(ang)*rr*1.25,y=35+Math.sin(ang)*rr*.6;const c=rr<14?"#fff3c8":(R()<.5?"#b48ae8":"#8ab4ff");if(x>=0&&x<110&&y>=0&&y<70)P(Math.round(x),Math.round(y),c)}for(let y=-5;y<=5;y++)for(let x=-8;x<=8;x++)if(Math.hypot(x/8,y/5)<1)P(55+x,35+y,"#fff7dc")});
  K.blackhole=spr(120,64,P=>{for(let y=0;y<64;y++)for(let x=0;x<120;x++){const dx=(x-60)/58,dy=(y-32)/14,d=Math.hypot(dx,dy);if(d<1&&d>.45){const c=d<.6?"#fff0b0":(d<.78?"#ffb040":"#e05a20");P(x,y,c)}}for(let y=-20;y<=20;y++)for(let x=-20;x<=20;x++){const d=Math.hypot(x,y);if(d<=20)P(60+x,32+y,d>18.5?"#ff8a30":"#000000")}for(let x=0;x<120;x++){const dx=(x-60)/58;if(Math.abs(dx)<1&&Math.abs(x-60)>20){const h=Math.round(Math.sqrt(1-dx*dx)*3);P(x,32-h,"#ffd890")}}});
  K.trillion=disc(64,(x,y,q,r)=>{if(q>r-1.5)return "#a8700f";const D={"1":["01","11","01","01","11"]};const gl=x+y<-40?"#fff2a6":(x+y>50?"#c8901a":"#ffcf4a");return gl});
  K.nebula=[["rgba(200,80,220,.10)"],["rgba(90,120,255,.10)"],["rgba(255,90,150,.08)"]];
  K.sun=disc(30,(x,y,q,r)=>q>r-1.5?"#e05a20":(y>8&&((y/3|0)%2)?"#ff8a40":(x+y<-14?"#ffd890":"#ffa850")));
  K.succ=S.succ;K.roach=S.roach;K.alfred=S.alfred;
  return K;
}

export function makeLandmarks(){
  const R=rng(1234),L=[];
  const add=(a,k,x,p=1,extra={})=>L.push({a,k,x,p,...extra});
  const side=()=>R()<.5?.04+R()*.3:.66+R()*.3;
  // low sky: birds and bills
  for(let a=70;a<520;a+=20+R()*14) add(a,R()<.7?"flock":"bill",side(),.9+R()*.15);
  // clouds: plane, money bag balloon, alfred on his carpet
  add(700,"bag",.18,.95);add(1000,"plane",.3,.95);add(1250,"carpet",.78,.95);add(1650,"bag",.8,.95);
  for(let a=560;a<2000;a+=26+R()*16){const r=R();add(a,r<.25?"plane":r<.5?"bag":r<.62?"carpet":r<.8?"flock":"bill",side(),.85+R()*.2)}
  // sunset: the blimp, geese, the sun going down
  add(3300,"sunset",.82,.45);add(2600,"blimp",.25,.9);add(3900,"blimp",.75,.9);
  for(let a=2050;a<4500;a+=28+R()*16){const r=R();add(a,r<.2?"blimp":r<.7?"geese":"bill",side(),.8+R()*.2)}
  // twilight: the moon up close with a flag, satellites, weather balloons
  add(6300,"moon",.72,.55);
  for(let a=4550;a<8000;a+=24+R()*14){const r=R();add(a,r<.45?"sat":r<.75?"wballoon":r<.9?"bar":"comet",side(),.85+R()*.2)}
  // space: planets, space roaches, supersucc3000, gold asteroids, jupiter and the incident wreck
  add(9200,"ringed",.22,.6,{v:3});add(10200,"roach",.7,.95,{big:1});add(11400,"succ",.3,.95,{big:1});add(14500,"jupiter",.25,.6);add(14560,"wreck",.64,.85);add(17500,"ringed",.78,.6,{v:1});
  for(let a=8100;a<20000;a+=22+R()*14){const r=R();add(a,r<.16?"planet":r<.34?"roach":r<.48?"succ":r<.85?"asteroid":r<.92?"ringed":"comet",side(),r<.16||(r>.85&&r<.92)?.6+R()*.2:.85+R()*.2,{v:(R()*5)|0,big:R()<.5?1:0})}
  // deep space: nebula, galaxy, black hole, the trillion planet, and it keeps going
  for(let a=20000;a<31000;a+=120+R()*80) add(a,"nebula",R(),.5,{v:(R()*3)|0,s:30+R()*40});
  add(33000,"galaxy",.5,.55);add(40500,"blackhole",.45,.6);add(48000,"trillion",.5,.55);
  for(let a=20050;a<160000;a+=24+R()*16){const r=R();if(Math.abs(a-48000)<500||Math.abs(a-40500)<350||Math.abs(a-33000)<350)continue;add(a,r<.16?"roach":r<.3?"succ":r<.62?"asteroid":r<.72?"planet":r<.8?"ringed":"comet",side(),.7+R()*.3,{v:(R()*5)|0,big:R()<.5?1:0})}
  return L.sort((a,b)=>a.a-b.a);
}

// draws onto the low-res sky canvas (pixel art). w=World
export function drawLandmarks(w,now){
  const {g,lw,lh,PX}=w,K=w.K;if(!K)return;
  const draw=(img,x,y,flip)=>{x=Math.round(x-img.width/2);y=Math.round(y-img.height/2);if(flip){g.save();g.translate(x+img.width,y);g.scale(-1,1);g.drawImage(img,0,0);g.restore()}else g.drawImage(img,x,y)};
  // ground tree with a kite stuck in it
  {const gy=w.ys(0)/PX;if(gy<lh+60&&gy>-60)draw(K.tree,lw*.9,gy-23)}
  for(const m of w.L){
    const y=w.ys(m.a,m.p)/PX;if(y<-90||y>lh+90)continue;const x=m.x*lw,t=now/1000;
    switch(m.k){
      case "flock":for(let i=0;i<4;i++)draw(K.bird[((now/160|0)+i)%2],x+i*8+Math.sin(t+i)*2,y+(i%2)*4+Math.sin(t*1.3+i)*2);break;
      case "bill":g.save();g.translate(x,y);g.rotate(Math.sin(t*2+m.a)*.4);g.drawImage(w.S.al,-9,-5);g.restore();break;
      case "bar":draw(w.S.pg,x+Math.sin(t+m.a)*3,y);break;
      case "plane":{const dx=((t*18+m.a)%(lw+80))-40;draw(K.plane,m.x<.5?dx:lw-dx,y,m.x>=.5);break}
      case "bag":draw(K.bagBalloon,x+Math.sin(t*.6+m.a)*4,y+Math.sin(t*.9+m.a)*2);break;
      case "carpet":{const yy=y+Math.sin(t*2+m.a)*2;draw(K.carpet,x,yy+8);draw(K.alfred[(now/300|0)%2],x,yy-4);break}
      case "blimp":{const dx=x+Math.sin(t*.3+m.a)*20;draw(K.blimp,dx,y);w.word("LICKY",Math.round(dx-12),Math.round(y-6),"#b4233c");break}
      case "geese":for(let i=0;i<7;i++){const s=i-3;draw(K.goose[((now/200|0)+i)%2],x+s*9,y+Math.abs(s)*4)}break;
      case "moon":{draw(K.moon,x,y);draw(K.flag,x-8,y-58);break}
      case "sat":draw(K.sat,x+Math.sin(t*.4+m.a)*6,y);break;
      case "wballoon":draw(K.wballoon,x,y+Math.sin(t+m.a)*3);break;
      case "planet":draw(K.planets[m.v%K.planets.length],x,y);break;
      case "ringed":{const p=K.planets[m.v%K.planets.length];draw(K.ring,x,y);draw(p,x,y);g.save();g.beginPath();g.rect(0,y,lw,20);g.clip();draw(K.ring,x,y);g.restore();break}
      case "roach":{g.save();g.translate(Math.round(x),Math.round(y));if(m.big)g.scale(2,2);g.rotate(Math.sin(t*.8+m.a)*.6+t*.3);g.drawImage(K.roach,-7,-5);g.drawImage(K.helmet,-11,-9);g.restore();break}
      case "succ":{const f=K.succ[(now/250|0)%4],yy=y+Math.sin(t*1.5+m.a)*3;if(m.big){g.save();g.translate(Math.round(x),Math.round(yy));g.scale(2,2);if((now/120|0)%2){g.fillStyle="#ffb020";g.fillRect(-2,10,4,3)}g.drawImage(f,-7,-10);g.restore();break}if((now/120|0)%2){g.fillStyle="#ffb020";g.fillRect(Math.round(x-2),Math.round(yy+10),4,3)}draw(f,x,yy);if((now/500|0)%2){g.fillStyle="#3df0ff";g.fillRect(Math.round(x+7),Math.round(yy-6),2,4)}break}
      case "asteroid":{g.save();g.translate(Math.round(x),Math.round(y));g.rotate(t*.5+m.a);g.drawImage(K.asteroid[m.v%3],-5,-4);g.restore();break}
      case "comet":{const yy=y;g.fillStyle="rgba(255,240,200,.35)";g.fillRect(Math.round(x-18),Math.round(yy),18,1);g.fillStyle="#fff7c4";g.fillRect(Math.round(x),Math.round(yy-1),3,3);break}
      case "sunset":draw(K.sun,x,y);break;
      case "jupiter":draw(K.jupiter,x,y);break;
      case "wreck":{draw(K.wreck,x+Math.sin(t*.3)*3,y);g.fillStyle="#ffe14a";if((now/400|0)%2)g.fillRect(Math.round(x-26),Math.round(y-14),2,2);break}
      case "nebula":{const s=m.s;g.fillStyle=K.nebula[m.v][0];for(let i=0;i<4;i++){g.beginPath();g.ellipse(x+i*s*.4-s*.6,y+Math.sin(i*2.1)*s*.3,s,s*.55,0,0,Math.PI*2);g.fill()}break}
      case "galaxy":{g.save();g.translate(x,y);g.rotate(t*.02);g.drawImage(K.galaxy,-55,-35);g.restore();break}
      case "blackhole":draw(K.blackhole,x,y);break;
      case "trillion":{draw(K.trillion,x,y);g.fillStyle="#a8700f";g.font="bold 28px monospace";g.textAlign="center";g.textBaseline="middle";g.fillText("$1T",Math.round(x),Math.round(y+2));g.textBaseline="alphabetic";if((now/300|0)%3===0){g.fillStyle="#fff7dc";g.fillRect(Math.round(x-30+(now/37%60)),Math.round(y-40+(now/53%80)),2,2)}break}
    }
  }
}
