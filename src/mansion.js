import {cv,paint,pmap,dq,rng,fbm,text,textW} from "./pix.js";

// Licky's first mansion, down the road from the garage, drawn on the same ground plane
const W="#f4eedf",WS="#d8cfb8",WD="#b8ad94",TRIM="#ffffff",ROOF="#7a3a2e",ROOFL="#9a4e3e",ROOFD="#5a2a22",GOLD="#ffcf4a",GOLDD="#c8901a",WIN="#ffe39a",WINL="#fff6d0",WINF="#6b5a44";

function gate(){return paint(70,52,P=>{
  const pillar=x=>{for(let y=10;y<52;y++){P(x,y,"#9a9080",1,1);P(x+1,y,"#c8bfae",6,1);P(x+7,y,"#7a7262",1,1);if(y%6===0)P(x,y,"#7a7262",8,1)}P(x-1,8,"#7a7262",10,3);P(x-1,8,"#d8cfbe",10,1);
    for(let y=0;y<7;y++)for(let i=0;i<7;i++){const d=Math.hypot(i-3,y-3);if(d<=3.3)P(x+i,y+1,d>2.4?GOLDD:(i+y<5?"#fff0a0":GOLD))}};
  pillar(0);pillar(62);
  for(let x=9;x<62;x++){const arch=Math.round(10-Math.sin((x-9)/52*Math.PI)*8);if(x%3===0){P(x,arch+4,"#20242e",1,48-arch);P(x,arch+2,GOLD,1,2);P(x,arch+1,GOLDD,1,1)}P(x,arch+6,"#20242e",1,1);P(x,40,"#20242e",1,1);P(x,50,"#20242e",1,1)}
  P(35,16,"#20242e",1,36);for(let y=0;y<11;y++)for(let i=0;i<11;i++){const d=Math.hypot(i-5,y-5);if(d<=5.3)P(30+i,18+y,d>4.3?GOLDD:GOLD)}text(P,"L",34,21,"#7a4a08")})}
function hedge(w){return paint(w,14,P=>{for(let y=0;y<14;y++)for(let x=0;x<w;x++){const top=3+Math.round(Math.sin(x*.7)*1+Math.sin(x*.23)*1.5);if(y<top)continue;const l=1-(y-top)/12+(fbm(x*.4,y*.4,8,2)-.5)*.6;P(x,y,["#1f4a26","#2b6532","#3a8040","#5aa04a"][dq(l,4,x,y)])}})}
function palm(h=46){return paint(40,h+12,P=>{const R=rng(h);for(let i=0;i<h;i++){const x=19+Math.round(Math.sin(i/h*2.2)*4);P(x,12+i,i%4===0?"#6b4422":"#8a5a2a",3,1);P(x+2,12+i,"#5a3a1a",1,1)}
  const fr=[[-18,6],[-14,-2],[-6,-8],[4,-8],[13,-2],[18,6],[-10,10],[10,10]];for(const [dx,dy] of fr){for(let k=0;k<=12;k++){const t=k/12,x=20+Math.round(dx*t),y=10+Math.round(dy*t+Math.pow(t,2)*8);P(x,y,"#2f7a34",2,2);if(k%2)P(x,y+2,"#1f5a26",1,1);if(k>3&&k%3===0)P(x,y-1,"#5ab04a",1,1)}}
  for(let i=0;i<3;i++)P(17+i*2,11,"#6b4a1e",2,2)})}
function house(){const w=260,h=118;return paint(w,h,P=>{
  const block=(x,y,bw,bh)=>{P(x,y,W,bw,bh);P(x,y,TRIM,bw,2);P(x,y+2,WS,bw,1);P(x+bw-2,y,WS,2,bh);P(x,y+bh-3,WD,bw,3)};
  const roof=(x,y,bw,steps,col)=>{for(let i=0;i<steps;i++){P(x-2+i,y-i,i%2?ROOF:ROOFL,bw+4-i*2,1);P(x-2+i,y-i,ROOFD,1,1);P(x+bw+1-i,y-i,ROOFD,1,1)}P(x-3,y+1,ROOFD,bw+6,1)};
  const win=(x,y,lit)=>{P(x-1,y-1,TRIM,9,13);P(x,y,lit?WIN:"#7aa8c8",7,11);P(x,y,lit?WINL:"#a8d0f0",7,2);P(x+3,y,WINF,1,11);P(x,y+5,WINF,7,1);P(x-2,y+12,TRIM,11,2);P(x-1,y+14,WD,9,1)};
  // wings
  block(0,58,64,60);roof(0,57,64,10);block(196,58,64,60);roof(196,57,64,10);
  // main block
  block(52,30,156,88);roof(52,29,156,16);
  for(let i=0;i<5;i++){P(56+i*31,10,"#a8806a",8,14);P(55+i*31,9,"#8a6a58",10,2)};
  // balustrade
  P(52,27,TRIM,156,2);for(let x=54;x<206;x+=4)P(x,24,TRIM,2,3);P(52,23,TRIM,156,1);
  // portico + columns + pediment with gold $
  for(let i=0;i<9;i++)P(100-i*2,46-i,i===0?WD:TRIM,60+i*4,1);P(98,47,TRIM,64,3);
  for(let y=0;y<7;y++)for(let i=0;i<7;i++){if(Math.hypot(i-3,y-3)<=3.3)P(127+i,36+y,GOLD)}text(P,"$",128,37,"#7a4a08");
  for(let i=0;i<6;i++){const cx=101+i*11;P(cx,50,TRIM,5,62);P(cx+3,50,WS,2,62);P(cx-1,50,TRIM,7,2);P(cx-1,110,TRIM,7,3)}
  P(122,84,"#5a3420",16,28);P(123,85,"#7a4a2a",14,27);P(129,85,"#5a3420",1,27);P(127,98,GOLD,1,2);P(132,98,GOLD,1,2);for(let y=0;y<5;y++)P(118+y,114+y-1,"#d8cfb8",24-y*2+4,1);
  // windows
  for(const r of [0,1])for(let i=0;i<3;i++){win(60+i*13,40+r*36,(i+r)%2===0);win(172+i*13,40+r*36,(i+r)%2===1)}
  for(const r of [0,1]){win(8+r*22,74,r===0);win(8+r*22,96,r===1);win(214+r*22,74,r===1);win(214+r*22,96,r===0)}
  // flags on the wings
  P(30,28,"#c9ced6",1,20);P(31,28,"#3ddc84",10,6);P(229,28,"#c9ced6",1,20);P(230,28,"#3ddc84",10,6);P(34,30,GOLD,3,1);P(233,30,GOLD,3,1);
})}
function poolDeck(){const w=110,h=26;return paint(w,h,P=>{P(0,6,"#e8e2d0",w,20);for(let x=0;x<w;x+=6)P(x,6,"#d0c8b4",1,20);P(0,6,"#fff8e8",w,1);P(6,10,"#1c6cb0",w-12,12);P(6,22,"#c8c0aa",w-12,1);
  // ladder + diving board
  P(10,4,"#c9ced6",1,10);P(14,4,"#c9ced6",1,10);P(10,6,"#c9ced6",5,1);P(w-24,4,"#ffffff",22,2);P(w-8,6,"#9aa0a6",2,8)})}
function poolWater(f){return paint(98,12,P=>{for(let y=0;y<12;y++)for(let x=0;x<98;x++){const l=.75-y/14+Math.sin(x*.35+f*1.6+y*.9)*.12;P(x,y,["#155a96","#1c74bc","#2a92dc","#5ab8f0","#a8e4ff"][dq(l,5,x,y)])}for(let x=0;x<98;x+=13)P((x+f*4)%98,1+(x%3),"#d8f4ff",4,1)})}
function lounger(f){return paint(76,40,P=>{const sk="#f1c7a0",skS="#d8a47c",skD="#b8845c",hair="#2a1a10",hairL="#5a3a24";
  const line=(x0,y0,x1,y1,c,w=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++)P(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),c,w,w)};
  // parasol behind him
  P(57,5,"#d8d0c0",1,35);P(58,5,"#a8a090",1,35);P(55,38,"#8a8478",5,2);
  const hw=[4,9,12,14,15,15,15];for(let y=0;y<7;y++)for(let x=-hw[y];x<=hw[y];x++){const ang=Math.atan2(x,y+7),seg=Math.floor((ang+1.3)/.43)%2,edge=Math.abs(x)>=hw[y]-0||y===0;
    const red=["#ff6a7a","#e8445a","#d9364a","#c02a3c","#a01e32"],wh=["#ffffff","#f8f4ec","#f0eadc","#e0d8c8","#c8c0b0"];const l=Math.min(4,Math.max(0,Math.round(y*.55+(x>0?x/10:0))));P(57+x,y,(seg?red:wh)[edge?Math.max(0,l-1):l])}
  for(let x=-15;x<=15;x++){const ang=Math.atan2(x,14),seg=Math.floor((ang+1.3)/.43)%2;if(Math.abs(((x+15)%6)-3)<2)P(57+x,7,seg?"#8a1a2a":"#b8b0a0")}P(57,-0,"#ffcf4a");P(56,0,"#e8b030");
  // side table + drink
  P(60,29,"#c79a5a",8,2);P(60,29,"#e0b878",8,1);P(61,31,"#8a5e36",1,7);P(66,31,"#8a5e36",1,7);
  const drinkAt=(x,y)=>{P(x,y,"#ffffff",4,6);P(x+1,y+1,"#ff8ad0",2,4);P(x,y+5,"#d0d0d8",4,1);P(x+2,y-3,"#3ddc84",1,3);P(x-1,y-2,"#ffcf4a",3,1);P(x,y-3,"#ffe28a",1,1)};
  if(!f)drinkAt(62,23);P(64,27,"#1a1a24",3,2);P(64,27,"#4ab8ff",1,1);
  // lounger: striped cushion, raised back on the right, white frame
  const cush=(x,y)=>P(x,y,((x/3|0)%2)?"#2c6be0":"#f4f8ff");
  for(let x=4;x<41;x++){for(let y=28;y<31;y++)cush(x,y);P(x,28,((x/3|0)%2)?"#4a8af0":"#ffffff")}
  for(let i=0;i<15;i++){const x=40+i,y=28-Math.round(i*.62);for(let k=0;k<3;k++)cush(x,y+k);P(x,y,"#ffffff")}
  P(3,31,"#e8ecf0",52,1);P(3,32,"#b8c0c8",52,1);for(const lx of [5,24,46])P(lx,33,"#9aa0a6",2,5);P(53,20,"#e8ecf0",1,12);
  // towel over the back
  for(let y=19;y<30;y++)P(50+Math.round((y-19)*.15),y,((y/2|0)%2)?"#ffcf4a":"#ffffff",3,1);
  // legs + feet
  P(7,25,sk,17,3);P(7,27,skS,17,1);P(7,25,"#ffd8b4",17,1);P(4,22,sk,3,6);P(4,22,"#ffd8b4",1,5);P(6,22,skS,1,6);P(4,21,skS,2,1);
  P(14,24,skS,1,1);
  // swim trunks
  P(24,24,"#c8242e",8,5);P(24,24,"#e8445a",8,1);P(24,27,"#ffffff",8,1);P(28,25,"#ffcf4a",1,2);
  // torso along the backrest
  for(let i=0;i<13;i++){const x=32+i,t=24-Math.round(i*.45);P(x,t,sk,1,5);P(x,t,"#ffd8b4",1,1);P(x,t+4,skD,1,1)}P(36,25,skS,1,1);P(40,22,skS,2,1);
  // neck + gold chain
  P(45,19,sk,4,2);P(45,20,skS,4,1);for(let i=0;i<6;i++)P(42+i,20+(i%2),i%2?"#ffcf4a":"#c8941a");P(44,21,"#ffe28a");P(45,22,"#ffcf4a",2,2);P(45,22,"#fff3b8");
  // arm bent behind his head, elbow poking out
  line(44,21,53,13,sk);line(45,21,54,13,skS);P(53,11,sk,2,3);P(54,11,skS,1,3);
  // head
  const HD=["...hhhh...",".hhHHhhhh.","hhhhhhhhhh","hhsssssshh","hGGGsGGGsh","hGWGsGWGsh",".ssssssss.",".sssmmsss.","..ssssss..","...SSSS..."];
  HD.forEach((r,y)=>[...r].forEach((ch,x)=>{const c={h:hair,H:hairL,s:sk,S:skS,G:"#111118",W:"#ffffff",m:"#8a3a2a"}[ch];if(c)P(42+x,9+y,c)}));P(52,14,"#e0b48a",1,2);
  // other arm: resting, or sipping
  if(!f){line(42,23,59,27,sk);line(42,24,59,28,skS);P(59,26,sk,2,2)}
  else{line(42,23,47,22,sk);line(42,24,47,23,skS);line(47,22,45,17,sk);drinkAt(43,12);P(45,17,sk,2,2)}
})}
function drink(){return pmap(["..g..","..g..","ppppp",".ppp.","..w..",".www."],{g:"#3ddc84",p:"#ff8ad0",w:"#d8d8d8"})}
function cash(){return paint(18,10,P=>{for(let i=0;i<5;i++){P(1+(i%2),8-i*2,"#1d6b41",15,2);P(2+(i%2),8-i*2,"#2fb36c",13,1);P(7+(i%2),8-i*2,"#d9ffe7",3,1)}})}
function sign(){const l1="LICKY'S FIRST MANSION",l2="WORTH $45,000,000";const w=Math.max(textW(l1),textW(l2))+10;return paint(w,40,P=>{P(w/2-1|0,18,"#6b4422",3,22);P(0,0,"#3a2208",w,19);P(1,1,"#c8901a",w-2,17);P(2,2,"#7a4a08",w-4,15);text(P,l1,5,4,GOLD,"#3a2208");text(P,l2,(w-textW(l2))/2|0,11,"#b6ffd4","#3a2208")})}

export function makeMansion(){
  const M={gate:gate(),hedge:hedge(60),palm:[palm(46),palm(40)],house:house(),deck:poolDeck(),water:[0,1,2].map(poolWater),lounger:[lounger(0),lounger(1)],drink:drink(),cash:cash(),sign:sign()};
  M.len=790;return M}

// x = left edge of the gate in sky-canvas pixels, gy = ground line
export function drawMansion(g,M,x,gy,now,lw){
  if(x>lw+20||x+M.len<-20)return;x=Math.round(x);gy=Math.round(gy);const d=(img,ox,oy)=>g.drawImage(img,x+ox,gy-img.height+oy);
  // lawn strip along the property
  g.fillStyle="#3a8040";g.fillRect(x+66,gy-3,M.len-66,3);g.fillStyle="#5aa04a";for(let i=66;i<M.len;i+=3)g.fillRect(x+i,gy-4,1,1);
  d(M.gate,0,0);d(M.hedge,70,0);d(M.palm[0],96,0);
  d(M.house,140,0);
  d(M.palm[1],404,0);d(M.deck,430,0);g.drawImage(M.water[(now/260|0)%3],x+436,gy-26+10);
  const f=(now%5200)<1100?1:0;d(M.lounger[f],532,-1);d(M.cash,604,0);
  d(M.palm[0],620,0);d(M.hedge,664,0);d(M.sign,650,0);d(M.hedge,724,0);
}
