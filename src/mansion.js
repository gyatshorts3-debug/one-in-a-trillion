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
function lounger(f){const rows=[
  "..............................kkkk..........",
  ".............................kkkkkk.........",
  "............................kkhhhhkk........",
  "............................kGGGGGGk........",
  "............................khhhhhhh........",
  "......................ssss...hhhhhh..f......",
  ".....................ssssss..sssss..ff......",
  "....ssssssssssssssssssssssssssssssssf.......",
  "...sssbbbbbbbbbsssssssssssssssssss..........",
  "..ssbbbbbbbbbbbbssssssssssssssss............",
  "..wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww....",
  "..wWwWwWwWwWwWwWwWwWwWwWwWwWwWwWwWwWwWww....",
  "..cc..............................cc....ww..",
  "..cc..............................cc.....ww.",
];if(f){rows[5]="......................ssss...hhhhhh.........";rows[4]="............................khhhhhhh.ff.....";rows[6]=".....................ssssss..sssss..f.......";}
  return pmap(rows,{k:"#2a1a10",h:"#f1c7a0",G:"#111111",s:"#f1c7a0",b:"#2c6be0",f:"#f1c7a0",w:"#ffffff",W:"#d8e8ff",c:"#9aa0a6"})}
function drink(){return pmap(["..g..","..g..","ppppp",".ppp.","..w..",".www."],{g:"#3ddc84",p:"#ff8ad0",w:"#d8d8d8"})}
function cash(){return paint(18,10,P=>{for(let i=0;i<5;i++){P(1+(i%2),8-i*2,"#1d6b41",15,2);P(2+(i%2),8-i*2,"#2fb36c",13,1);P(7+(i%2),8-i*2,"#d9ffe7",3,1)}})}
function sign(){const l1="LICKY'S FIRST MANSION",l2="WORTH $45,000,000";const w=Math.max(textW(l1),textW(l2))+10;return paint(w,40,P=>{P(w/2-1|0,18,"#6b4422",3,22);P(0,0,"#3a2208",w,19);P(1,1,"#c8901a",w-2,17);P(2,2,"#7a4a08",w-4,15);text(P,l1,5,4,GOLD,"#3a2208");text(P,l2,(w-textW(l2))/2|0,11,"#b6ffd4","#3a2208")})}

export function makeMansion(){
  const M={gate:gate(),hedge:hedge(60),palm:[palm(46),palm(40)],house:house(),deck:poolDeck(),water:[0,1,2].map(poolWater),lounger:[lounger(0),lounger(1)],drink:drink(),cash:cash(),sign:sign()};
  M.len=740;return M}

// x = left edge of the gate in sky-canvas pixels, gy = ground line
export function drawMansion(g,M,x,gy,now,lw){
  if(x>lw+20||x+M.len<-20)return;x=Math.round(x);gy=Math.round(gy);const d=(img,ox,oy)=>g.drawImage(img,x+ox,gy-img.height+oy);
  // lawn strip along the property
  g.fillStyle="#3a8040";g.fillRect(x+66,gy-3,M.len-66,3);g.fillStyle="#5aa04a";for(let i=66;i<M.len;i+=3)g.fillRect(x+i,gy-4,1,1);
  d(M.gate,0,0);d(M.hedge,70,0);d(M.palm[0],96,0);
  d(M.house,140,0);
  d(M.palm[1],404,0);d(M.deck,430,0);g.drawImage(M.water[(now/260|0)%3],x+436,gy-26+10);
  const f=(now%5200)<900?1:0;d(M.lounger[f],534,-1);d(M.drink,570,f?-12:-8);d(M.cash,580,0);
  d(M.palm[0],596,0);d(M.hedge,640,0);d(M.sign,620,0);d(M.hedge,700,0);
}
